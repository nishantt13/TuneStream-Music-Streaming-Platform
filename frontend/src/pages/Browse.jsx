import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import axios from "axios";
import { FaPlay } from "react-icons/fa";
import AddToPlaylist from "../components/music/AddToPlaylist";
import SongRating from '../components/music/SongRating';
import { useAuth } from '../contexts/AuthContext';

export default function Browse({ playSong }) {
  const { user } = useAuth();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredSong, setHoveredSong] = useState(null);

  useEffect(() => {
    fetchAllSongs();
  }, []);

  const fetchAllSongs = async () => {
    try {
      const response = await axios.get("http://localhost:9000/api/music/trending?limit=50");
      setSongs(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching songs:", error);
      setLoading(false);
    }
  };

  // TRACK SONG PLAYS
  const trackPlay = async (song) => {
    if (!user?.id || !song?.id) return;
    
    try {
      await axios.post('http://localhost:9000/api/stats/track-play', {
        userId: user.id,
        songId: song.id,
        duration: 0 // Initial play tracking
      });
      
      if (song.artist) {
        await axios.post('http://localhost:9000/api/stats/track-artist', {
          userId: user.id,
          artist: song.artist
        });
      }
      
      console.log(`📊 Browse: Tracked play for ${song.title}`);
    } catch (error) {
      console.error('Error tracking play:', error);
    }
  };

  const handlePlaySong = (song) => {
    playSong(song, songs);
    trackPlay(song); // TRACK THE PLAY
  };

  // HANDLE MOUSE EVENTS TO CONTROL HOVER STATE
  const handleMouseEnter = (songId) => {
    setHoveredSong(songId);
  };

  const handleMouseLeave = () => {
    setHoveredSong(null);
  };

  // PREVENT HOVER STATE FROM CHANGING WHEN CLICKING BUTTONS
  const handleOverlayClick = (e) => {
    e.stopPropagation();
    // Don't change hover state when clicking overlay buttons
  };

  if (loading) {
    return (
      <Container>
        <h2 className="mb-4" style={{ color: '#ffffff' }}>Loading...</h2>
      </Container>
    );
  }

  return (
    <Container fluid>
      <h2 className="mb-4" style={{ color: '#ffffff', fontWeight: '700' }}>
        Browse Music
      </h2>
      
      <Row xs={1} sm={2} md={3} lg={4} xl={5} className="g-3">
        {songs.map((song) => (
          <Col key={song.id}>
            <Card 
              className="song-card position-relative"
              onClick={() => handlePlaySong(song)}
              onMouseEnter={() => handleMouseEnter(song.id)} // CONTROLLED HOVER
              onMouseLeave={handleMouseLeave}                // CONTROLLED HOVER
            >
              <Card.Img 
                variant="top" 
                src={song.cover_url || 'https://via.placeholder.com/200x200/1db954/ffffff?text=♪'}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/200x200/1db954/ffffff?text=♪';
                }}
              />
              
              {/* CONTROLLED OVERLAY VISIBILITY */}
              <div 
                className={`song-card-overlay ${hoveredSong === song.id ? 'show' : ''}`}
                onClick={handleOverlayClick}
                onMouseEnter={() => setHoveredSong(song.id)} // MAINTAIN HOVER WHEN OVER OVERLAY
              >
                <AddToPlaylist 
                  song={song} 
                  variant="overlay"
                  onClick={handleOverlayClick} // PREVENT HOVER CHANGES
                />
              </div>
              
              <Card.Body>
                <Card.Title className="text-truncate">{song.title}</Card.Title>
                <Card.Text className="text-truncate">{song.artist}</Card.Text>
                
                {/* ADD MUSIC RATING HERE */}
                <SongRating song={song} variant="card" size="small" />
                
                <div 
                  className="genre-text text-truncate"
                  style={{ 
                    color: '#b3b3b3', 
                    fontSize: '12px', 
                    marginTop: '4px' 
                  }}
                >
                  {song.genre || 'Unknown'}
                </div>
              </Card.Body>
              
              {/* PLAY BUTTON - ONLY SHOW ON HOVER */}
              <button 
                className={`btn-play ${hoveredSong === song.id ? 'show' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlaySong(song);
                }}
              >
                <FaPlay />
              </button>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}
