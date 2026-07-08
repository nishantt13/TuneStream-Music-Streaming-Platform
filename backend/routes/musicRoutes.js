const express = require("express");
const router = express.Router();
const musicService = require("../services/musicService");

// Get trending songs
router.get("/trending", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const songs = await musicService.getTrendingSongs(limit);
    res.json(songs);
  } catch (error) {
    console.error("Trending songs error:", error);
    res.status(500).json({ error: "Failed to fetch trending songs" });
  }
});

// Get songs by genre
router.get("/genre/:genre", async (req, res) => {
  try {
    const { genre } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const songs = await musicService.getSongsByGenre(genre, limit);
    res.json(songs);
  } catch (error) {
    console.error("Genre songs error:", error);
    res.status(500).json({ error: "Failed to fetch songs by genre" });
  }
});

// Get popular genres
router.get("/genres", (req, res) => {
  const genres = [
    "rock", "pop", "jazz", "classical", "electronic", 
    "hiphop", "reggae", "folk", "metal", "blues"
  ];
  res.json(genres);
});

module.exports = router;
