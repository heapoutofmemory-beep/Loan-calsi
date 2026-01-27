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
      await authService.register(email, password, displayName, user.uid);
      
      const token = await user.getIdToken();
      setIdToken(token);
      setUser({
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        photoURL: null,
      });
      
      localStorage.setItem('idToken', token);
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
      setRole(userRole);
      localStorage.setItem('idToken', token);
      localStorage.setItem('userRole', userRole);
      
      return loginData;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Admin login (deprecated - use emailLogin with isAdmin=true)
  const adminLogin = async (email, adminPassword) => {
    try {
      setLoading(true);
      
      // Login on backend
      const loginData = await authService.login(email, adminPassword, true);
      
      // Store admin data locally
      setUser({
        uid: loginData.uid,
        email: loginData.email,
        displayName: loginData.displayName,
        photoURL: loginData.photoURL,
      });
      setRole('admin');
      
      // Create a fake token for admin
      const fakeToken = btoa(`${email}:admin`);
      setIdToken(fakeToken);
      localStorage.setItem('idToken', fakeToken);
      localStorage.setItem('userRole', 'admin');
      
      return loginData;
    } catch (error) {
      console.error('Admin login error:', error);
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
      localStorage.removeItem('idToken');
      localStorage.removeItem('userRole');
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
        // Check if admin is logged in
        const savedRole = localStorage.getItem('userRole');
        if (savedRole === 'admin') {
          setRole('admin');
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
          
          // Set user with data from login response (which includes user info)
          setUser({
            uid: profile.uid,
            email: profile.email,
            displayName: profile.displayName,
            photoURL: profile.photoURL,
          });
          setRole('user');
          localStorage.setItem('idToken', token);
          localStorage.setItem('userRole', 'user');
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
            setRole(profile.role || 'user');
          } catch (error) {
            // If profile doesn't exist, use basic Firebase user info
            setUser({
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName,
              photoURL: currentUser.photoURL,
            });
            setRole('user');
          }
          localStorage.setItem('idToken', token);
          localStorage.setItem('userRole', 'user');
        } else {
          setUser(null);
          setIdToken(null);
          setRole('user');
          localStorage.removeItem('idToken');
          localStorage.removeItem('userRole');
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
    signInWithGoogle,
    register,
    emailLogin,
    adminLogin,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
