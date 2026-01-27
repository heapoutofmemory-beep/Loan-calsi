import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

const LoginPage = () => {
  const { signInWithGoogle, register, emailLogin, loading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login'); // 'login', 'register', 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    try {
      setError('');
      await signInWithGoogle();
    } catch (error) {
      setError('Google login failed: ' + error.message);
    }
  };

  const handleUserLogin = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }
      await emailLogin(email, password, false);
    } catch (error) {
      setError(error.error || error.message || 'Login failed');
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }
      await emailLogin(email, password, true);
      navigate('/admin');
    } catch (error) {
      setError(error.error || error.message || 'Admin login failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!email || !password || !displayName) {
        setError('Please fill in all fields');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      await register(email, password, displayName);
    } catch (error) {
      setError(error.error || error.message || 'Registration failed');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Loan Calculator</h1>
        <p>Sign in to get started</p>

        {/* Tabs */}
        <div className="login-tabs">
          <button
            className={`tab-button ${tab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setTab('login');
              setError('');
              setEmail('');
              setPassword('');
              setDisplayName('');
            }}
          >
            Login
          </button>
          <button
            className={`tab-button ${tab === 'register' ? 'active' : ''}`}
            onClick={() => {
              setTab('register');
              setError('');
              setEmail('');
              setPassword('');
              setDisplayName('');
            }}
          >
            Register
          </button>
          <button
            className={`tab-button ${tab === 'admin' ? 'active' : ''}`}
            onClick={() => {
              setTab('admin');
              setError('');
              setEmail('');
              setPassword('');
              setDisplayName('');
            }}
          >
            Admin
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {tab === 'login' && (
          // Login Form
          <>
            <form onSubmit={handleUserLogin}>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="email-login-btn"
              >
                {loading ? 'Signing in...' : '📧 Sign in with Email'}
              </button>
            </form>

            <div className="divider">OR</div>

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="google-login-btn"
            >
              {loading ? 'Signing in...' : '🔐 Sign in with Google'}
            </button>
          </>
        )}

        {tab === 'register' && (
          // Registration Form
          <>
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label htmlFor="displayName">Full Name</label>
                <input
                  id="displayName"
                  type="text"
                  placeholder="Enter your full name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="reg-email">Email</label>
                <input
                  id="reg-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="reg-password">Password</label>
                <input
                  id="reg-password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="email-login-btn"
              >
                {loading ? 'Creating account...' : '✨ Create Account'}
              </button>
            </form>
          </>
        )}

        {tab === 'admin' && (
          // Admin Login Form
          <>
            <form onSubmit={handleAdminLogin}>
              <div className="form-group">
                <label htmlFor="admin-email">Admin Email</label>
                <input
                  id="admin-email"
                  type="email"
                  placeholder="admin@loanlogic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-password">Admin Password</label>
                <input
                  id="admin-password"
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="admin-login-btn"
              >
                {loading ? 'Signing in...' : '👨‍💼 Admin Login'}
              </button>
            </form>
            <p className="admin-hint">Default: admin@loanlogic.com / admin@123</p>
          </>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
