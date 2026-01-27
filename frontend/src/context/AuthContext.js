import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../config/firebase';
import { signInWithRedirect, GoogleAuthProvider, signOut, getRedirectResult, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [idToken, setIdToken] = useState(null);
  const [role, setRole] = useState('user');
  const [permissions, setPermissions] = useState([]);

  const googleProvider = new GoogleAuthProvider();

  // Handle Google Sign-In with Redirect
  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      await signInWithRedirect(auth, googleProvider);
      // Redirect will handle the rest in useEffect
    } catch (error) {
      console.error('Google sign-in error:', error);
      setLoading(false);
      throw error;
    }
  };

  // Register with email and password
  const register = async (email, password, displayName) => {
    try {
      setLoading(true);
      
      // Create user in Firebase Auth (frontend)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update display name
      await updateProfile(user, { displayName });
      
      // Create profile on backend
      const registerData = await authService.register(email, password, displayName, user.uid);
      
      const token = await user.getIdToken();
      setIdToken(token);
      setUser({
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        photoURL: null,
      });
      setRole(registerData.role || 'user');
      setPermissions(registerData.permissions || []);
      
      localStorage.setItem('idToken', token);
      localStorage.setItem('userRole', registerData.role || 'user');
      localStorage.setItem('userPermissions', JSON.stringify(registerData.permissions || []));
      
      return { uid: user.uid, email, displayName };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Login with email and password (unified for users and admins)
  const emailLogin = async (email, password, isAdmin = false) => {
    try {
      setLoading(true);
      
      // Login on backend (unified endpoint)
      const loginData = await authService.login(email, password, isAdmin);
      
      // Sign in with Firebase Auth if user (not admin)
      if (!isAdmin) {
        await signInWithEmailAndPassword(auth, email, password);
      }
      
      const token = isAdmin ? btoa(`${email}:admin`) : await auth.currentUser.getIdToken();
      setIdToken(token);
      setUser({
        uid: loginData.uid,
        email: loginData.email,
        displayName: loginData.displayName,
        photoURL: loginData.photoURL,
      });
      
      const userRole = loginData.role || 'user';
      const userPermissions = loginData.permissions || [];
      setRole(userRole);
      setPermissions(userPermissions);
      localStorage.setItem('idToken', token);
      localStorage.setItem('userRole', userRole);
      localStorage.setItem('userPermissions', JSON.stringify(userPermissions));
      
      return loginData;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };



  // Handle Sign-Out
  const logout = async () => {
    try {
      setLoading(true);
      if (idToken) {
        await authService.logout(idToken);
      }
      await signOut(auth);
      setUser(null);
      setIdToken(null);
      setRole('user');
      setPermissions([]); // Clear permissions on logout
      localStorage.removeItem('idToken');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userPermissions');
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Check authentication state on mount and handle redirect
  useEffect(() => {
    const handleAuthState = async () => {
      try {
        // Check if role and permissions are in localStorage
        const savedRole = localStorage.getItem('userRole');
        const savedPermissions = localStorage.getItem('userPermissions');
        if (savedRole && savedPermissions) {
          setRole(savedRole);
          setPermissions(JSON.parse(savedPermissions));
          setLoading(false);
          return;
        }

        // Check if user is returning from Google redirect
        const result = await getRedirectResult(auth);
        if (result?.user) {
          const token = await result.user.getIdToken();
          setIdToken(token);
          
          // Call backend to create user and get profile
          const profile = await authService.googleLogin(token);
          
          // Set user with data from login response (which includes user info and permissions)
          setUser({
            uid: profile.uid,
            email: profile.email,
            displayName: profile.displayName,
            photoURL: profile.photoURL,
          });
          const userRole = profile.role || 'user';
          const userPermissions = profile.permissions || [];
          setRole(userRole);
          setPermissions(userPermissions);
          localStorage.setItem('idToken', token);
          localStorage.setItem('userRole', userRole);
          localStorage.setItem('userPermissions', JSON.stringify(userPermissions));
        }
      } catch (error) {
        console.error('Redirect result error:', error);
      }
    };

    handleAuthState();

    // Listen for auth state changes
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      try {
        if (currentUser) {
          const token = await currentUser.getIdToken();
          setIdToken(token);
          
          // Try to fetch full profile, but don't fail if it doesn't exist yet
          try {
            const profile = await authService.getUserProfile(token);
            setUser(profile);
            const userRole = profile.role || 'user';
            const userPermissions = profile.permissions || [];
            setRole(userRole);
            setPermissions(userPermissions);
          } catch (error) {
            // If profile doesn't exist, use basic Firebase user info
            setUser({
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName,
              photoURL: currentUser.photoURL,
            });
            setRole('user');
            // getPermissionsByRole is a backend function, should not be called directly here.
            // If permissions are not part of user profile, default to user permissions.
            // This assumes a default set of permissions for unprivileged users.
            setPermissions([]); 
          }
          localStorage.setItem('idToken', token);
          localStorage.setItem('userRole', role); // Use the role from state
          localStorage.setItem('userPermissions', JSON.stringify(permissions)); // Use permissions from state
        } else {
          setUser(null);
          setIdToken(null);
          setRole('user');
          setPermissions([]); // Clear permissions on logout
          localStorage.removeItem('idToken');
          localStorage.removeItem('userRole');
          localStorage.removeItem('userPermissions');
        }
      } catch (error) {
        console.error('Auth state error:', error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    loading,
    idToken,
    role,
    permissions, // Export permissions
    signInWithGoogle,
    register,
    emailLogin,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
