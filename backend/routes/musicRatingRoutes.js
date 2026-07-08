const express = require("express");
const router = express.Router();
const fs = require("fs-extra");
const path = require("path");

const MUSIC_RATINGS_FILE = path.join(__dirname, "../data/musicRatings.json");
const USERS_FILE = path.join(__dirname, "../data/users.json");

// Ensure data directory exists
fs.ensureDirSync(path.dirname(MUSIC_RATINGS_FILE));

const loadMusicRatings = () => {
  try {
    if (fs.existsSync(MUSIC_RATINGS_FILE)) {
      return fs.readJsonSync(MUSIC_RATINGS_FILE);
    }
    return {};
  } catch (error) {
    return {};
  }
};

const saveMusicRatings = (ratings) => {
  fs.writeJsonSync(MUSIC_RATINGS_FILE, ratings, { spaces: 2 });
};

// 👤 GET USER NAME BY ID
const getUserName = (userId) => {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const users = fs.readJsonSync(USERS_FILE);
      const user = users.find(u => u.id === userId);
      return user ? user.fullName : 'Anonymous User';
    }
  } catch (error) {
    console.error('Error reading users file:', error);
  }
  return 'Anonymous User';
};

// Rate a song
router.post("/rate", (req, res) => {
  try {
    const { userId, songId, songTitle, songArtist, rating } = req.body;
    
    if (!userId || !songId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Invalid rating data" });
    }

    const ratings = loadMusicRatings();
    
    if (!ratings[songId]) {
      ratings[songId] = {
        songTitle: songTitle || 'Unknown',
        songArtist: songArtist || 'Unknown',
        ratings: {}
      };
    }
    
    // 🌟 GET USER NAME AND STORE IT WITH RATING
    const userName = getUserName(userId);
    
    ratings[songId].ratings[userId] = {
      rating: parseInt(rating),
      userName: userName, // 👤 STORE USER NAME
      timestamp: new Date().toISOString()
    };
    
    saveMusicRatings(ratings);
    
    // 🌟 LOG WITH USER NAME INSTEAD OF ID
    console.log(`⭐ Music Rating: "${songTitle}" rated ${rating} stars by ${userName}`);
    
    res.json({ message: "Song rated successfully" });
  } catch (error) {
    console.error("Error saving music rating:", error);
    res.status(500).json({ error: "Failed to save rating" });
  }
});

// Get average rating for a song
router.get("/:songId/average", (req, res) => {
  try {
    const { songId } = req.params;
    const ratings = loadMusicRatings();
    
    const songData = ratings[songId];
    if (!songData || !songData.ratings) {
      return res.json({ average: 0, total: 0 });
    }
    
    const ratingValues = Object.values(songData.ratings).map(r => r.rating);
    
    if (ratingValues.length === 0) {
      return res.json({ average: 0, total: 0 });
    }
    
    const average = ratingValues.reduce((sum, rating) => sum + rating, 0) / ratingValues.length;
    
    res.json({
      average: Math.round(average * 10) / 10,
      total: ratingValues.length
    });
  } catch (error) {
    console.error("Error getting average rating:", error);
    res.status(500).json({ error: "Failed to get average rating" });
  }
});

// Get user's rating for a song
router.get("/:songId/user/:userId", (req, res) => {
  try {
    const { songId, userId } = req.params;
    const ratings = loadMusicRatings();
    
    const userRating = ratings[songId]?.ratings?.[userId]?.rating || 0;
    
    res.json({ rating: userRating });
  } catch (error) {
    console.error("Error getting user rating:", error);
    res.status(500).json({ error: "Failed to get user rating" });
  }
});

// 🌟 GET DETAILED RATINGS WITH USER NAMES
router.get("/:songId/details", (req, res) => {
  try {
    const { songId } = req.params;
    const ratings = loadMusicRatings();
    
    const songData = ratings[songId];
    if (!songData || !songData.ratings) {
      return res.json({ 
        songTitle: 'Unknown',
        songArtist: 'Unknown',
        ratings: [],
        averageRating: 0,
        totalRatings: 0
      });
    }

    // 🌟 FORMAT RATINGS WITH USER NAMES
    const ratingsWithNames = Object.entries(songData.ratings).map(([userId, ratingData]) => ({
      userId,
      userName: ratingData.userName || getUserName(userId),
      rating: ratingData.rating,
      timestamp: ratingData.timestamp
    }));

    const ratingValues = ratingsWithNames.map(r => r.rating);
    const average = ratingValues.length > 0 
      ? ratingValues.reduce((sum, rating) => sum + rating, 0) / ratingValues.length 
      : 0;

    res.json({
      songTitle: songData.songTitle,
      songArtist: songData.songArtist,
      ratings: ratingsWithNames,
      averageRating: Math.round(average * 10) / 10,
      totalRatings: ratingsWithNames.length
    });
  } catch (error) {
    console.error("Error getting rating details:", error);
    res.status(500).json({ error: "Failed to get rating details" });
  }
});

// Get top rated songs
router.get("/top-rated", (req, res) => {
  try {
    const ratings = loadMusicRatings();
    const topRated = [];
    
    Object.entries(ratings).forEach(([songId, data]) => {
      const ratingValues = Object.values(data.ratings).map(r => r.rating);
      if (ratingValues.length >= 3) { // At least 3 ratings
        const average = ratingValues.reduce((sum, rating) => sum + rating, 0) / ratingValues.length;
        topRated.push({
          songId,
          title: data.songTitle,
          artist: data.songArtist,
          averageRating: Math.round(average * 10) / 10,
          totalRatings: ratingValues.length
        });
      }
    });
    
    // Sort by average rating, then by total ratings
    topRated.sort((a, b) => {
      if (b.averageRating === a.averageRating) {
        return b.totalRatings - a.totalRatings;
      }
      return b.averageRating - a.averageRating;
    });
    
    res.json(topRated.slice(0, 20)); // Top 20
  } catch (error) {
    console.error("Error getting top rated songs:", error);
    res.status(500).json({ error: "Failed to get top rated songs" });
  }
});

module.exports = router;
