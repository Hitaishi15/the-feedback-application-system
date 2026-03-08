import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="nav-wrapper">
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <div className="logo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="logo-text">FeedBack</span>
          </Link>

          <div className="nav-center">
            {user && <Link to="/dashboard" className="nav-link">Dashboard</Link>}
            <a href="#principles" className="nav-link">Why Your Voice Matters</a>
            <a href="#process" className="nav-link">How It Works</a>
          </div>

          <div className="nav-actions">
            {!user ? (
              <div className="nav-auth-group">
                <Link to="/login" className="nav-link-secondary">Sign In</Link>
                <Link to="/register" className="nav-btn-premium">Get Started</Link>
              </div>
            ) : (
              <div className="nav-auth-group">
                <div className="user-profile-pill">
                  <div className="user-avatar-mini"></div>
                  <span className="user-name-mini">{user.name || 'User'}</span>
                </div>
                <button onClick={handleLogout} className="logout-icon-btn" title="Logout">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
