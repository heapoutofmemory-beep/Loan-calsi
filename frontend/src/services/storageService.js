import React from 'react';
import axios from 'axios';

const StorageService = {
  // Upload file to Firebase Storage
  uploadFile: async (file, path, token) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('path', path);

      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/storage/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Download file from Firebase Storage
  downloadFile: async (filePath, token) => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/storage/download`,
        {
          params: { path: filePath },
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: 'blob',
        }
      );

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete file from Firebase Storage
  deleteFile: async (filePath, token) => {
    try {
      const response = await axios.delete(
        `${process.env.REACT_APP_API_URL}/storage/delete`,
        {
          data: { path: filePath },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // List files in a directory
  listFiles: async (dirPath, token) => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/storage/list`,
        {
          params: { path: dirPath },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default StorageService;
