import React, { useState } from 'react';
import { Container, Card, Form, Button, Alert, Modal } from 'react-bootstrap';
import { FaUser, FaEdit, FaKey, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  
  const [editMode, setEditMode] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handlePasswordChange = (e) => {
    setPasswordData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const result = await updateProfile(formData);
    
    if (result.success) {
      setSuccess('Profile updated successfully!');
      setEditMode(false);
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      setLoading(false);
      return;
    }

    const result = await updateProfile({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    });
    
    if (result.success) {
      setSuccess('Password updated successfully!');
      setShowPasswordModal(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container fluid>
      <div className="profile-header mb-4">
        <div className="d-flex align-items-center">
          <div className="profile-avatar">
            <FaUser size={60} />
          </div>
          <div className="profile-info ms-4">
            <div className="profile-type">PROFILE</div>
            <h1 className="profile-name">{user?.fullName}</h1>
            <div className="profile-meta">
              <span className="profile-email">{user?.email}</span>
              <span className="profile-dot">•</span>
              <span className="profile-date">
                Joined {new Date(user?.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        
        <div className="profile-actions">
          <Button
            variant="outline-success"
            className="me-2"
            onClick={() => setEditMode(!editMode)}
          >
            <FaEdit className="me-2" />
            {editMode ? 'Cancel' : 'Edit Profile'}
          </Button>
          <Button
            variant="outline-secondary"
            className="me-2"
            onClick={() => setShowPasswordModal(true)}
          >
            <FaKey className="me-2" />
            Change Password
          </Button>
          <Button
            variant="outline-danger"
            onClick={handleLogout}
          >
            <FaSignOutAlt className="me-2" />
            Sign Out
          </Button>
        </div>
      </div>

      <Card className="profile-card">
        <Card.Body>
          {success && (
            <Alert variant="success" className="mb-4">
              {success}
            </Alert>
          )}
          
          {error && (
            <Alert variant="danger" className="mb-4">
              {error}
            </Alert>
          )}

          {editMode ? (
            <Form onSubmit={handleUpdateProfile}>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="profile-input"
                  required
                />
              </Form.Group>
              
              <div className="d-flex gap-2">
                <Button
                  type="submit"
                  variant="success"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditMode(false)}
                >
                  Cancel
                </Button>
              </div>
            </Form>
          ) : (
            <div className="profile-details">
              <div className="detail-row">
                <label>Full Name</label>
                <span>{user?.fullName}</span>
              </div>
              <div className="detail-row">
                <label>Email</label>
                <span>{user?.email}</span>
              </div>
              <div className="detail-row">
                <label>Last Login</label>
                <span>{new Date(user?.lastLogin).toLocaleString()}</span>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Change Password Modal */}
      <Modal 
        show={showPasswordModal} 
        onHide={() => setShowPasswordModal(false)}
        contentClassName="bg-dark text-white"
      >
        <Modal.Header closeButton>
          <Modal.Title>Change Password</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdatePassword}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Current Password</Form.Label>
              <Form.Control
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                className="bg-transparent text-white border-secondary"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                className="bg-transparent text-white border-secondary"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Confirm New Password</Form.Label>
              <Form.Control
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                className="bg-transparent text-white border-secondary"
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowPasswordModal(false)}>
              Cancel
            </Button>
            <Button variant="success" type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
