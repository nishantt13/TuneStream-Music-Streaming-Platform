import React, { useState } from "react";
import { Container, Row, Col, Card, Form } from "react-bootstrap";
import axios from "axios";
import { FaSearch, FaPlay } from "react-icons/fa";
import AddToPlaylist from "../components/music/AddToPlaylist";

export default function Search({ playSong }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `http://localhost:9000/api/search/songs?q=${encodeURIComponent(searchQuery)}&limit=30`
      );
      setResults(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error searching songs:", error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    
    const timeoutId = setTimeout(() => {
      handleSearch(value);
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  const handlePlaySong = (song) => {
    playSong(song, results);
  };

  return (
    <Container fluid>
      <h2 className="mb-4" style={{ color: '#ffffff', fontWeight: '700' }}>
        Search
      </h2>
      
      <div className="search-container">
        <Form.Control
          type="text"
          placeholder="What do you want to listen to?"
          value={query}
          onChange={handleInputChange}
          className="search-input"
        />
        <FaSearch className="search-icon" />
      </div>

      {loading && (
        <p style={{ color: '#b3b3b3' }}>Searching...</p>
      )}

      {!loading && query && results.length === 0 && (
        <p style={{ color: '#b3b3b3' }}>No results found for "{query}"</p>
      )}

      {results.length > 0 && (
        <>
          <h3 className="mb-3" style={{ color: '#ffffff', fontSize: '20px' }}>
            Search Results
          </h3>
          <Row xs={1} sm={2} md={3} lg={4} xl={5} className="g-3">
            {results.map((song) => (
              <Col key={song.id}>
                <Card 
                  className="song-card position-relative"
                  onClick={() => handlePlaySong(song)}
                >
                  <Card.Img 
                    variant="top" 
                    src={song.cover_url || 'https://via.placeholder.com/200x200/1db954/ffffff?text=♪'}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/200x200/1db954/ffffff?text=♪';
                    }}
                  />
                  <div 
  className="song-card-overlay"
  onClick={(e) => e.stopPropagation()}
>
  <AddToPlaylist song={song} />
</div>
                  <Card.Body>
                    <Card.Title className="text-truncate">{song.title}</Card.Title>
                    <Card.Text className="text-truncate">{song.artist}</Card.Text>
                    <div style={{ color: '#b3b3b3', fontSize: '12px', marginTop: '4px' }}>
                      {song.source}
                    </div>
                  </Card.Body>
                  <button className="btn-play">
                    <FaPlay />
                  </button>
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}

      {!query && (
        <div style={{ textAlign: 'center', marginTop: '60px' }}>
          <FaSearch size={64} style={{ color: '#404040', marginBottom: '20px' }} />
          <h4 style={{ color: '#b3b3b3' }}>Start typing to search for songs</h4>
        </div>
      )}
    </Container>
  );
}
