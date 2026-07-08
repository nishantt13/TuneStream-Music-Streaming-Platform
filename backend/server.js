const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const app = express();
const port = 9000;

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Routes
const musicRoutes = require("./routes/musicRoutes");
const searchRoutes = require("./routes/searchRoutes");
const playlistRoutes = require("./routes/playlistRoutes");
const authRoutes = require("./routes/authRoutes"); // ADD THIS
const feedbackRoutes = require('./routes/feedbackRoutes');
app.use('/api/feedback', feedbackRoutes);

const musicRatingRoutes = require('./routes/musicRatingRoutes');

app.use('/api/music-ratings', musicRatingRoutes);


app.use("/api/music", musicRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/auth", authRoutes); 

app.get("/", (req, res) => {
  res.json({ message: "TuneStream API Server Running!" });
});

app.listen(port, () => {
  console.log(`TuneStream server running on http://localhost:${port}`);
});
