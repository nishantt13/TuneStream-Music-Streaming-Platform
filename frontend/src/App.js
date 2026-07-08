import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/spotify-theme.css';
import './styles/auth.css';
import './styles/landing.css'; 

import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Sidebar from "./components/layout/Sidebar";
import Player from "./components/music/Player";
import Home from "./pages/Home";
import Browse from "./pages/Browse";
import Search from "./pages/Search";
import Playlists from "./pages/Playlists";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import LandingPage from "./pages/LandingPage";
import FeedbackTrigger from './components/feedback/FeedbackTrigger';

// Main App Component (Inside AuthProvider)
function AppContent() {
  const { user } = useAuth();
  const [currentSong, setCurrentSong] = React.useState(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [queue, setQueue] = React.useState([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isShuffled, setIsShuffled] = React.useState(false);
  const [isRepeated, setIsRepeated] = React.useState(false);

  // Play a song and set up queue
  const playSong = (song, songList = []) => {
    setCurrentSong(song);
    setIsPlaying(true);
    
    if (songList.length > 0) {
      setQueue(songList);
      const index = songList.findIndex(s => s.id === song.id);
      setCurrentIndex(index >= 0 ? index : 0);
    } else if (queue.length === 0) {
      setQueue([song]);
      setCurrentIndex(0);
    }
  };

  // Play song from queue by index
  const playFromQueue = (index) => {
    if (index >= 0 && index < queue.length) {
      setCurrentIndex(index);
      setCurrentSong(queue[index]);
      setIsPlaying(true);
    }
  };

  // Next song
  const nextSong = () => {
    if (queue.length === 0) return;

    let nextIndex;
    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      nextIndex = currentIndex + 1;
      if (nextIndex >= queue.length) {
        nextIndex = isRepeated ? 0 : currentIndex;
      }
    }

    if (nextIndex !== currentIndex || isRepeated) {
      setCurrentIndex(nextIndex);
      setCurrentSong(queue[nextIndex]);
      setIsPlaying(true);
    }
  };

  // Previous song
  const prevSong = () => {
    if (queue.length === 0) return;

    let prevIndex;
    if (isShuffled) {
      prevIndex = Math.floor(Math.random() * queue.length);
    } else {
      prevIndex = currentIndex - 1;
      if (prevIndex < 0) {
        prevIndex = queue.length - 1;
      }
    }

    setCurrentIndex(prevIndex);
    setCurrentSong(queue[prevIndex]);
    setIsPlaying(true);
  };

  // Handle song end
  const handleSongEnd = () => {
    if (isRepeated) {
      setIsPlaying(true);
    } else {
      nextSong();
    }
  };

  // If user is not authenticated, show auth pages
  if (!user) {
    return (
      <div className="auth-app">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    );
  }

  // Main authenticated app
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={
            <ProtectedRoute>
              <Home playSong={playSong} />
            </ProtectedRoute>
          } />
          <Route path="/browse" element={
            <ProtectedRoute>
              <Browse playSong={playSong} />
            </ProtectedRoute>
          } />
          <Route path="/search" element={
            <ProtectedRoute>
              <Search playSong={playSong} />
            </ProtectedRoute>
          } />
          <Route path="/playlists" element={
            <ProtectedRoute>
              <Playlists playSong={playSong} />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      
      {/* PLAYER COMPONENT */}
      <Player 
        currentSong={currentSong}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        nextSong={nextSong}
        prevSong={prevSong}
        onSongEnd={handleSongEnd}
        isShuffled={isShuffled}
        setIsShuffled={setIsShuffled}
        isRepeated={isRepeated}
        setIsRepeated={setIsRepeated}
        queue={queue}
        currentIndex={currentIndex}
        playFromQueue={playFromQueue}
      />
      
      {/* SIMPLE FIXED FEEDBACK BUTTON */}
      <FeedbackTrigger />
    </div>
  );
}

// Root App Component
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
