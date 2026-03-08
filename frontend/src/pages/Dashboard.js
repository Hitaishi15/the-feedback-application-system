import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user.name}!</h1>
        <p className="user-info">
          {user.email} • {user.department || 'No Department'}
          {user.departmentVerified && (
            <span className="verified-badge">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Verified
            </span>
          )}
        </p>
      </div>

      {!user.departmentVerified ? (
        <div className="alert alert-warning">
          <h3>⚠️ Department Verification Required</h3>
          <p>Please verify your department to access all features.</p>
          <Link to="/verify-department" className="btn btn-primary">
            Verify Department
          </Link>
        </div>
      ) : (
        <div className="dashboard-grid">
          <Link to="/submit-feedback" className="dashboard-card">
            <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            <h3>Submit Feedback</h3>
            <p>Share your thoughts and experiences</p>
          </Link>

          <Link to="/my-feedback" className="dashboard-card">
            <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <h3>My Feedback</h3>
            <p>View your submitted feedback history</p>
          </Link>

          <Link to="/community" className="dashboard-card">
            <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <h3>Community</h3>
            <p>Engage with peers and discussions</p>
          </Link>

          {/* Analytics available for all users - shows department data for regular users, all data for admins */}
          <Link to="/analytics" className={`dashboard-card ${user.role === 'admin' ? 'admin-only' : ''}`}>
            <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <h3>Analytics</h3>
            <p>
              {user.role === 'admin' 
                ? 'View comprehensive system insights' 
                : `View ${user.department} department insights`
              }
            </p>
            {user.role === 'admin' && <span className="admin-badge">All Departments</span>}
          </Link>

          {/* Show Admin Dashboard for admin users */}
          {user.role === 'admin' && (
            <Link to="/admin" className="dashboard-card admin-only">
              <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 1l3 6 6 .75-4.12 4.62L18 19l-6-3-6 3 1.88-6.63L3 7.75 9 7z" />
              </svg>
              <h3>Admin Dashboard</h3>
              <p>Manage system and view detailed reports</p>
              <span className="admin-badge">Admin Only</span>
            </Link>
          )}
        </div>
      )}

      <div className="dashboard-info">
        <h2>Quick Tips</h2>
        <ul>
          <li>
            <svg className="tip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Your feedback helps improve the educational experience
          </li>
          <li>
            <svg className="tip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            You can submit feedback anonymously
          </li>
          <li>
            <svg className="tip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            All content is filtered for inappropriate language
          </li>
          <li>
            <svg className="tip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Engage respectfully in community discussions
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
