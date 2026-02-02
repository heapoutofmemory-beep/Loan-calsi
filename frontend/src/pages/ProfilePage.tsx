import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ProfilePage.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const ProfilePage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Determine which user to view
  const viewingUser = location.state?.userProfile || user;

  return (
    <div className="profile-page">
      <div className="profile-container">
        <h2>{viewingUser === user ? 'My Profile' : 'User Profile'}</h2>

        <div className="profile-display">
          <div className="profile-info">
            {viewingUser?.photoURL ? (
              <img src={viewingUser.photoURL} alt="Profile" className="profile-avatar" />
            ) : (
              <i className="bi bi-person-circle text-secondary me-3" style={{ fontSize: '80px' }}></i>
            )}
            <div>
              <p><strong>Name:</strong> {viewingUser?.displayName}</p>
              <p><strong>Email:</strong> {viewingUser?.email}</p>
              <p><strong>Role:</strong> {viewingUser?.role}</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/edit-profile', { state: { userProfile: viewingUser, returnUrl: '/profile' } })} 
            className="edit-btn"
          >
            Edit Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
