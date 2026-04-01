import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const { signInWithGoogle, register, emailLogin, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, loading, navigate]);

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setError('');
      await signInWithGoogle();
    } catch (err: any) {
      setError('Google login failed: ' + err.message);
    }
  };

  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }
      await emailLogin(email, password, false);
    } catch (err: any) {
      setError(err.error || err.message || 'Login failed');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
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
    } catch (err: any) {
      let errorMessage = 'Registration failed';
      if (err.code) {
        switch (err.code) {
          case 'auth/email-already-in-use':
            errorMessage = 'The email address is already in use by another account.';
            break;
          case 'auth/invalid-email':
            errorMessage = 'The email address is not valid.';
            break;
          case 'auth/weak-password':
            errorMessage = 'The password is too weak.';
            break;
          default:
            errorMessage = err.message;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      setError(errorMessage);
    }
  };

  const handleTabSelect = (tab: 'login' | 'register') => {
    setActiveTab(tab);
    setError('');
    setEmail('');
    setPassword('');
    setDisplayName('');
  };

  const formatTime = (d: Date) =>
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#3a6ea5',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Tahoma', 'MS Sans Serif', Arial, sans-serif",
        paddingBottom: '36px',
      }}
    >
      {/* Window */}
      <div
        className="win2k-window"
        style={{ width: '380px' }}
      >
        {/* Title Bar */}
        <div className="win2k-titlebar">
          <div className="win2k-titlebar-title">
            {/* 16x16 "calculator" icon as inline SVG */}
            <svg width="14" height="14" viewBox="0 0 14 14" style={{ display: 'block' }}>
              <rect x="1" y="1" width="12" height="12" fill="#c0c0c0" stroke="#000" strokeWidth="1"/>
              <rect x="2" y="2" width="10" height="3" fill="#000080"/>
              <rect x="2" y="6" width="2" height="2" fill="#ffffff"/>
              <rect x="5" y="6" width="2" height="2" fill="#ffffff"/>
              <rect x="8" y="6" width="4" height="5" fill="#00aa00"/>
              <rect x="2" y="9" width="2" height="2" fill="#ffffff"/>
              <rect x="5" y="9" width="2" height="2" fill="#ffffff"/>
            </svg>
            LoanLogic - Loan Calculator
          </div>
          <div className="win2k-titlebar-buttons">
            <button className="win2k-titlebar-btn" title="Minimize" aria-label="Minimize">_</button>
            <button className="win2k-titlebar-btn" title="Maximize" aria-label="Maximize">□</button>
            <button className="win2k-titlebar-btn close-btn" title="Close" aria-label="Close">✕</button>
          </div>
        </div>

        {/* Menu Bar */}
        <div className="win2k-menubar">
          <span className="win2k-menubar-item"><u>F</u>ile</span>
          <span className="win2k-menubar-item"><u>V</u>iew</span>
          <span className="win2k-menubar-item"><u>T</u>ools</span>
          <span className="win2k-menubar-item"><u>H</u>elp</span>
        </div>

        {/* Window Content */}
        <div style={{ padding: '12px', background: '#d4d0c8' }}>

          {/* App title section */}
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#000080', marginBottom: '2px' }}>
              💰 LoanLogic Calculator v1.0
            </div>
            <div style={{ fontSize: '11px', color: '#555' }}>Please sign in to continue</div>
          </div>

          {/* Error alert */}
          {error && (
            <div
              className="win2k-alert win2k-alert-error"
              style={{ marginBottom: '8px', fontSize: '11px' }}
            >
              <span style={{ fontSize: '16px', lineHeight: 1 }}>⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* Tabs */}
          <div className="win2k-tabs">
            <button
              className={`win2k-tab${activeTab === 'login' ? ' active' : ''}`}
              onClick={() => handleTabSelect('login')}
              type="button"
            >
              Sign In
            </button>
            <button
              className={`win2k-tab${activeTab === 'register' ? ' active' : ''}`}
              onClick={() => handleTabSelect('register')}
              type="button"
            >
              Register
            </button>
          </div>

          <div className="win2k-tab-content">
            {activeTab === 'login' ? (
              /* LOGIN FORM */
              <form onSubmit={handleUserLogin}>
                <table style={{ width: '100%', borderSpacing: '0 6px', borderCollapse: 'separate' }}>
                  <tbody>
                    <tr>
                      <td style={{ width: '90px', paddingRight: '6px', fontSize: '11px', whiteSpace: 'nowrap' }}>
                        <label htmlFor="login-email">Email address:</label>
                      </td>
                      <td>
                        <input
                          id="login-email"
                          type="email"
                          className="win2k-input"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={loading}
                          autoComplete="email"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td style={{ paddingRight: '6px', fontSize: '11px', whiteSpace: 'nowrap' }}>
                        <label htmlFor="login-password">Password:</label>
                      </td>
                      <td>
                        <input
                          id="login-password"
                          type="password"
                          className="win2k-input"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={loading}
                          autoComplete="current-password"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', marginTop: '10px' }}>
                  <button
                    type="submit"
                    className="win2k-btn win2k-btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Signing In...' : 'OK'}
                  </button>
                  <button type="button" className="win2k-btn" onClick={() => { setEmail(''); setPassword(''); }}>
                    Cancel
                  </button>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #808080', margin: '10px 0 8px' }} />

                <div style={{ textAlign: 'center', fontSize: '11px', marginBottom: '6px', color: '#555' }}>
                  — or —
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="win2k-btn"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    style={{ minWidth: '180px' }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }}>
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Sign in with Google
                  </button>
                </div>
              </form>
            ) : (
              /* REGISTER FORM */
              <form onSubmit={handleRegister}>
                <table style={{ width: '100%', borderSpacing: '0 6px', borderCollapse: 'separate' }}>
                  <tbody>
                    <tr>
                      <td style={{ width: '90px', paddingRight: '6px', fontSize: '11px', whiteSpace: 'nowrap' }}>
                        <label htmlFor="reg-name">Full name:</label>
                      </td>
                      <td>
                        <input
                          id="reg-name"
                          type="text"
                          className="win2k-input"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          disabled={loading}
                          autoComplete="name"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td style={{ paddingRight: '6px', fontSize: '11px', whiteSpace: 'nowrap' }}>
                        <label htmlFor="reg-email">Email address:</label>
                      </td>
                      <td>
                        <input
                          id="reg-email"
                          type="email"
                          className="win2k-input"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={loading}
                          autoComplete="email"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td style={{ paddingRight: '6px', fontSize: '11px', whiteSpace: 'nowrap' }}>
                        <label htmlFor="reg-password">Password:</label>
                      </td>
                      <td>
                        <input
                          id="reg-password"
                          type="password"
                          className="win2k-input"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={loading}
                          autoComplete="new-password"
                          placeholder="At least 6 characters"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', marginTop: '10px' }}>
                  <button
                    type="submit"
                    className="win2k-btn win2k-btn-primary"
                    disabled={loading}
                  >
                    {loading ? 'Creating...' : 'Create Account'}
                  </button>
                  <button type="button" className="win2k-btn" onClick={() => handleTabSelect('login')}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Status Bar */}
        <div className="win2k-statusbar">
          <div className="win2k-statusbar-panel" style={{ flex: 2 }}>Ready</div>
          <div className="win2k-statusbar-panel" style={{ flex: 1 }}>
            {activeTab === 'login' ? 'Sign In Mode' : 'Register Mode'}
          </div>
        </div>
      </div>

      {/* Windows 2000 Taskbar */}
      <div className="win2k-taskbar">
        <button className="win2k-start-btn" type="button">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <rect x="0" y="0" width="5" height="5" fill="#ff0000"/>
            <rect x="7" y="0" width="5" height="5" fill="#00aa00"/>
            <rect x="0" y="7" width="5" height="5" fill="#0000ff"/>
            <rect x="7" y="7" width="5" height="5" fill="#ffdd00"/>
          </svg>
          Start
        </button>
        <button className="win2k-taskbar-btn active" type="button">
          💰 LoanLogic - Loan Calculator
        </button>
        <div className="win2k-taskbar-clock">{formatTime(clock)}</div>
      </div>
    </div>
  );
};

export default LoginPage;
