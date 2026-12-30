import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineMenuAlt3, HiX } from 'react-icons/hi';
import { FiLogOut, FiUser, FiPlusCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <motion.nav
      className="navbar"
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link to="/" className="navbar-brand" onClick={() => setMobileOpen(false)}>
        <span className="brand-icon">✦</span>
        <span className="brand-gradient">Learnly</span>
      </Link>

      <button
        className="mobile-menu-btn"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <HiX /> : <HiOutlineMenuAlt3 />}
      </button>

      <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
        {user ? (
          <>
            <Link
              to="/ask-question"
              className="btn-primary-nav"
              onClick={() => setMobileOpen(false)}
            >
              <FiPlusCircle /> Ask Question
            </Link>
            <NotificationBell />
            <Link
              to="/profile"
              className="navbar-user"
              onClick={() => setMobileOpen(false)}
            >
              {user.avatar ? (
                <img src={user.avatar} alt={user.username} className="navbar-avatar" />
              ) : (
                <span className="navbar-avatar-placeholder">
                  {user.username?.charAt(0).toUpperCase()}
                </span>
              )}
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {user.username}
              </span>
            </Link>
            <button onClick={handleLogout} title="Logout">
              <FiLogOut /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={() => setMobileOpen(false)}>
              Log In
            </Link>
            <Link
              to="/signup"
              className="btn-primary-nav"
              onClick={() => setMobileOpen(false)}
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </motion.nav>
  );
};

export default Navbar;
