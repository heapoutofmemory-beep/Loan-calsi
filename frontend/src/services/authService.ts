import axios, { AxiosError, AxiosResponse } from 'axios';

// Define UserDetails locally to avoid missing module errors
export interface UserDetails {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: string;
  createdAt: string;
  lastLogin?: string;
  updatedAt?: string;
  permissions?: string[];
  modules?: string[];
}

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8084/api';

// Configure Axios to send cookies with requests
axios.defaults.withCredentials = true;

export const authService = {
  // Unified login endpoint - handles both user and admin login
  login: async (email: string, password: string): Promise<UserDetails> => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      });
      return response.data.user;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Register (backend handles Firebase user creation and profile creation)
  register: async (email: string, password: string, displayName: string): Promise<UserDetails> => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, { // New backend endpoint: /auth/register
        email,
        password,
        displayName,
      });
      return response.data.user;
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

  // Update user profile
  updateProfile: async (data: any): Promise<any> => {
    try {
      const response = await axios.put(`${API_URL}/users/profile`, data);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Update any user (admin only)
  updateUser: async (userId: string, data: any): Promise<any> => {
    try {
      const response = await axios.put(`${API_URL}/users/${userId}`, data);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Update user role (admin only)
  updateUserRole: async (userId: string, role: string): Promise<any> => {
    try {
      const response = await axios.put(`${API_URL}/users/${userId}/role`, { role });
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