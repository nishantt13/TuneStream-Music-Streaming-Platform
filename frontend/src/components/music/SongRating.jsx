import React, { useState, useEffect } from 'react';
import { FaStar, FaRegStar } from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

export default function SongRating({ song, variant = "default", size = "small" }) {
  const { user } = useAuth();
  const [userRating, setUserRating] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [loading, setLoading] = useState(false);

  // Size configurations
  const sizeConfig = {
    small: { starSize: '12px', gap: '2px', fontSize: '0.7rem' },
    medium: { starSize: '16px', gap: '4px', fontSize: '0.8rem' },
    large: { starSize: '20px', gap: '6px', fontSize: '0.9rem' }
  };

  const config = sizeConfig[size] || sizeConfig.small;

  useEffect(() => {
    if (user?.id && song?.id) {
      fetchRatings();
    }
  }, [user?.id, song?.id]);

  const fetchRatings = async () => {
    try {
      // Get average rating and user's rating
      const [avgResponse, userResponse] = await Promise.all([
        axios.get(`http://localhost:9000/api/music-ratings/${song.id}/average`),
        axios.get(`http://localhost:9000/api/music-ratings/${song.id}/user/${user.id}`)
      ]);
      
      setAverageRating(avgResponse.data.average || 0);
      setTotalRatings(avgResponse.data.total || 0);
      setUserRating(userResponse.data.rating || 0);
    } catch (error) {
      console.error('Error fetching ratings:', error);
    }
  };

  const handleRate = async (rating) => {
    if (!user?.id || loading) return;

    setLoading(true);
    try {
      await axios.post('http://localhost:9000/api/music-ratings/rate', {
        userId: user.id,
        songId: song.id,
        songTitle: song.title,
        songArtist: song.artist,
        rating: rating
      });
      
      setUserRating(rating);
      fetchRatings(); // Refresh ratings
      
      console.log(`⭐ Rated "${song.title}" with ${rating} stars`);
    } catch (error) {
      console.error('Error rating song:', error);
    }
    setLoading(false);
  };

  if (!user || !song) return null;

  return (
    <div className={`song-rating song-rating-${variant} song-rating-${size}`}>
      {/* User Rating Stars */}
      <div 
        className="rating-stars-user" 
        style={{ gap: config.gap }}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            className="star-btn"
            onClick={() => handleRate(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            disabled={loading}
            title={`Rate ${star} star${star > 1 ? 's' : ''}`}
            style={{ fontSize: config.starSize }}
          >
            {(hoverRating || userRating) >= star ? (
              <FaStar className="star filled" />
            ) : (
              <FaRegStar className="star empty" />
            )}
          </button>
        ))}
      </div>

      {/* Rating Info */}
      {variant !== 'compact' && (
        <div className="rating-info" style={{ fontSize: config.fontSize }}>
          {averageRating > 0 ? (
            <span className="avg-rating" title={`${totalRatings} rating${totalRatings !== 1 ? 's' : ''}`}>
              {averageRating.toFixed(1)} ({totalRatings})
            </span>
          ) : (
            <span className="no-rating">No ratings</span>
          )}
          {userRating > 0 && (
            <span className="user-rating-text">
              Your: {userRating}★
            </span>
          )}
        </div>
      )}
    </div>
  );
}
