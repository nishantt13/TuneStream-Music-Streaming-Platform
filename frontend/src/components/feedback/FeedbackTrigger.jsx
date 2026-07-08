import React, { useState } from 'react';
import { Button } from 'react-bootstrap';
import { FaStar } from 'react-icons/fa';
import FeedbackModal from './FeedbackModal';

export default function FeedbackTrigger() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      {/* Fixed Feedback Button - Always Visible */}
      <div className="feedback-fixed">
        <Button
          variant="success"
          className="feedback-btn-simple"
          onClick={() => setShowModal(true)}
          title="Rate your TuneStream experience"
        >
          <FaStar className="me-2" />
          Feedback
        </Button>
      </div>

      <FeedbackModal 
        show={showModal} 
        onHide={() => setShowModal(false)}
      />
    </>
  );
}
