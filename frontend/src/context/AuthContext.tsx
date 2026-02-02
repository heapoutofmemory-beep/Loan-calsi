import React, { createContext, useContext, useEffect, useState, PropsWithChildren, useCallback } from 'react';
// Removed firebase/auth imports as all auth will be handled by backend
import { authService } from '../services/authService';
import { userService } from '../services/userService'; // Import userService
import { UserDetails } from 'loan-calsi-shared';

// Define the shape of the AuthContext value
interface AuthContextType {
  user: UserDetails | null;
  loading: boolean;
  idToken: string | null; // idToken will now be a session token from backend, or null
  role: 'user' | 'admin';
  permissions: string[];
  signInWithGoogle: () => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<UserDetails>;
  emailLogin: (email: string, password: string) => Promise<UserDetails>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [permissions, setPermissions] = useState<string[]>([]);

  // Function to set user data (role and permissions in state, not localStorage)
  const setAuthData = useCallback((profile: UserDetails, token: string | null) => {
    setUser(profile);
    setIdToken(token); // Still update internal state if a token is temporarily passed (e.g., from Google callback processing)
    setRole(profile.role || 'user');
    setPermissions(profile.permissions || []);
    // Removed localStorage.setItem for userRole and userPermissions
  }, []);

  const clearAuthData = useCallback(() => {
    setUser(null);
    setIdToken(null);
    setRole('user');
    setPermissions([]);
    // Removed localStorage.removeItem for userRole and userPermissions
  }, []);

  // Handle Google Sign-In: Redirect to backend for OAuth flow
  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      // Backend will handle the redirect to Google and then redirect back to frontend
      window.location.href = `${import.meta.env.VITE_REACT_APP_API_URL}/auth/google`;
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      throw error;
    } finally {
      // setLoading(false); // Loading state will be managed by page redirect
    }
  };

  // Register with email and password (backend handles Firebase user creation and profile creation)
  const register = async (email: string, password: string, displayName: string): Promise<UserDetails> => {
    setLoading(true);
    try {
      const registerData: UserDetails = await authService.register(email, password, displayName);
      setAuthData(registerData, null); // Backend sets session cookie, no idToken returned directly
      return registerData;
    } catch (error: any) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Login with email and password (backend handles Firebase Auth)
  const emailLogin = async (email: string, password: string): Promise<UserDetails> => {
    setLoading(true);
    try {
      const loginData: UserDetails = await authService.login(email, password);
      setAuthData(loginData, null); // Backend sets session cookie, no idToken returned directly
      return loginData;
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Handle Sign-Out (backend clears session)
  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout(); // Call backend logout endpoint
      clearAuthData();
    } catch (error: any) {
      console.error('Logout error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Check authentication state on mount via backend session endpoint
  useEffect(() => {
    const checkSession = async () => {
      try {
        const profile: UserDetails = await authService.checkSession(); // New backend endpoint
        setAuthData(profile, null); // No idToken from localStorage, session is cookie-based
      } catch (error: any) {
        console.warn('No active session or session invalid:', error.message);
        clearAuthData();
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, [clearAuthData, setAuthData]);

  const value: AuthContextType = {
    user,
    loading,
    idToken, // This will now represent the session cookie or token from backend
    role,
    permissions,
    signInWithGoogle,
    register,
    emailLogin,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};