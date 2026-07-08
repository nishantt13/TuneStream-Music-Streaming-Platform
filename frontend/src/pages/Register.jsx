import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { FaEye, FaEyeSlash, FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const albumCovers = [
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1493216982860-4f60a24aaab0?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1520872024865-3ff2805d8bb8?w=400&h=400&fit=crop&crop=center',
]

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    const result = await register(formData.fullName, formData.email, formData.password);
    
    if (result.success) {
      navigate('/', { replace: true });
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="register-page">
      {}
      <div className="album-grid-background">
        {albumCovers.slice(0, 48).map((cover, index) => (
          <div
            key={index}
            className="grid-album"
            style={{
              backgroundImage: `url(${cover})`
            }}
          />
        ))}
      </div>

      {/* Gradient Overlay */}
      <div className="register-overlay" />

      {/* Header */}
      <header className="register-header">
        <Container>
          <div className="d-flex justify-content-between align-items-center py-3">
            <Link to="/" className="back-link">
              <FaArrowLeft className="me-2" />
              Back to TuneStream
            </Link>
            <img 
              src="/images/tunestream-logo.jpg" 
              alt="TuneStream" 
              className="register-logo"
            />
          </div>
        </Container>
      </header>

      {/* Main Content */}
      <Container>
        <Row className="justify-content-center align-items-center min-vh-75">
          <Col md={6} lg={5}>
            <Card className="register-card">
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <h1 className="register-title">Join TuneStream</h1>
                  <p className="register-subtitle">Create your account and start your musical journey</p>
                </div>

                {error && (
                  <Alert variant="danger" className="mb-4">
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Control
                      type="text"
                      name="fullName"
                      placeholder="Full Name"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="register-input"
                      size="lg"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Control
                      type="email"
                      name="email"
                      placeholder="Email address"
                      value={formData.email}
                      onChange={handleChange}
                      className="register-input"
                      size="lg"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <div className="password-input-container">
                      <Form.Control
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Create password"
                        value={formData.password}
                        onChange={handleChange}
                        className="register-input password-input"
                        size="lg"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                    <small className="password-hint">
                      Password must be at least 6 characters
                    </small>
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="register-input"
                      size="lg"
                      required
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    className="register-btn w-100"
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? 'Creating account...' : 'Create Account'}
                  </Button>
                </Form>

                <div className="text-center mt-4">
                  <p className="login-link">
                    Already have an account?{' '}
                    <Link to="/" className="link-primary">
                      Sign in to TuneStream
                    </Link>
                  </p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
