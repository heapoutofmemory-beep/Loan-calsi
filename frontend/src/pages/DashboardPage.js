import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './DashboardPage.css';

const DashboardPage = () => {
  const { user, logout, loading, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect admins to admin dashboard
    if (role === 'admin') {
      navigate('/admin');
    }
  }, [role, navigate]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      alert('Logout failed: ' + error.message);
    }
  };

  if (loading) {
    return <div className="dashboard-container"><p>Loading...</p></div>;
  }

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h1>Loan Calculator</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </nav>

      <div className="dashboard-content">
        <div className="profile-card">
          {user?.photoURL && <img src={user.photoURL} alt="Profile" className="profile-img" />}
          <h2>{user?.displayName || 'User'}</h2>
          <p>{user?.email}</p>
          <div className="user-info">
            <p><strong>Role:</strong> {user?.role || 'User'}</p>
            <p><strong>Member Since:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>

        <div className="main-content">
          <h2>Welcome to Loan Calculator</h2>
          <p>Start calculating your loan details here.</p>
          {/* Add your loan calculator components here */}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
