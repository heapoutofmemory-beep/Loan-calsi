import axios, { AxiosError, AxiosResponse } from 'axios';
import { UserDetails } from 'loan-calsi-shared'; // Import UserDetails for type safety

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8084/api';

// Configure Axios to send cookies with requests
axios.defaults.withCredentials = true;

export const authService = {
  // Unified login endpoint - handles both user and admin login
  login: async (email: string, password: string): Promise<UserDetails> => {
    try {
      const response: AxiosResponse<UserDetails> = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      });
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Register (backend handles Firebase user creation and profile creation)
  register: async (email: string, password: string, displayName: string): Promise<UserDetails> => {
    try {
      const response: AxiosResponse<UserDetails> = await axios.post(`${API_URL}/auth/register`, { // New backend endpoint: /auth/register
        email,
        password,
        displayName,
      });
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
  
  // New: Initiate Google Auth Redirect (frontend just redirects)
  googleAuthRedirect: () => {
    window.location.href = `${API_URL}/auth/google`;
  },

  // New: Check current session status
  checkSession: async (): Promise<UserDetails> => {
    try {
      const response: AxiosResponse<UserDetails> = await axios.get(`${API_URL}/auth/session`); // New backend endpoint
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Get all users (admin only)
  getAllUsers: async (): Promise<{ success: boolean; count: number; users: UserDetails[] }> => {
    try {
      const response = await axios.get(`${API_URL}/users/all`);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Logout (backend clears session)
  logout: async () => { // Token no longer needed
    try {
      const response: AxiosResponse = await axios.post(`${API_URL}/auth/logout`); // Call backend logout endpoint
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
};