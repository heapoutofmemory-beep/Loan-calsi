import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import "./index.module.css";
import App from './App';

// For production, update API URL automatically
if (!import.meta.env.VITE_REACT_APP_API_URL) {
  window.API_BASE_URL = `${window.location.origin}/api`;
} else {
  window.API_BASE_URL = import.meta.env.VITE_REACT_APP_API_URL;
}

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
