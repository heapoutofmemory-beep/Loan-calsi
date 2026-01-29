import axios, { AxiosError, AxiosResponse } from 'axios';

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8084/api';

export const authService = {
  // Unified login endpoint - handles both user and admin login
  login: async (email:string, password:string) => {
    try {
      const response: AxiosResponse = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      });
      return response.data;
    } catch (error : any) {
      throw error?.response?.data || error;
    }
  },

  // Register with email and password (creates profile after user is created by Firebase)
  register: async (email, password, displayName) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register-profile`, {
        email,
        displayName,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Login with Google ID token
  googleLogin: async (idToken) => {
    try {
      const response = await axios.post(`${API_URL}/auth/google-login`, {
        idToken,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get user profile
  getUserProfile: async (token) => {
    try {
      const response = await axios.get(`${API_URL}/users/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update user profile
  updateProfile: async (token, profileData) => {
    try {
      const response = await axios.put(`${API_URL}/users/profile`, profileData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete account
  deleteAccount: async (token) => {
    try {
      const response = await axios.delete(`${API_URL}/users/account`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get all users (admin only)
  getAllUsers: async (token) => {
    try {
      const response = await axios.get(`${API_URL}/users/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update user role (admin only)
  updateUserRole: async (token, userId, role) => {
    try {
      const response = await axios.put(`${API_URL}/users/${userId}/role`, { role }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Logout
  logout: async (token) => {
    try {
      const response = await axios.post(`${API_URL}/auth/logout`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};