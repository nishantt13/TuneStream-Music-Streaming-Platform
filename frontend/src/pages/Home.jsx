import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { FaPlay, FaArrowUp, FaFire, FaClock, FaSearch, FaMusic, FaListUl, FaDice, FaHeart } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

export default function Home({ playSong }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState('');
  const [recentSongs, setRecentSongs] = useState([]);
  const [featuredPlaylists, setFeaturedPlaylists] = useState([]);
  const [allSongs, setAllSongs] = useState([]);
  const [userPlaylists, setUserPlaylists] = useState([]);
  const [userLikedSongs, setUserLikedSongs] = useState([]);
  const [userStats, setUserStats] = useState({
    songsPlayed: 0,
    listeningTime: '0h 0m',
    artistsDiscovered: 0,
    playlistsCreated: 0
  });

  // Quick Actions Configuration
  const quickActions = [
    { 
      name: "Search Music", 
      color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", 
      emoji: "🔍", 
      icon: FaSearch,
      description: "Find songs & artists",
      action: () => navigate('/search')
    },
    { 
      name: "Browse All", 
      color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", 
      emoji: "🎵", 
      icon: FaMusic,
      description: "Explore music library",
      action: () => navigate('/browse')
    },
    { 
      name: "Your Library", 
      color: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)", 
      emoji: "📚", 
      icon: FaListUl,
      description: "Playlists & liked songs",
      action: () => navigate('/playlists')
    },
    { 
      name: "Surprise Me", 
      color: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)", 
      emoji: "🎲", 
      icon: FaDice,
      description: "Play random music",
      action: () => handleSurpriseMe()
    }
  ];

  // Dynamic greeting
  useEffect(() => {
    const updateGreeting = () => {
      const now = new Date();
      const hour = now.getHours();
      
      let timeGreeting = '';
      if (hour >= 5 && hour < 12) {
        timeGreeting = 'Good morning';
      } else if (hour >= 12 && hour < 17) {
        timeGreeting = 'Good afternoon';
      } else if (hour >= 17 && hour < 22) {
        timeGreeting = 'Good evening';
      } else {
        timeGreeting = 'Good night';
      }
      
      setGreeting(timeGreeting);
    };

    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  // Fetch all data when component mounts
  useEffect(() => {
    if (user?.id) {
      fetchAllData();
    }
  }, [user?.id]);

  const fetchAllData = async () => {
    await Promise.all([
      fetchRecentSongs(),
      fetchFeaturedPlaylists(),
      fetchAllSongs(),
      fetchUserPlaylists(),
      fetchUserLikedSongs(),
      calculateUserStats()
    ]);
  };

  const fetchRecentSongs = async () => {
    try {
      const response = await axios.get('http://localhost:9000/api/music/recent');
      setRecentSongs(response.data.slice(0, 6));
    } catch (error) {
      console.error('Error fetching recent songs:', error);
    }
  };

  const fetchFeaturedPlaylists = async () => {
    try {
      const response = await axios.get('http://localhost:9000/api/music/featured-playlists');
      setFeaturedPlaylists(response.data.slice(0, 4));
    } catch (error) {
      console.error('Error fetching featured playlists:', error);
    }
  };

  const fetchAllSongs = async () => {
    try {
      const response = await axios.get('http://localhost:9000/api/music/songs');
      setAllSongs(response.data);
    } catch (error) {
      console.error('Error fetching all songs:', error);
    }
  };

  const fetchUserPlaylists = async () => {
    try {
      const response = await axios.get(`http://localhost:9000/api/playlists/${user.id}`);
      setUserPlaylists(response.data);
    } catch (error) {
      console.error('Error fetching user playlists:', error);
    }
  };

  const fetchUserLikedSongs = async () => {
    try {
      const response = await axios.get(`http://localhost:9000/api/playlists/${user.id}/liked-songs`);
      setUserLikedSongs(response.data);
    } catch (error) {
      console.error('Error fetching liked songs:', error);
    }
  };

  const calculateUserStats = async () => {
    try {
      const playlistsResponse = await axios.get(`http://localhost:9000/api/playlists/${user.id}`);
      const playlists = playlistsResponse.data;
      
      const likedResponse = await axios.get(`http://localhost:9000/api/playlists/${user.id}/liked-songs`);
      const likedSongs = likedResponse.data;
      
      const totalSongs = likedSongs.length;
      const totalPlaylists = playlists.filter(p => !p.isLikedSongs).length;
      const uniqueArtists = new Set(likedSongs.map(song => song.artist)).size;
      
      const estimatedMinutes = totalSongs * 3.5;
      const hours = Math.floor(estimatedMinutes / 60);
      const minutes = Math.floor(estimatedMinutes % 60);
      
      setUserStats({
        songsPlayed: totalSongs,
        listeningTime: `${hours}h ${minutes}m`,
        artistsDiscovered: uniqueArtists,
        playlistsCreated: totalPlaylists
      });
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  // Generate quick mix data from real user data
  const getQuickMixes = () => {
    const mixes = [];
    
    if (userLikedSongs.length > 0) {
      mixes.push({
        id: 'liked-songs',
        name: 'Liked Songs',
        image: userLikedSongs[0]?.cover_url || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop',
        type: 'liked',
        count: userLikedSongs.length,
        songs: userLikedSongs
      });
    }

    userPlaylists.filter(p => !p.isLikedSongs).slice(0, 4).forEach(playlist => {
      mixes.push({
        id: playlist.id,
        name: playlist.name,
        image: playlist.songs?.[0]?.cover_url || 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=100&h=100&fit=crop',
        type: 'playlist',
        count: playlist.songs?.length || 0,
        songs: playlist.songs || []
      });
    });

    if (mixes.length < 6 && recentSongs.length > 0) {
      mixes.push({
        id: 'recent',
        name: 'Recently Played',
        image: recentSongs[0]?.cover_url || 'https://images.unsplash.com/photo-1493216982860-4f60a24aaab0?w=100&h=100&fit=crop',
        type: 'recent',
        count: recentSongs.length,
        songs: recentSongs
      });
    }

    return mixes.slice(0, 6);
  };

  const getTrendingSongs = () => {
    return allSongs.slice(0, 5).map((song, index) => ({
      ...song,
      trend: `+${Math.floor(Math.random() * 30) + 10}%`
    }));
  };

  // Event handlers
  const handlePlaySong = (song) => {
    playSong(song, recentSongs);
  };

  const handleQuickMixPlay = (mix) => {
    if (mix.songs && mix.songs.length > 0) {
      playSong(mix.songs[0], mix.songs);
    } else if (mix.type === 'liked') {
      navigate('/playlists');
    }
  };

  const handleTrendingPlay = (song) => {
    playSong(song, getTrendingSongs());
  };

  const handleBrowseClick = () => {
    navigate('/browse');
  };

  // NEW: Surprise Me functionality
  const handleSurpriseMe = () => {
    let songsToShuffle = [];
    
    // Combine all available songs
    if (userLikedSongs.length > 0) {
      songsToShuffle = [...userLikedSongs];
    }
    if (recentSongs.length > 0) {
      songsToShuffle = [...songsToShuffle, ...recentSongs];
    }
    if (allSongs.length > 0 && songsToShuffle.length < 10) {
      songsToShuffle = [...songsToShuffle, ...allSongs.slice(0, 20)];
    }
    
    // Remove duplicates
    songsToShuffle = songsToShuffle.filter((song, index, self) => 
      index === self.findIndex(s => s.id === song.id)
    );
    
    if (songsToShuffle.length > 0) {
      // Shuffle the array
      const shuffled = [...songsToShuffle].sort(() => Math.random() - 0.5);
      playSong(shuffled[0], shuffled);
    } else {
      console.log('No songs available for surprise play');
    }
  };

  const quickMixes = getQuickMixes();
  const trendingSongs = getTrendingSongs();

  return (
    <Container fluid>
      {/* Dynamic Greeting Header */}
      <div className="home-header mb-4">
        <h1 className="greeting-text">
          {greeting}{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}!
        </h1>
        <p className="greeting-subtitle">
          {getGreetingMessage(new Date().getHours())}
        </p>
      </div>

      {/* Quick Mix Tiles */}
      {quickMixes.length > 0 && (
        <div className="home-section mb-5">
          <Row className="g-3">
            {quickMixes.map((mix) => (
              <Col xs={12} sm={6} md={4} lg={2} key={mix.id}>
                <Card 
                  className="quick-mix-tile" 
                  onClick={() => handleQuickMixPlay(mix)}
                >
                  <div className="quick-mix-content">
                    <img 
                      src={mix.image} 
                      alt={mix.name}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/80x80/1db954/ffffff?text=♪';
                      }}
                    />
                    <div className="quick-mix-info">
                      <h6>{mix.name}</h6>
                      {mix.type === 'liked' && <FaHeart className="liked-icon" />}
                    </div>
                    <FaPlay className="quick-play-btn" />
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Quick Actions - REPLACED MOOD CARDS */}
      <div className="home-section mb-5">
        <h3 className="section-title mb-3">Quick actions</h3>
        <Row className="g-3">
          {quickActions.map((action) => (
            <Col xs={6} sm={4} md={3} key={action.name}>
              <Card 
                className="action-card" 
                style={{ background: action.color }}
                onClick={action.action}
              >
                <Card.Body className="text-center">
                  <div className="action-icon mb-2">
                    <span className="action-emoji">{action.emoji}</span>
                  </div>
                  <h6 className="action-name">{action.name}</h6>
                  <small className="action-description">{action.description}</small>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      {/* Real User Stats */}
      <Card className="stats-card mb-5">
        <Card.Body>
          <h5 className="mb-3">
            <FaClock className="me-2" />
            Your music year so far
          </h5>
          <Row className="text-center">
            <Col xs={6} md={3}>
              <div className="stat-item">
                <h3 className="stat-number">{userStats.songsPlayed}</h3>
                <small className="stat-label">Songs played</small>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="stat-item">
                <h3 className="stat-number">{userStats.listeningTime}</h3>
                <small className="stat-label">Listening time</small>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="stat-item">
                <h3 className="stat-number">{userStats.artistsDiscovered}</h3>
                <small className="stat-label">Artists discovered</small>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="stat-item">
                <h3 className="stat-number">{userStats.playlistsCreated}</h3>
                <small className="stat-label">Playlists created</small>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Trending Section */}
      {trendingSongs.length > 0 && (
        <div className="home-section mb-5">
          <h3 className="section-title mb-3">
            <FaFire className="me-2 text-warning" />
            Trending now
          </h3>
          <Row className="g-3">
            {trendingSongs.map((song, index) => (
              <Col xs={12} sm={6} md={4} lg={2} key={song.id}>
                <Card 
                  className="trending-card"
                  onClick={() => handleTrendingPlay(song)}
                >
                  <div className="trending-rank">#{index + 1}</div>
                  <img 
                    src={song.cover_url || 'https://via.placeholder.com/150x150/1db954/ffffff?text=♪'} 
                    alt={song.title}
                    className="trending-image"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/150x150/1db954/ffffff?text=♪';
                    }}
                  />
                  <Card.Body>
                    <h6 className="trending-title">{song.title}</h6>
                    <small className="trending-artist">{song.artist}</small>
                    <div className="trend-indicator">
                      <FaArrowUp className="text-success me-1" />
                      <span className="trend-percent">{song.trend}</span>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Recently Played Section */}
      {recentSongs.length > 0 && (
        <div className="home-section mb-5">
          <h3 className="section-title">Recently played</h3>
          <Row xs={1} sm={2} md={3} className="g-3">
            {recentSongs.map((song) => (
              <Col key={song.id}>
                <Card className="recent-song-card" onClick={() => handlePlaySong(song)}>
                  <div className="d-flex align-items-center">
                    <img
                      src={song.cover_url || 'https://via.placeholder.com/80x80/1db954/ffffff?text=♪'}
                      alt={song.title}
                      className="recent-song-image"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/80x80/1db954/ffffff?text=♪';
                      }}
                    />
                    <div className="recent-song-info">
                      <h6 className="song-title">{song.title}</h6>
                      <p className="song-artist">{song.artist}</p>
                    </div>
                    <Button variant="success" className="play-btn-small">
                      <FaPlay />
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Featured Playlists Section */}
      {featuredPlaylists.length > 0 && (
        <div className="home-section">
          <h3 className="section-title">Made for you</h3>
          <Row xs={1} sm={2} md={3} lg={4} className="g-4">
            {featuredPlaylists.map((playlist) => (
              <Col key={playlist.id}>
                <Card className="playlist-card">
                  <Card.Img
                    variant="top"
                    src={playlist.image || 'https://via.placeholder.com/300x300/1db954/ffffff?text=♪'}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x300/1db954/ffffff?text=♪';
                    }}
                  />
                  <Card.Body>
                    <Card.Title className="playlist-title">{playlist.name}</Card.Title>
                    <Card.Text className="playlist-description">
                      {playlist.description}
                    </Card.Text>
                  </Card.Body>
                  <Button variant="success" className="playlist-play-btn">
                    <FaPlay />
                  </Button>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Empty state for new users */}
      {quickMixes.length === 0 && recentSongs.length === 0 && featuredPlaylists.length === 0 && (
        <div className="empty-home-state">
          <div className="text-center">
            <h4>Welcome to TuneStream!</h4>
            <p>Start exploring music to see your personalized recommendations here.</p>
            <Button 
              variant="success" 
              onClick={handleBrowseClick}
              size="lg"
            >
              Browse Music
            </Button>
          </div>
        </div>
      )}
    </Container>
  );
}

// Helper function
const getGreetingMessage = (hour) => {
  if (hour >= 5 && hour < 12) {
    return "Start your day with some great music";
  } else if (hour >= 12 && hour < 17) {
    return "Perfect time for your favorite tunes";
  } else if (hour >= 17 && hour < 22) {
    return "Unwind with some relaxing music";
  } else {
    return "Late night listening session?";
  }
};
