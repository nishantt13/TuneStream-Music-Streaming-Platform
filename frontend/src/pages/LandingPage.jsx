import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { 
  FaPlay, 
  FaMusic, 
  FaHeadphones, 
  FaUsers, 
  FaInfinity,
  FaInstagram,
  FaTwitter,
  FaFacebookF,
  FaYoutube,
  FaPaperPlane
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const albumCovers = [
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1493216982860-4f60a24aaab0?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1520872024865-3ff2805d8bb8?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1445985543470-41fba5c3144a?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1502691876148-a84978e59af8?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1493216982860-4f60a24aaab0?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1520872024865-3ff2805d8bb8?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1445985543470-41fba5c3144a?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1502691876148-a84978e59af8?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1493216982860-4f60a24aaab0?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1520872024865-3ff2805d8bb8?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1445985543470-41fba5c3144a?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1502691876148-a84978e59af8?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1493216982860-4f60a24aaab0?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop&crop=center',
  'https://images.unsplash.com/photo-1520872024865-3ff2805d8bb8?w=400&h=400&fit=crop&crop=center'
];

export default function LandingPage() {
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(loginData.email, loginData.password);
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  const handleInputChange = (e) => {
    setLoginData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError('');
  };

  return (
    <div className="landing-page">
      {/* Netflix-style Static Album Grid Background */}
      <div className="album-grid-background">
        {albumCovers.map((cover, index) => (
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
      <div className="landing-overlay" />

      {/* Header */}
      <header className="landing-header">
        <Container>
          <div className="d-flex justify-content-between align-items-center py-3">
            <div className="logo-section">
              <img 
                src="/images/tunestream-logo.jpg" 
                alt="TuneStream" 
                className="landing-logo"
              />
            </div>
            {!showLoginForm && (
              <Button
                variant="outline-light"
                className="sign-in-btn"
                onClick={() => setShowLoginForm(true)}
              >
                Sign In
              </Button>
            )}
          </div>
        </Container>
      </header>

      {/* Main Content */}
      <main className="landing-main">
        <Container>
          {!showLoginForm ? (
            /* Hero Section */
            <div className="hero-section">
              <Row className="justify-content-center align-items-center min-vh-75">
                <Col lg={8} xl={6} className="hero-content text-center">
                  <h1 className="hero-title">
                    Unlimited music & more.
                  </h1>
                  <p className="hero-subtitle">
                    Listen to millions of songs and podcasts, create playlists, and discover new music you'll love.
                  </p>
                  
                  <div className="hero-features">
                    <div className="feature-item">
                      <FaMusic className="feature-icon" />
                      <span>50+ million songs</span>
                    </div>
                    <div className="feature-item">
                      <FaHeadphones className="feature-icon" />
                      <span>High quality audio</span>
                    </div>
                    <div className="feature-item">
                      <FaUsers className="feature-icon" />
                      <span>Share with friends</span>
                    </div>
                    <div className="feature-item">
                      <FaInfinity className="feature-icon" />
                      <span>Unlimited skips</span>
                    </div>
                  </div>

                  <div className="hero-actions">
                    <Button
                      as={Link}
                      to="/register"
                      className="cta-button primary"
                      size="lg"
                    >
                      <FaPlay className="me-2" />
                      Start Listening Free
                    </Button>
                    <Button
                      variant="outline-light"
                      size="lg"
                      className="cta-button secondary"
                      onClick={() => setShowLoginForm(true)}
                    >
                      I already have an account
                    </Button>
                  </div>
                </Col>
              </Row>
            </div>
          ) : (
            /* Login Form Section */
            <div className="login-section">
              <Row className="justify-content-center align-items-center min-vh-75">
                <Col md={6} lg={4}>
                  <Card className="login-card">
                    <Card.Body className="p-5">
                      <div className="text-center mb-4">
                        <h2 className="login-title">Welcome back</h2>
                        <p className="login-subtitle">Sign in to your TuneStream account</p>
                      </div>

                      {error && (
                        <Alert variant="danger" className="mb-4">
                          {error}
                        </Alert>
                      )}

                      <Form onSubmit={handleLoginSubmit}>
                        <Form.Group className="mb-3">
                          <Form.Control
                            type="email"
                            name="email"
                            placeholder="Email address"
                            value={loginData.email}
                            onChange={handleInputChange}
                            className="landing-input"
                            size="lg"
                            required
                          />
                        </Form.Group>

                        <Form.Group className="mb-4">
                          <Form.Control
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={loginData.password}
                            onChange={handleInputChange}
                            className="landing-input"
                            size="lg"
                            required
                          />
                        </Form.Group>

                        <Button
                          type="submit"
                          className="landing-login-btn w-100"
                          size="lg"
                          disabled={loading}
                        >
                          {loading ? 'Signing in...' : 'Sign In'}
                        </Button>
                      </Form>

                      <div className="text-center mt-4">
                        <p className="signup-link">
                          Don't have an account?{' '}
                          <Link to="/register" className="link-primary">
                            Sign up for TuneStream
                          </Link>
                        </p>
                      </div>

                      <div className="text-center mt-3">
                        <Button
                          variant="link"
                          className="back-to-hero"
                          onClick={() => setShowLoginForm(false)}
                        >
                          ← Back to main page
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          )}
        </Container>
      </main>

      {/* Footer - Only show on hero section, not login form */}
      {!showLoginForm && (
        <footer className="landing-footer">
          <Container>
            <Row className="footer-main">
              <Col md={3} className="footer-section">
                <div className="footer-brand">
                  <img 
                    src="/images/tunestream-logo.jpg" 
                    alt="TuneStream" 
                    className="footer-logo"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <h5>TuneStream</h5>
                  <p>Your ultimate music streaming experience. Discover, play, and enjoy millions of songs.</p>
                </div>
              </Col>

              <Col md={2} className="footer-section">
                <h6 className="footer-title">Company</h6>
                <ul className="footer-links">
                  <li><a href="#about">About</a></li>
                  <li><a href="#careers">Careers</a></li>
                  <li><a href="#press">For the Record</a></li>
                  <li><a href="#investors">Investors</a></li>
                </ul>
              </Col>

              <Col md={2} className="footer-section">
                <h6 className="footer-title">Communities</h6>
                <ul className="footer-links">
                  <li><a href="#artists">For Artists</a></li>
                  <li><a href="#developers">Developers</a></li>
                  <li><a href="#advertising">Advertising</a></li>
                  <li><a href="#vendors">Vendors</a></li>
                </ul>
              </Col>

              <Col md={2} className="footer-section">
                <h6 className="footer-title">Useful Links</h6>
                <ul className="footer-links">
                  <li><a href="#support">Support</a></li>
                  <li><a href="#download">Free Mobile App</a></li>
                  <li><a href="#privacy">Privacy Policy</a></li>
                  <li><a href="#terms">Terms of Service</a></li>
                </ul>
              </Col>

              <Col md={3} className="footer-section">
                <h6 className="footer-title">Connect With Us</h6>
                <div className="social-links">
                  <a href="#" className="social-link" title="Instagram">
                    <FaInstagram />
                  </a>
                  <a href="#" className="social-link" title="Twitter">
                    <FaTwitter />
                  </a>
                  <a href="#" className="social-link" title="Facebook">
                    <FaFacebookF />
                  </a>
                  <a href="#" className="social-link" title="YouTube">
                    <FaYoutube />
                  </a>
                </div>
                
                <div className="newsletter">
                  <h6>Stay Updated</h6>
                  <div className="newsletter-form">
                    <input 
                      type="email" 
                      placeholder="Enter your email" 
                      className="newsletter-input"
                    />
                    <button className="newsletter-btn">
                      <FaPaperPlane />
                    </button>
                  </div>
                </div>
              </Col>
            </Row>

            <hr className="footer-divider" />

            <Row className="footer-bottom">
              <Col md={6}>
                <div className="footer-bottom-links">
                  <a href="#legal">Legal</a>
                  <a href="#privacy">Privacy Center</a>
                  <a href="#cookies">Cookies</a>
                  <a href="#accessibility">Accessibility</a>
                </div>
              </Col>
              <Col md={6} className="text-end">
                <p className="footer-copyright">
                  © {new Date().getFullYear()} TuneStream. All rights reserved.
                  <span className="footer-location">🇮🇳 India</span>
                </p>
              </Col>
            </Row>
          </Container>
        </footer>
      )}
    </div>
  );
}
