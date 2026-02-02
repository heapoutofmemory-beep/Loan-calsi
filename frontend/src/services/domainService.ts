import axios from 'axios';
import { AppModule, AppFunction } from '../pages/types';

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || 'http://localhost:8084/api';

// Ensure cookies are sent with requests
axios.defaults.withCredentials = true;

export const domainService = {
  // --- Modules ---
  getModules: async (): Promise<AppModule[]> => {
    try {
      const response = await axios.get(`${API_URL}/modules`);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
  createModule: async (data: Omit<AppModule, 'id'>): Promise<AppModule> => {
    try {
      const response = await axios.post(`${API_URL}/modules`, data);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
  updateModule: async (id: string, data: Partial<AppModule>): Promise<void> => {
    try {
      const response = await axios.put(`${API_URL}/modules/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
  deleteModule: async (id: string, force: boolean = false): Promise<void> => {
    try {
      const url = `${API_URL}/modules/${id}${force ? '?force=true' : ''}`;
      const response = await axios.delete(url);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },

  // --- Functions ---
  getFunctions: async (): Promise<AppFunction[]> => {
    try {
      const response = await axios.get(`${API_URL}/functions`);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
  createFunction: async (data: Omit<AppFunction, 'id'>): Promise<AppFunction> => {
    try {
      const response = await axios.post(`${API_URL}/functions`, data);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
  updateFunction: async (id: string, data: Partial<AppFunction>): Promise<void> => {
    try {
      const response = await axios.put(`${API_URL}/functions/${id}`, data);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
  deleteFunction: async (id: string): Promise<void> => {
    try {
      const response = await axios.delete(`${API_URL}/functions/${id}`);
      return response.data;
    } catch (error: any) {
      throw error?.response?.data || error;
    }
  },
};