import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

const DashboardPage = () => {
  const { user, idToken, logout, loading, role, permissions } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [adminLoading, setAdminLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [clock, setClock] = useState(new Date());
  const [activeSection, setActiveSection] = useState<'dashboard' | 'users' | 'amortization'>('dashboard');

  // Loan calculator state
  const [loanAmount, setLoanAmount] = useState('100000');
  const [interestRate, setInterestRate] = useState('5.5');
  const [loanTerm, setLoanTerm] = useState('30');
  const [calcResult, setCalcResult] = useState<null | { monthly: number; total: number; interest: number }>(null);

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (role === 'admin') {
      fetchAllUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, idToken]);

  const fetchAllUsers = async () => {
    try {
      setAdminLoading(true);
      setError('');
      const data = await authService.getAllUsers(idToken);
      setUsers(data.users || []);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      setError(err.error || 'Failed to fetch users');
    } finally {
      setAdminLoading(false);
    }
  };

  const handleRoleChange = async (targetUserId: string, newRole: string) => {
    if (!idToken) { setError('Authentication token not found.'); return; }
    if (user.uid === targetUserId) { setError('You cannot change your own role.'); return; }
    try {
      setError('');
      await authService.updateUserRole(idToken, targetUserId, newRole);
      await fetchAllUsers();
    } catch (err: any) {
      setError(err.error || 'Failed to update user role');
    }
  };

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/');
    } catch (err: any) {
      alert('Logout failed: ' + err.message);
    }
  }, [logout, navigate]);

  const handleCalculate = () => {
    const P = parseFloat(loanAmount);
    const r = parseFloat(interestRate) / 100 / 12;
    const n = parseFloat(loanTerm) * 12;
    if (!P || !r || !n) return;
    const monthly = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const total = monthly * n;
    const interest = total - P;
    setCalcResult({ monthly, total, interest });
  };

  const filteredUsers = users.filter(
    (u) =>
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const userStats = {
    total: users.length,
    admins: users.filter((u) => u.role === 'admin').length,
    regularUsers: users.filter((u) => u.role !== 'admin').length,
  };

  const formatTime = (d: Date) =>
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const formatCurrency = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#3a6ea5', color: '#fff', fontFamily: 'Tahoma, Arial, sans-serif', fontSize: '13px' }}>
        Please wait...
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#3a6ea5',
        fontFamily: "'Tahoma', 'MS Sans Serif', Arial, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: '36px',
      }}
    >
      {/* Main Window */}
      <div className="win2k-window" style={{ margin: '8px', flex: 1, display: 'flex', flexDirection: 'column' }}>

        {/* Title Bar */}
        <div className="win2k-titlebar">
          <div className="win2k-titlebar-title">
            <svg width="14" height="14" viewBox="0 0 14 14" style={{ display: 'block' }}>
              <rect x="1" y="1" width="12" height="12" fill="#c0c0c0" stroke="#000" strokeWidth="1"/>
              <rect x="2" y="2" width="10" height="3" fill="#000080"/>
              <rect x="2" y="6" width="2" height="2" fill="#ffffff"/>
              <rect x="5" y="6" width="2" height="2" fill="#ffffff"/>
              <rect x="8" y="6" width="4" height="5" fill="#00aa00"/>
              <rect x="2" y="9" width="2" height="2" fill="#ffffff"/>
              <rect x="5" y="9" width="2" height="2" fill="#ffffff"/>
            </svg>
            LoanLogic - {role === 'admin' ? 'Administrator Console' : 'Dashboard'} — [{user?.email}]
          </div>
          <div className="win2k-titlebar-buttons">
            <button className="win2k-titlebar-btn" title="Minimize" aria-label="Minimize">_</button>
            <button className="win2k-titlebar-btn" title="Maximize" aria-label="Maximize">□</button>
            <button className="win2k-titlebar-btn close-btn" title="Close" aria-label="Close" onClick={handleLogout}>✕</button>
          </div>
        </div>

        {/* Menu Bar */}
        <div className="win2k-menubar">
          <span className="win2k-menubar-item"><u>F</u>ile</span>
          <span className="win2k-menubar-item"><u>E</u>dit</span>
          <span className="win2k-menubar-item"><u>V</u>iew</span>
          {role === 'admin' && <span className="win2k-menubar-item"><u>A</u>dmin</span>}
          <span className="win2k-menubar-item"><u>T</u>ools</span>
          <span className="win2k-menubar-item"><u>H</u>elp</span>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '11px', color: '#555', marginRight: '4px' }}>
              {user?.displayName || user?.email}
            </span>
            <button className="win2k-btn" style={{ height: '19px', minWidth: 'auto', padding: '0 8px', fontSize: '10px' }} onClick={handleLogout}>
              Log Off
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div style={{ background: '#d4d0c8', borderBottom: '1px solid #808080', padding: '3px 4px', display: 'flex', gap: '2px', alignItems: 'center' }}>
          <button
            className={`win2k-btn${activeSection === 'dashboard' ? ' active' : ''}`}
            style={{ minWidth: 'auto', padding: '1px 8px', height: '21px', fontSize: '11px' }}
            onClick={() => setActiveSection('dashboard')}
          >
            🏠 Dashboard
          </button>
          {(role === 'admin' && (permissions as string[])?.includes('canViewAllUsers')) && (
            <button
              className={`win2k-btn${activeSection === 'users' ? ' active' : ''}`}
              style={{ minWidth: 'auto', padding: '1px 8px', height: '21px', fontSize: '11px' }}
              onClick={() => setActiveSection('users')}
            >
              👥 User Management
            </button>
          )}
          <button
            className={`win2k-btn${activeSection === 'amortization' ? ' active' : ''}`}
            style={{ minWidth: 'auto', padding: '1px 8px', height: '21px', fontSize: '11px' }}
            onClick={() => setActiveSection('amortization')}
          >
            🔢 Loan Calculator
          </button>
        </div>

        {/* Main content area */}
        <div style={{ display: 'flex', flex: 1, background: '#d4d0c8' }}>

          {/* Sidebar */}
          {!isSidebarCollapsed && (
            <div style={{
              width: '160px',
              background: '#d4d0c8',
              borderRight: '2px solid',
              borderRightColor: '#808080',
              padding: '6px 4px',
              flexShrink: 0,
            }}>
              <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#555', marginBottom: '4px', padding: '0 4px', textTransform: 'uppercase' }}>
                Navigation
              </div>
              <button
                className={`win2k-sidebar-item${activeSection === 'dashboard' ? ' active' : ''}`}
                onClick={() => setActiveSection('dashboard')}
              >
                🏠 Dashboard
              </button>
              {(role === 'admin' && (permissions as string[])?.includes('canViewAllUsers')) && (
                <button
                  className={`win2k-sidebar-item${activeSection === 'users' ? ' active' : ''}`}
                  onClick={() => setActiveSection('users')}
                >
                  👥 Users
                </button>
              )}
              <button
                className={`win2k-sidebar-item${activeSection === 'amortization' ? ' active' : ''}`}
                onClick={() => setActiveSection('amortization')}
              >
                🔢 Calculator
              </button>

              <hr style={{ border: 'none', borderTop: '1px solid #808080', margin: '8px 0' }} />

              <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#555', marginBottom: '4px', padding: '0 4px', textTransform: 'uppercase' }}>
                Account
              </div>
              <div style={{ padding: '4px 6px', fontSize: '11px', color: '#333' }}>
                <div style={{ fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.displayName || 'User'}
                </div>
                <div style={{ fontSize: '10px', color: '#555', textTransform: 'capitalize' }}>
                  {role || 'user'}
                </div>
              </div>
              <button className="win2k-sidebar-item" onClick={handleLogout}>
                🚪 Log Off
              </button>
            </div>
          )}

          {/* Collapse sidebar toggle */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            style={{
              width: '12px',
              background: '#c8c4bc',
              border: 'none',
              borderRight: '1px solid #808080',
              cursor: 'pointer',
              padding: 0,
              fontSize: '9px',
              color: '#555',
              flexShrink: 0,
            }}
            title={isSidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
          >
            {isSidebarCollapsed ? '▶' : '◀'}
          </button>

          {/* Main Content */}
          <div style={{ flex: 1, padding: '10px', overflowY: 'auto' }}>

            {/* ---- DASHBOARD ---- */}
            {activeSection === 'dashboard' && (
              <div>
                <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '10px', color: '#000080' }}>
                  {role === 'admin' ? '👨‍💼 Administrator Dashboard' : '🏠 Welcome to LoanLogic'}
                </div>

                {error && (
                  <div className="win2k-alert win2k-alert-error" style={{ marginBottom: '8px' }}>
                    ⚠ {error}
                  </div>
                )}

                {role === 'admin' && (
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                    {/* Stat cards */}
                    {[
                      { label: 'Total Users', value: userStats.total, color: '#000080' },
                      { label: 'Admins', value: userStats.admins, color: '#8b4400' },
                      { label: 'Regular Users', value: userStats.regularUsers, color: '#005000' },
                    ].map(({ label, value, color }) => (
                      <div
                        key={label}
                        className="win2k-window"
                        style={{ flex: 1, padding: '8px 10px' }}
                      >
                        <div style={{ fontSize: '20px', fontWeight: 'bold', color, lineHeight: 1 }}>{value}</div>
                        <div style={{ fontSize: '10px', color: '#555', marginTop: '2px' }}>{label}</div>
                      </div>
                    ))}
                  </div>
                )}

                {role !== 'admin' && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {/* User profile card */}
                    <div className="win2k-window" style={{ width: '200px', padding: '8px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '6px' }}>User Info</div>
                      {user?.photoURL && (
                        <img
                          src={user.photoURL}
                          alt="Profile"
                          style={{ width: '48px', height: '48px', border: '2px solid', borderColor: '#808080 #fff #fff #808080', marginBottom: '6px' }}
                        />
                      )}
                      <div style={{ fontSize: '11px' }}>
                        <div><b>Name:</b> {user?.displayName || 'User'}</div>
                        <div style={{ marginTop: '2px' }}><b>Email:</b> {user?.email}</div>
                        <div style={{ marginTop: '2px' }}><b>Role:</b> {role || 'user'}</div>
                      </div>
                    </div>

                    <div className="win2k-window" style={{ flex: 1, padding: '8px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '6px' }}>Getting Started</div>
                      <p style={{ fontSize: '11px', margin: '0 0 6px' }}>
                        Welcome to LoanLogic Calculator! Use the <b>Loan Calculator</b> tab to compute your monthly payments.
                      </p>
                      <button
                        className="win2k-btn win2k-btn-primary"
                        onClick={() => setActiveSection('amortization')}
                      >
                        🔢 Open Calculator
                      </button>
                    </div>
                  </div>
                )}

                {role === 'admin' && (
                  <div style={{ marginTop: '6px' }}>
                    <button
                      className="win2k-btn"
                      onClick={() => setActiveSection('users')}
                      style={{ marginRight: '4px' }}
                    >
                      👥 Manage Users
                    </button>
                    <button
                      className="win2k-btn"
                      onClick={() => setActiveSection('amortization')}
                    >
                      🔢 Open Calculator
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ---- USER MANAGEMENT ---- */}
            {activeSection === 'users' && role === 'admin' && (
              <div>
                <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px', color: '#000080' }}>
                  👥 User Management
                </div>

                {error && (
                  <div className="win2k-alert win2k-alert-error" style={{ marginBottom: '8px' }}>
                    ⚠ {error}
                  </div>
                )}

                <div className="win2k-groupbox" style={{ marginBottom: '8px' }}>
                  <span className="win2k-groupbox-label">Search</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <label style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>Find:</label>
                    <input
                      type="text"
                      className="win2k-input"
                      style={{ flex: 1 }}
                      placeholder="Search by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button className="win2k-btn" onClick={fetchAllUsers} style={{ minWidth: 'auto', padding: '0 8px' }}>
                      🔄 Refresh
                    </button>
                  </div>
                </div>

                {adminLoading ? (
                  <div style={{ textAlign: 'center', padding: '20px', fontSize: '11px' }}>Loading users...</div>
                ) : (
                  <div style={{ border: '2px solid', borderColor: '#808080 #fff #fff #808080', background: '#fff', overflow: 'auto' }}>
                    <table className="win2k-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Created</th>
                          <th>Last Login</th>
                          {(permissions as string[])?.includes('canEditUserRole') && <th>Actions</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.length === 0 ? (
                          <tr><td colSpan={6} style={{ textAlign: 'center', padding: '12px', color: '#555' }}>No users found.</td></tr>
                        ) : filteredUsers.map((u) => (
                          <tr key={u.uid}>
                            <td style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              {u.photoURL && (
                                <img src={u.photoURL} alt="" width="16" height="16" style={{ border: '1px solid #808080' }} />
                              )}
                              {u.displayName || '(no name)'}
                            </td>
                            <td>{u.email}</td>
                            <td>
                              <span style={{
                                display: 'inline-block',
                                padding: '1px 6px',
                                background: u.role === 'admin' ? '#ffdd88' : '#88ddaa',
                                border: '1px solid #888',
                                fontSize: '10px',
                              }}>
                                {u.role}
                              </span>
                            </td>
                            <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                            <td>{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}</td>
                            {(permissions as string[])?.includes('canEditUserRole') && (
                              <td>
                                <select
                                  className="win2k-select"
                                  value={u.role}
                                  onChange={(e) => handleRoleChange(u.uid, e.target.value)}
                                  disabled={adminLoading || user.uid === u.uid}
                                  style={{ fontSize: '10px', height: '19px' }}
                                >
                                  <option value="user">User</option>
                                  <option value="admin">Admin</option>
                                </select>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ---- LOAN CALCULATOR ---- */}
            {activeSection === 'amortization' && (
              <div>
                <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '8px', color: '#000080' }}>
                  🔢 Loan Calculator
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {/* Input panel */}
                  <div className="win2k-window" style={{ padding: '10px', minWidth: '280px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', borderBottom: '1px solid #808080', paddingBottom: '4px' }}>
                      Loan Parameters
                    </div>
                    <table style={{ borderSpacing: '0 6px', borderCollapse: 'separate', width: '100%' }}>
                      <tbody>
                        <tr>
                          <td style={{ fontSize: '11px', paddingRight: '8px', whiteSpace: 'nowrap' }}>
                            <label htmlFor="loan-amount">Loan Amount ($):</label>
                          </td>
                          <td>
                            <input
                              id="loan-amount"
                              type="number"
                              className="win2k-input"
                              value={loanAmount}
                              onChange={(e) => setLoanAmount(e.target.value)}
                              min="0"
                            />
                          </td>
                        </tr>
                        <tr>
                          <td style={{ fontSize: '11px', paddingRight: '8px', whiteSpace: 'nowrap' }}>
                            <label htmlFor="interest-rate">Interest Rate (%):</label>
                          </td>
                          <td>
                            <input
                              id="interest-rate"
                              type="number"
                              className="win2k-input"
                              value={interestRate}
                              onChange={(e) => setInterestRate(e.target.value)}
                              step="0.1"
                              min="0"
                            />
                          </td>
                        </tr>
                        <tr>
                          <td style={{ fontSize: '11px', paddingRight: '8px', whiteSpace: 'nowrap' }}>
                            <label htmlFor="loan-term">Loan Term (years):</label>
                          </td>
                          <td>
                            <input
                              id="loan-term"
                              type="number"
                              className="win2k-input"
                              value={loanTerm}
                              onChange={(e) => setLoanTerm(e.target.value)}
                              min="1"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <div style={{ marginTop: '8px', display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                      <button className="win2k-btn win2k-btn-primary" onClick={handleCalculate}>
                        Calculate
                      </button>
                      <button className="win2k-btn" onClick={() => { setLoanAmount('100000'); setInterestRate('5.5'); setLoanTerm('30'); setCalcResult(null); }}>
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* Results panel */}
                  {calcResult && (
                    <div className="win2k-window" style={{ padding: '10px', minWidth: '220px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', borderBottom: '1px solid #808080', paddingBottom: '4px' }}>
                        Calculation Results
                      </div>
                      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                        <tbody>
                          {[
                            { label: 'Monthly Payment:', value: formatCurrency(calcResult.monthly), highlight: true },
                            { label: 'Total Repayment:', value: formatCurrency(calcResult.total) },
                            { label: 'Total Interest:', value: formatCurrency(calcResult.interest) },
                            { label: 'Loan Amount:', value: formatCurrency(parseFloat(loanAmount)) },
                            { label: 'Rate:', value: `${interestRate}% p.a.` },
                            { label: 'Term:', value: `${loanTerm} years (${parseInt(loanTerm) * 12} payments)` },
                          ].map(({ label, value, highlight }) => (
                            <tr key={label}>
                              <td style={{
                                fontSize: '11px',
                                padding: '3px 6px 3px 0',
                                color: '#555',
                                borderBottom: '1px solid #d4d0c8',
                              }}>
                                {label}
                              </td>
                              <td style={{
                                fontSize: highlight ? '13px' : '11px',
                                fontWeight: highlight ? 'bold' : 'normal',
                                color: highlight ? '#000080' : '#000',
                                padding: '3px 0',
                                textAlign: 'right',
                                borderBottom: '1px solid #d4d0c8',
                              }}>
                                {value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Status Bar */}
        <div className="win2k-statusbar">
          <div className="win2k-statusbar-panel" style={{ flex: 2 }}>
            {activeSection === 'dashboard' && 'Dashboard'}
            {activeSection === 'users' && `${filteredUsers.length} user(s) found`}
            {activeSection === 'amortization' && (calcResult ? `Monthly: ${formatCurrency(calcResult.monthly)}` : 'Ready')}
          </div>
          <div className="win2k-statusbar-panel" style={{ flex: 1 }}>
            Role: {role || 'user'}
          </div>
          <div className="win2k-statusbar-panel" style={{ flex: 1, textAlign: 'right' }}>
            {user?.email}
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
          💰 LoanLogic — {role === 'admin' ? 'Admin Console' : 'Dashboard'}
        </button>
        <div className="win2k-taskbar-clock">{formatTime(clock)}</div>
      </div>
    </div>
  );
};

export default DashboardPage;
