import axios, { AxiosError, AxiosResponse } from 'axios';
import { UserDetails } from 'loan-calsi-shared'; // Import UserDetails for type safety

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8084/api';

// Configure Axios to send cookies with requests
axios.defaults.withCredentials = true;

export const userService = {
  // Get user profile
  getUserProfile: async (): Promise<UserDetails> => {
    try {
      const response: AxiosResponse<UserDetails> = await axios.get(`${API_URL}/users/profile`);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Update user profile
  updateProfile: async (profileData: Partial<UserDetails>): Promise<UserDetails> => {
    try {
      const response: AxiosResponse<UserDetails> = await axios.put(`${API_URL}/users/profile`, profileData);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Delete account
  deleteAccount: async () => {
    try {
      const response: AxiosResponse = await axios.delete(`${API_URL}/users/account`);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Get all users (admin only)
  getAllUsers: async (): Promise<UserDetails[]> => {
    try {
      const response: AxiosResponse<UserDetails[]> = await axios.get(`${API_URL}/users/all`);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // Update user role (admin only)
  updateUserRole: async (userId: string, role: 'user' | 'admin'): Promise<UserDetails> => {
    try {
      const response: AxiosResponse<UserDetails> = await axios.put(`${API_URL}/users/${userId}/role`, { role });
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
};