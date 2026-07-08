import React, { useState, useRef, useEffect } from "react";
import { 
  FaPlay, 
  FaPause, 
  FaStepBackward, 
  FaStepForward, 
  FaVolumeUp, 
  FaVolumeMute, 
  FaHeart, 
  FaRegHeart,
  FaRandom,
  FaRedo,
  FaListUl
} from "react-icons/fa";
import axios from "axios";
import AddToPlaylist from "./AddToPlaylist";
import { useAuth } from '../../contexts/AuthContext';
import SongRating from './SongRating';

export default function Player({ 
  currentSong, 
  isPlaying, 
  setIsPlaying,
  nextSong,
  prevSong,
  onSongEnd,
  isShuffled,
  setIsShuffled,
  isRepeated,
  setIsRepeated,
  queue,
  currentIndex,
  playFromQueue
}) {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const audioRef = useRef(null);

  
  const trackSongPlay = async (song, duration = 0) => {
    if (!user?.id || !song?.id) return;
    
    try {
      await axios.post('http://localhost:9000/api/stats/track-play', {
        userId: user.id,
        songId: song.id,
        duration: Math.floor(duration)
      });
      
      // Also track the artist
      if (song.artist) {
        await axios.post('http://localhost:9000/api/stats/track-artist', {
          userId: user.id,
          artist: song.artist
        });
      }
      
      console.log(`📊 Tracked play: ${song.title} by ${song.artist} (${Math.floor(duration)}s)`);
    } catch (error) {
      console.error('Error tracking play:', error);
    }
  };

  // Check if current song is liked when it changes
  useEffect(() => {
    if (user?.id && currentSong?.id) {
      checkIfSongIsLiked();
    }
  }, [user?.id, currentSong?.id]);

  const checkIfSongIsLiked = async () => {
    if (!user?.id || !currentSong?.id) return;
    
    try {
      const response = await axios.get(`http://localhost:9000/api/playlists/${user.id}/liked/${currentSong.id}`);
      setIsLiked(response.data.liked);
    } catch (error) {
      console.error("Error checking if song is liked:", error);
      setIsLiked(false);
    }
  };

  // Load song when currentSong changes
  useEffect(() => {
    if (currentSong && audioRef.current) {
      audioRef.current.src = currentSong.audio_url;
      audioRef.current.load();
      audioRef.current.volume = volume;
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      }
    }
  }, [currentSong]);

  // Handle play/pause state changes
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // ENHANCED AUDIO EVENT HANDLERS WITH TRACKING
  useEffect(() => {
    if (audioRef.current) {
      const audio = audioRef.current;
      
      // Track when song starts playing
      const handlePlay = () => {
        setIsPlaying(true);
        // Track the play immediately when song starts
        if (currentSong) {
          trackSongPlay(currentSong, 0);
        }
      };
      
      // Track when song ends (full duration)
      const handleEnded = () => {
        if (currentSong && audio.duration) {
          trackSongPlay(currentSong, audio.duration);
        }
        onSongEnd();
      };
      
      // Track significant listening time (after 30 seconds)
      const handleTimeUpdate = () => {
        setCurrentTime(audio.currentTime);
        
        // Track after 30 seconds of listening
        if (audio.currentTime > 30 && !audio.dataset.tracked30s) {
          audio.dataset.tracked30s = 'true';
          trackSongPlay(currentSong, 30);
        }
        
        // Track after 60% of song is played
        if (audio.duration && (audio.currentTime / audio.duration) > 0.6 && !audio.dataset.tracked60) {
          audio.dataset.tracked60 = 'true';
          trackSongPlay(currentSong, audio.currentTime);
        }
      };

      const handleLoadedMetadata = () => {
        setDuration(audio.duration);
      };

      // Add event listeners
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('ended', handleEnded);
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('loadedmetadata', handleLoadedMetadata);

      return () => {
        // Remove event listeners
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('ended', handleEnded);
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      };
    }
  }, [currentSong, onSongEnd]);

  // Reset tracking flags when song changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.dataset.tracked30s = 'false';
      audioRef.current.dataset.tracked60 = 'false';
    }
  }, [currentSong]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleLike = async () => {
    if (!currentSong || !user?.id) {
      console.log('Song or user not available');
      return;
    }

    try {
      if (isLiked) {
        await axios.post("http://localhost:9000/api/playlists/unlike-song", {
          userId: user.id,
          songId: currentSong.id
        });
        setIsLiked(false);
        console.log(`Unliked: ${currentSong.title}`);
      } else {
        await axios.post("http://localhost:9000/api/playlists/like-song", {
          userId: user.id,
          song: currentSong
        });
        setIsLiked(true);
        console.log(`Liked: ${currentSong.title}`);
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const toggleShuffle = () => {
    setIsShuffled(!isShuffled);
  };

  const toggleRepeat = () => {
    setIsRepeated(!isRepeated);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleQueue = () => {
    setShowQueue(!showQueue);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e) => {
    if (audioRef.current) {
      const progressBar = e.currentTarget;
      const clickX = e.clientX - progressBar.offsetLeft;
      const width = progressBar.offsetWidth;
      const newTime = (clickX / width) * duration;
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  // Handle queue item click
  const handleQueueItemClick = (index, e) => {
    // Don't trigger if clicking on AddToPlaylist button
    if (e.target.closest('.add-to-playlist-btn')) {
      return;
    }
    playFromQueue(index);
  };

  if (!currentSong) {
    return null;
  }

  return (
    <>
      <div className="player-container">
        <audio ref={audioRef} />
        
        {/* Left section - Song info, like, rating, and add to playlist */}
        <div className="player-info">
          <img 
            src={currentSong.cover_url || 'https://via.placeholder.com/56x56/1db954/ffffff?text=♪'} 
            alt={currentSong.title}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/56x56/1db954/ffffff?text=♪';
            }}
          />
          <div className="player-song-info">
            <h6>{currentSong.title}</h6>
            <p>{currentSong.artist}</p>
            
            {/* ADD MUSIC RATING IN PLAYER */}
            <SongRating song={currentSong} variant="player" size="small" />
          </div>
          
          <div className="player-actions">
            <button 
              className="like-button"
              onClick={toggleLike}
              style={{
                background: 'none',
                border: 'none',
                color: isLiked ? '#1db954' : '#b3b3b3',
                fontSize: '16px',
                cursor: 'pointer',
                transition: 'color 0.2s ease',
                padding: '8px'
              }}
              title={isLiked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}
            >
              {isLiked ? <FaHeart /> : <FaRegHeart />}
            </button>
            
            <div 
              onClick={(e) => e.stopPropagation()}
              style={{ marginLeft: '4px' }}
            >
              <AddToPlaylist song={currentSong} />
            </div>
          </div>
        </div>

        {/* Center section - Controls and progress */}
        <div className="player-controls">
          <div className="player-buttons">
            <button 
              className={`control-button ${isShuffled ? 'active' : ''}`}
              onClick={toggleShuffle}
              title="Shuffle"
            >
              <FaRandom />
            </button>
            <button 
              className="player-button" 
              title="Previous"
              onClick={prevSong}
              disabled={queue.length <= 1}
            >
              <FaStepBackward />
            </button>
            <button className="play-button" onClick={togglePlay} title={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? <FaPause /> : <FaPlay />}
            </button>
            <button 
              className="player-button" 
              title="Next"
              onClick={nextSong}
              disabled={queue.length <= 1}
            >
              <FaStepForward />
            </button>
            <button 
              className={`control-button ${isRepeated ? 'active' : ''}`}
              onClick={toggleRepeat}
              title="Repeat"
            >
              <FaRedo />
            </button>
          </div>
          
          <div className="progress-container">
            <span className="time-text">{formatTime(currentTime)}</span>
            <div className="progress-bar" onClick={handleProgressClick}>
              <div 
                className="progress-fill" 
                style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
              />
            </div>
            <span className="time-text">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right section - Volume and Queue */}
        <div className="player-right-controls">
          <button 
            className="control-button"
            onClick={toggleQueue}
            title="Queue"
            style={{ marginRight: '16px' }}
          >
            <FaListUl />
          </button>
          
          <div className="volume-controls-inline">
            <button 
              className="volume-button"
              onClick={toggleMute}
              title="Volume"
            >
              {isMuted || volume === 0 ? <FaVolumeMute /> : <FaVolumeUp />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="volume-slider-inline"
              style={{
                '--volume-percent': `${(isMuted ? 0 : volume) * 100}%`
              }}
            />
            <span className="volume-percentage">
              {Math.round((isMuted ? 0 : volume) * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Enhanced Queue Panel */}
      {showQueue && (
        <div className="queue-panel">
          <div className="queue-header">
            <h6>Queue ({queue.length} songs)</h6>
            <button onClick={toggleQueue} className="close-queue">×</button>
          </div>
          <div className="queue-content">
            {queue.map((song, index) => (
              <div 
                key={`queue-${song.id}-${index}`}
                className={`queue-item ${index === currentIndex ? 'active' : ''}`}
                onClick={(e) => handleQueueItemClick(index, e)}
                title="Click to play"
              >
                <div className="queue-item-left">
                  <img 
                    src={song.cover_url || 'https://via.placeholder.com/40x40/1db954/ffffff?text=♪'} 
                    alt={song.title}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/40x40/1db954/ffffff?text=♪';
                    }}
                  />
                  <div className="queue-song-info">
                    <div className="queue-song-title">{song.title}</div>
                    <div className="queue-song-artist">{song.artist}</div>
                    
                    {/* 🌟 ADD MUSIC RATING IN QUEUE */}
                    <SongRating song={song} variant="compact" size="small" />
                  </div>
                </div>
                
                <div className="queue-actions">
                  <AddToPlaylist song={song} />
                  {index === currentIndex && (
                    <span className="now-playing" title="Now Playing">
                      {isPlaying ? '♪' : '⏸'}
                    </span>
                  )}
                </div>
              </div>
            ))}
            
            {queue.length === 0 && (
              <div className="queue-empty">
                <p>Queue is empty</p>
                <small>Songs will appear here when you play them</small>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
