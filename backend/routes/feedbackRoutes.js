const express = require("express");
const router = express.Router();
const fs = require("fs-extra");
const path = require("path");

const FEEDBACK_FILE = path.join(__dirname, "../data/feedback.json");

fs.ensureDirSync(path.dirname(FEEDBACK_FILE));

const loadFeedback = () => {
  try {
    if (fs.existsSync(FEEDBACK_FILE)) {
      return fs.readJsonSync(FEEDBACK_FILE);
    }
    return [];
  } catch (error) {
    return [];
  }
};

const saveFeedback = (feedback) => {
  fs.writeJsonSync(FEEDBACK_FILE, feedback, { spaces: 2 });
};

// Submit feedback
router.post("/", (req, res) => {
  try {
    const { userId, userName, rating, experience, suggestions, timestamp, userAgent } = req.body;
    
    const feedback = loadFeedback();
    
    const newFeedback = {
      id: Date.now().toString(),
      userId: userId || 'anonymous',
      userName: userName || 'Anonymous User',
      rating: parseInt(rating),
      experience: experience || '',
      suggestions: suggestions || '',
      timestamp,
      userAgent,
      ip: req.ip
    };
    
    feedback.push(newFeedback);
    saveFeedback(feedback);
    
    console.log(`✅ New feedback received: ${rating} stars from ${userName}`);
    
    res.json({ message: "Feedback submitted successfully", id: newFeedback.id });
  } catch (error) {
    console.error("Error saving feedback:", error);
    res.status(500).json({ error: "Failed to save feedback" });
  }
});

// Get feedback stats
router.get("/stats", (req, res) => {
  try {
    const feedback = loadFeedback();
    
    const stats = {
      totalFeedback: feedback.length,
      averageRating: feedback.length > 0 
        ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
        : 0,
      ratingDistribution: {
        5: feedback.filter(f => f.rating === 5).length,
        4: feedback.filter(f => f.rating === 4).length,
        3: feedback.filter(f => f.rating === 3).length,
        2: feedback.filter(f => f.rating === 2).length,
        1: feedback.filter(f => f.rating === 1).length
      },
      recentFeedback: feedback.slice(-5).reverse()
    };
    
    res.json(stats);
  } catch (error) {
    console.error("Error getting feedback stats:", error);
    res.status(500).json({ error: "Failed to get feedback stats" });
  }
});

module.exports = router;
