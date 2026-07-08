import React, { useState, useEffect } from "react";
import { Dropdown, Modal, Form, Button } from "react-bootstrap";
import { FaPlus, FaMusic } from "react-icons/fa";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext"; 

export default function AddToPlaylist({ song, variant = "default" }) {
  const { user } = useAuth(); 
  const [playlists, setPlaylists] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.id) { // Only fetch if user exists
      fetchPlaylists();
    }
  }, [user?.id]); 

  const fetchPlaylists = async () => {
    if (!user?.id) return; 
    
    try {
      const response = await axios.get(`http://localhost:9000/api/playlists/${user.id}`);
      const regularPlaylists = response.data.filter(playlist => !playlist.isLikedSongs);
      setPlaylists(regularPlaylists);
    } catch (error) {
      console.error("Error fetching playlists:", error);
    }
  };

  const addToPlaylist = async (playlistId) => {
    if (!user?.id) return; 
    
    try {
      await axios.post("http://localhost:9000/api/playlists/add-song", {
        userId: user.id, 
        playlistId,
        song
      });
      
      const playlistName = playlists.find(p => p.id === playlistId)?.name || "playlist";
      console.log(`Added "${song.title}" to ${playlistName}`);
      
    } catch (error) {
      console.error("Error adding song to playlist:", error);
    }
  };

  const createPlaylistAndAdd = async () => {
    if (!newPlaylistName.trim() || !user?.id) return;

    setLoading(true);
    try {
      const createResponse = await axios.post("http://localhost:9000/api/playlists/create", {
        userId: user.id, 
        name: newPlaylistName.trim()
      });

      const newPlaylist = createResponse.data.playlist;
      
      await axios.post("http://localhost:9000/api/playlists/add-song", {
        userId: user.id, 
        playlistId: newPlaylist.id,
        song
      });

      setNewPlaylistName("");
      setShowCreateModal(false);
      fetchPlaylists();
      
      console.log(`Added "${song.title}" to new playlist "${newPlaylist.name}"`);
      
    } catch (error) {
      console.error("Error creating playlist and adding song:", error);
    }
    setLoading(false);
  };

  // Clean Plus Button Toggle
  const CustomToggle = React.forwardRef(({ children, onClick }, ref) => (
    <button
      ref={ref}
      className={`add-to-playlist-btn ${variant}`}
      onClick={onClick}
      title="Add to playlist"
    >
      <FaPlus />
    </button>
  ));

  // Don't render if no user is logged in
  if (!user) {
    return null;
  }

  return (
    <>
      <Dropdown>
        <Dropdown.Toggle as={CustomToggle} />

        <Dropdown.Menu className="add-to-playlist-menu">
          <Dropdown.Header>Add to playlist</Dropdown.Header>
          
          {playlists.length === 0 ? (
            <Dropdown.Item disabled>
              <FaMusic className="me-2" />
              No playlists yet
            </Dropdown.Item>
          ) : (
            playlists.map((playlist) => (
              <Dropdown.Item
                key={playlist.id}
                onClick={() => addToPlaylist(playlist.id)}
                className="playlist-dropdown-item"
              >
                <FaMusic className="me-2" />
                {playlist.name}
                <small className="text-muted ms-2">
                  ({playlist.songs?.length || 0} songs)
                </small>
              </Dropdown.Item>
            ))
          )}
          
          <Dropdown.Divider />
          
          <Dropdown.Item
            onClick={() => setShowCreateModal(true)}
            className="create-playlist-item"
          >
            <FaPlus className="me-2" />
            Create playlist
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>

      {/* Create New Playlist Modal */}
      <Modal 
        show={showCreateModal} 
        onHide={() => setShowCreateModal(false)}
        contentClassName="bg-dark text-white"
        size="sm"
      >
        <Modal.Header style={{ borderBottom: '1px solid #282828' }}>
          <Modal.Title>Create playlist</Modal.Title>
          <button
            type="button"
            className="custom-close-btn"
            onClick={() => setShowCreateModal(false)}
            aria-label="Close"
          >
            ×
          </button>
        </Modal.Header>

        <Modal.Body>
          <Form.Group>
            <Form.Label>Playlist name</Form.Label>
            <Form.Control
              type="text"
              placeholder="My Playlist #1"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="bg-transparent text-white border-secondary"
              autoFocus
            />
          </Form.Group>
          <small className="text-muted">
            "{song.title}" will be added to this playlist
          </small>
        </Modal.Body>
        <Modal.Footer style={{ borderTop: '1px solid #282828' }}>
          <Button 
            variant="secondary" 
            onClick={() => setShowCreateModal(false)}
          >
            Cancel
          </Button>
          <Button 
            variant="success" 
            onClick={createPlaylistAndAdd}
            disabled={!newPlaylistName.trim() || loading}
          >
            {loading ? "Creating..." : "Create & Add"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
