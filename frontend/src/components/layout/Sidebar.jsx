import React, { useState } from 'react';
import { Nav, Dropdown } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaHome, FaSearch, FaMusic, FaListUl, FaUser, FaCog, FaSignOutAlt, FaChevronDown } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const CustomToggle = React.forwardRef(({ children, onClick }, ref) => (
    <button
      ref={ref}
      className="profile-dropdown-toggle"
      onClick={(e) => {
        e.preventDefault();
        onClick(e);
      }}
    >
      {children}
    </button>
  ));

  return (
    <div className="sidebar">
      {/* Logo */}
      <div className="logo-container">
        <img 
          src="/images/tunestream-logo.jpg" 
          alt="TuneStream" 
          className="sidebar-logo"
        />
      </div>
      
      {/* Main Navigation */}
      <Nav className="flex-column main-nav">
        <Nav.Link 
          as={Link} 
          to="/" 
          className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
        >
          <FaHome />
          Home
        </Nav.Link>
        <Nav.Link 
          as={Link} 
          to="/search" 
          className={`nav-item ${location.pathname === '/search' ? 'active' : ''}`}
        >
          <FaSearch />
          Search
        </Nav.Link>
        <Nav.Link 
          as={Link} 
          to="/browse" 
          className={`nav-item ${location.pathname === '/browse' ? 'active' : ''}`}
        >
          <FaMusic />
          Browse
        </Nav.Link>
        <Nav.Link 
          as={Link} 
          to="/playlists" 
          className={`nav-item ${location.pathname === '/playlists' ? 'active' : ''}`}
        >
          <FaListUl />
          Your Library
        </Nav.Link>
      </Nav>

      {/* User Profile Section */}
      <div className="sidebar-footer">
        <Dropdown show={showProfileMenu} onToggle={setShowProfileMenu}>
          <Dropdown.Toggle as={CustomToggle}>
            <div className="profile-section">
              <div className="profile-avatar">
                <FaUser />
              </div>
              <div className="profile-details">
                <div className="profile-name">{user?.fullName}</div>
                <div className="profile-email">{user?.email}</div>
              </div>
              <FaChevronDown className={`profile-arrow ${showProfileMenu ? 'open' : ''}`} />
            </div>
          </Dropdown.Toggle>

          <Dropdown.Menu className="profile-dropdown-menu">
            <Dropdown.Item
              as={Link}
              to="/profile"
              className="profile-dropdown-item"
            >
              <FaUser className="me-2" />
              Profile
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item
              onClick={handleLogout}
              className="profile-dropdown-item logout-item"
            >
              <FaSignOutAlt className="me-2" />
              Sign out
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </div>
  );
}
