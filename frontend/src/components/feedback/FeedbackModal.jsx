import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { FaStar, FaRegStar, FaComment, FaThumbsUp } from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function FeedbackModal({ show, onHide }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [experience, setExperience] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) return;

    setLoading(true);
    try {
      await axios.post('http://localhost:9000/api/feedback', {
        userId: user?.id,
        userName: user?.fullName || 'Anonymous',
        rating,
        experience,
        suggestions,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });

      setSubmitted(true);
      setTimeout(() => {
        onHide();
        setSubmitted(false);
        setRating(0);
        setExperience('');
        setSuggestions('');
      }, 2000);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
    setLoading(false);
  };

  const experienceLabels = {
    1: '😞 Poor',
    2: '😐 Fair', 
    3: '🙂 Good',
    4: '😊 Great',
    5: '🤩 Excellent'
  };

  if (submitted) {
    return (
      <Modal show={show} onHide={onHide} centered size="sm">
        <Modal.Body className="text-center p-4 bg-dark text-white">
          <FaThumbsUp size={48} className="text-success mb-3" />
          <h5>Thank you for your feedback!</h5>
          <p className="text-muted">Your input helps us improve TuneStream.</p>
        </Modal.Body>
      </Modal>
    );
  }

  return (
    <Modal show={show} onHide={onHide} centered size="md">
      <Modal.Header closeButton className="bg-dark text-white border-secondary">
        <Modal.Title>
          <FaComment className="me-2" />
          Rate Your Experience
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body className="bg-dark text-white">
        <Form onSubmit={handleSubmit}>
          {/* ENHANCED PREMIUM STAR RATING */}
          <div className="text-center mb-4">
            <h6 className="mb-3">How would you rate TuneStream?</h6>
            <div className="premium-star-rating mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`premium-star-btn ${(hoverRating || rating) >= star ? 'active' : ''}`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <div className="star-container">
                    <FaStar className="star-bg" />
                    <FaStar className="star-fill" />
                    <div className="star-glow"></div>
                    <div className="star-sparkle"></div>
                  </div>
                  <span className="star-number">{star}</span>
                </button>
              ))}
            </div>
            
            {(hoverRating || rating) > 0 && (
              <div className="rating-feedback">
                <div className="rating-display">
                  <span className="rating-number">{hoverRating || rating}</span>
                  <div className="rating-stars-mini">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FaStar 
                        key={star}
                        className={`mini-star ${(hoverRating || rating) >= star ? 'filled' : ''}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="experience-label-enhanced">
                  <span className="label-emoji">{experienceLabels[hoverRating || rating].split(' ')[0]}</span>
                  <span className="label-text">{experienceLabels[hoverRating || rating].split(' ')[1]}</span>
                </div>
              </div>
            )}
          </div>

          {/* Experience Feedback */}
          <Form.Group className="mb-3">
            <Form.Label>What did you like most about TuneStream?</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Tell us about your experience..."
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="bg-secondary text-white border-secondary"
            />
          </Form.Group>

          {/* Suggestions */}
          <Form.Group className="mb-4">
            <Form.Label>Any suggestions for improvement? (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              placeholder="How can we make TuneStream better?"
              value={suggestions}
              onChange={(e) => setSuggestions(e.target.value)}
              className="bg-secondary text-white border-secondary"
            />
          </Form.Group>

          {rating === 0 && (
            <Alert variant="warning" className="mb-3">
              Please select a rating before submitting.
            </Alert>
          )}
        </Form>
      </Modal.Body>

      <Modal.Footer className="bg-dark border-secondary">
        <Button variant="secondary" onClick={onHide}>
          Maybe Later
        </Button>
        <Button 
          variant="success" 
          onClick={handleSubmit}
          disabled={rating === 0 || loading}
        >
          {loading ? 'Submitting...' : 'Submit Feedback'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
