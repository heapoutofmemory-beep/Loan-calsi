import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import App from './App';

// For production, update API URL automatically
if (!process.env.REACT_APP_API_URL) {
  window.API_BASE_URL = `${window.location.origin}/api`;
} else {
  window.API_BASE_URL = process.env.REACT_APP_API_URL;
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
