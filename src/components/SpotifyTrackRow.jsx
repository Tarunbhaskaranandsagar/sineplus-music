import React, { useState } from 'react';
import { Play, Pause, ArrowDownCircle, CheckCircle2, MoreVertical, Flame } from 'lucide-react';
import { TrackOptionsMenuModal } from './TrackOptionsMenuModal';

export const SpotifyTrackRow = ({
  track,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onDownloadTrack,
  isDownloaded,
  isDownloading,
  playlistContext = [],
  rank,
  playCount
}) => {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const isCurrent = currentTrack?.id === track.id;

  const handleMoreClick = (e) => {
    e.stopPropagation();
    setIsOptionsOpen(true);
  };

  return (
    <>
      <div
        className={`track-row ${isCurrent ? 'active' : ''}`}
        onClick={() => onPlayTrack(track, playlistContext)}
      >
        {/* Left: Optional Rank + Small Thumbnail (44x44px) + Song Details */}
        <div className="track-left-info">
          {rank !== undefined && rank !== null && (
            <div style={{
              fontSize: 13,
              fontWeight: 900,
              color: rank === 1 ? '#1DB954' : rank <= 3 ? '#eab308' : '#727272',
              width: 20,
              textAlign: 'center',
              flexShrink: 0
            }}>
              {rank}
            </div>
          )}

          {/* Tiny Image Thumbnail */}
          <div className="track-thumb-box">
            <img
              src={track.artwork}
              alt={track.title}
              className="track-thumb-img"
            />
            <div className="track-overlay-play">
              {isCurrent && isPlaying ? (
                <Pause style={{ width: 18, height: 18, color: '#1DB954', fill: '#1DB954' }} />
              ) : (
                <Play style={{ width: 18, height: 18, color: '#FFFFFF', fill: '#FFFFFF', marginLeft: 2 }} />
              )}
            </div>
          </div>

          {/* Title and Artist */}
          <div className="track-meta">
            <div className="track-title-row">
              <h4 className={`track-title ${isCurrent ? 'playing' : ''}`}>
                {track.title}
              </h4>
              <span className="full-badge">FULL</span>
            </div>
            <p className="track-subtitle">
              {track.artist} • <span style={{ color: '#727272' }}>{track.movieTitle}</span>
            </p>
          </div>
        </div>

        {/* Right Controls: Play Count Badge + Save for Offline + Functional 3-Dots */}
        <div className="track-actions" onClick={(e) => e.stopPropagation()}>
          {playCount !== undefined && playCount !== null && playCount > 0 && (
            <span style={{
              fontSize: 10,
              fontWeight: 800,
              color: '#1DB954',
              backgroundColor: 'rgba(29,185,84,0.12)',
              padding: '2px 7px',
              borderRadius: 10,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              whiteSpace: 'nowrap'
            }}>
              <Flame style={{ width: 10, height: 10, fill: '#1DB954' }} />
              {playCount} {playCount === 1 ? 'play' : 'plays'}
            </span>
          )}

          <button
            type="button"
            onClick={() => onDownloadTrack(track)}
            disabled={isDownloaded || isDownloading}
            className={`icon-action-btn ${isDownloaded ? 'saved' : ''}`}
            title={isDownloaded ? 'Saved to Offline Library' : 'Save for Offline Listening'}
          >
            {isDownloaded ? (
              <CheckCircle2 style={{ width: 20, height: 20, color: '#1DB954', fill: '#1DB954' }} />
            ) : isDownloading ? (
              <div style={{ width: 16, height: 16, border: '2px solid #1DB954', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            ) : (
              <ArrowDownCircle style={{ width: 20, height: 20 }} />
            )}
          </button>

          <button
            type="button"
            onClick={handleMoreClick}
            className="icon-action-btn"
            title="Track Options"
          >
            <MoreVertical style={{ width: 18, height: 18 }} />
          </button>
        </div>
      </div>

      {/* Functional 3-Dots Action Sheet */}
      <TrackOptionsMenuModal
        isOpen={isOptionsOpen}
        onClose={() => setIsOptionsOpen(false)}
        track={track}
        onPlayTrack={onPlayTrack}
        onDownloadTrack={onDownloadTrack}
        isDownloaded={isDownloaded}
        isDownloading={isDownloading}
        playlistContext={playlistContext}
      />
    </>
  );
};
