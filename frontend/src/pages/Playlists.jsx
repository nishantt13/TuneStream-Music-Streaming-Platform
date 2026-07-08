import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Button, Form, Modal, ListGroup } from "react-bootstrap";
import axios from "axios";
import { FaPlus, FaPlay, FaMusic, FaTrash, FaArrowLeft } from "react-icons/fa";
import { useAuth } from '../contexts/AuthContext'; 

export default function Playlists({ playSong }) {
  const { user } = useAuth(); // GET USER FROM CONTEXT
  const [playlists, setPlaylists] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [playlistToDelete, setPlaylistToDelete] = useState(null);
  const [playlistSongs, setPlaylistSongs] = useState([]);


  useEffect(() => {
    if (user?.id) { // Only fetch if user exists
      fetchPlaylists();
    }
  }, [user?.id]); // Re-fetch when user changes

  const fetchPlaylists = async () => {
    if (!user?.id) return; 
    
    try {
      const response = await axios.get(`http://localhost:9000/api/playlists/${user.id}`);
      setPlaylists(response.data);
    } catch (error) {
      console.error("Error fetching playlists:", error);
    }
  };

  const createPlaylist = async () => {
    if (!newPlaylistName.trim() || !user?.id) return;

    try {
      await axios.post("http://localhost:9000/api/playlists/create", {
        userId: user.id, 
        name: newPlaylistName.trim()
      });
      setNewPlaylistName("");
      setShowCreateModal(false);
      fetchPlaylists();
    } catch (error) {
      console.error("Error creating playlist:", error);
    }
  };

  const deletePlaylist = async () => {
    if (!playlistToDelete || !user?.id) return;

    try {
      console.log(`Attempting to delete playlist: ${playlistToDelete.id}`);
      
      const response = await axios.post(`http://localhost:9000/api/playlists/delete`, {
        userId: user.id, 
        playlistId: playlistToDelete.id
      });
      
      console.log("Delete response:", response.data);
      
      setShowDeleteModal(false);
      setPlaylistToDelete(null);
      
      if (selectedPlaylist && selectedPlaylist.id === playlistToDelete.id) {
        setSelectedPlaylist(null);
      }
      
      fetchPlaylists();
      
      console.log("Playlist deleted successfully");
    } catch (error) {
      console.error("Error deleting playlist:", error);
      console.error("Error response:", error.response?.data);
      
      setShowDeleteModal(false);
      setPlaylistToDelete(null);
      
      alert("Failed to delete playlist. Please try again.");
    }
  };

  const openPlaylist = (playlist) => {
    setShowDeleteModal(false);
    setPlaylistToDelete(null);
    setSelectedPlaylist(playlist);
    setPlaylistSongs(playlist.songs || []);
  };

  const handlePlaySong = (song) => {
    playSong(song, playlistSongs);
  };

  const handleDeleteFromCard = (playlist, e) => {
    e.stopPropagation();
    setPlaylistToDelete(playlist);
    setShowDeleteModal(true);
  };

  const handleDeleteFromPlaylistView = (playlist) => {
    setPlaylistToDelete(playlist);
    setShowDeleteModal(true);
  };

  const removeSongFromPlaylist = async (songId) => {
    if (!selectedPlaylist || !user?.id) return;

    try {
      await axios.post("http://localhost:9000/api/playlists/remove-song", {
        userId: user.id, 
        playlistId: selectedPlaylist.id,
        songId
      });
      
      const updatedSongs = playlistSongs.filter(song => song.id !== songId);
      setPlaylistSongs(updatedSongs);
      
      setPlaylists(playlists.map(p => 
        p.id === selectedPlaylist.id 
          ? { ...p, songs: updatedSongs }
          : p
      ));
    } catch (error) {
      console.error("Error removing song from playlist:", error);
    }
  };

  const handleBackToLibrary = () => {
    setSelectedPlaylist(null);
    setShowDeleteModal(false);
    setPlaylistToDelete(null);
  };

  // Show loading if user not loaded yet
  if (!user) {
    return (
      <Container fluid className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <div className="text-center text-white">
          <div className="spinner-border text-success mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading your library...</p>
        </div>
      </Container>
    );
  }


  if (selectedPlaylist) {
    return (
      <Container fluid>
        {}
        <div className="playlist-header mb-4">
          <div className="d-flex align-items-center">
            <button 
              className="back-button"
              onClick={handleBackToLibrary}
              title="Back to Your Library"
            >
              <FaArrowLeft />
            </button>
            <div className="playlist-info">
              <div className="playlist-type">PLAYLIST</div>
              <h1 className="playlist-title">{selectedPlaylist.name}</h1>
              <div className="playlist-meta">
                <span className="playlist-owner">Your Library</span>
                <span className="playlist-dot">•</span>
                <span className="playlist-count">{playlistSongs.length} songs</span>
              </div>
            </div>
          </div>
          
          {/* Delete Playlist Button */}
          {!selectedPlaylist.isLikedSongs && (
            <div className="playlist-actions">
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => handleDeleteFromPlaylistView(selectedPlaylist)}
                className="delete-playlist-btn"
              >
                <FaTrash className="me-2" />
                Delete Playlist
              </Button>
            </div>
          )}
        </div>

        {playlistSongs.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '60px' }}>
            <FaMusic size={64} style={{ color: '#404040', marginBottom: '20px' }} />
            <h4 style={{ color: '#b3b3b3' }}>This playlist is empty</h4>
            <p style={{ color: '#b3b3b3' }}>Add songs by searching and clicking the + button</p>
          </div>
        ) : (
          <ListGroup variant="flush">
            {playlistSongs.map((song, index) => (
              <ListGroup.Item 
                key={`${song.id}-${index}`}
                className="bg-transparent border-0 text-white p-3 playlist-song-item"
                style={{ borderBottom: '1px solid #282828' }}
              >
                <div className="d-flex align-items-center">
                  <img 
                    src={song.cover_url || 'https://via.placeholder.com/50x50/1db954/ffffff?text=♪'}
                    alt={song.title}
                    style={{ width: 50, height: 50, borderRadius: '4px', marginRight: '16px' }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/50x50/1db954/ffffff?text=♪';
                    }}
                  />
                  <div className="flex-grow-1">
                    <h6 className="mb-1 text-white">{song.title}</h6>
                    <small className="text-muted">{song.artist}</small>
                  </div>
                  <div className="playlist-song-actions">
                    <Button 
                      variant="link"
                      className="text-success p-1 me-2"
                      onClick={() => handlePlaySong(song)}
                      title="Play"
                    >
                      <FaPlay />
                    </Button>
                    <Button
                      variant="link"
                      className="text-danger p-1"
                      onClick={() => removeSongFromPlaylist(song.id)}
                      title="Remove from playlist"
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}

        {/* Delete Confirmation Modal */}
        <Modal 
          show={showDeleteModal} 
          onHide={() => {
            setShowDeleteModal(false);
            setPlaylistToDelete(null);
          }}
          contentClassName="bg-dark text-white"
          size="sm"
        >
          <Modal.Header closeButton style={{ borderBottom: '1px solid #282828' }}>
            <Modal.Title>Delete Playlist</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p>Are you sure you want to delete "{playlistToDelete?.name}"?</p>
            <small className="text-muted">This action cannot be undone.</small>
          </Modal.Body>
          <Modal.Footer style={{ borderTop: '1px solid #282828' }}>
            <Button 
              variant="secondary" 
              onClick={() => {
                setShowDeleteModal(false);
                setPlaylistToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={deletePlaylist}>
              Delete
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    );
  }

  // Main library view
  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-white fw-bold">Your Library</h2>
        <Button 
          variant="success"
          onClick={() => setShowCreateModal(true)}
          className="d-flex align-items-center"
        >
          <FaPlus className="me-2" />
          Create Playlist
        </Button>
      </div>

      {playlists.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: '60px' }}>
          <FaMusic size={64} style={{ color: '#404040', marginBottom: '20px' }} />
          <h4 style={{ color: '#b3b3b3' }}>Create your first playlist</h4>
          <p style={{ color: '#b3b3b3' }}>It's easy, we'll help you</p>
          <Button variant="success" onClick={() => setShowCreateModal(true)}>
            Create Playlist
          </Button>
        </div>
      ) : (
        <Row xs={1} sm={2} md={3} lg={4} xl={5} className="g-3">
          {playlists.map((playlist) => (
            <Col key={playlist.id}>
              <Card 
                className="song-card position-relative playlist-card"
                onClick={() => openPlaylist(playlist)}
              >
                <div 
                  style={{
                    height: 200,
                    background: playlist.isLikedSongs 
                      ? 'linear-gradient(135deg, #ff006e, #8338ec)'
                      : 'linear-gradient(135deg, #1db954, #191414)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '48px',
                    color: 'white'
                  }}
                >
                  {playlist.isLikedSongs ? '♥' : <FaMusic />}
                </div>
                
                {!playlist.isLikedSongs && (
                  <div 
                    className="playlist-delete-overlay"
                    onClick={(e) => handleDeleteFromCard(playlist, e)}
                  >
                    <FaTrash />
                  </div>
                )}
                
                <Card.Body>
                  <Card.Title className="text-truncate">{playlist.name}</Card.Title>
                  <Card.Text className="text-truncate">
                    {playlist.songs?.length || 0} songs
                  </Card.Text>
                </Card.Body>
                <button className="btn-play">
                  <FaPlay />
                </button>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Create Playlist Modal */}
      <Modal 
        show={showCreateModal} 
        onHide={() => setShowCreateModal(false)}
        contentClassName="bg-dark text-white"
        size="sm"
      >
        <Modal.Header closeButton style={{ borderBottom: '1px solid #282828' }}>
          <Modal.Title>Create Playlist</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Playlist Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="My Playlist #1"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="bg-transparent text-white border-secondary"
              autoFocus
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer style={{ borderTop: '1px solid #282828' }}>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={createPlaylist}>
            Create
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal - FOR LIBRARY VIEW */}
      <Modal 
        show={showDeleteModal} 
        onHide={() => {
          setShowDeleteModal(false);
          setPlaylistToDelete(null);
        }}
        contentClassName="bg-dark text-white"
        size="sm"
      >
        <Modal.Header closeButton style={{ borderBottom: '1px solid #282828' }}>
          <Modal.Title>Delete Playlist</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete "{playlistToDelete?.name}"?</p>
          <small className="text-muted">This action cannot be undone.</small>
        </Modal.Body>
        <Modal.Footer style={{ borderTop: '1px solid #282828' }}>
          <Button 
            variant="secondary" 
            onClick={() => {
              setShowDeleteModal(false);
              setPlaylistToDelete(null);
            }}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={deletePlaylist}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
