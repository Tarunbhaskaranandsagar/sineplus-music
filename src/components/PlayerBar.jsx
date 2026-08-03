import React from 'react';
import { Play, Pause, Heart, Check, RotateCcw, RotateCw } from 'lucide-react';

export const PlayerBar = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  onTogglePlay,
  onOpenModal,
  onSeek,
  onSkipForward,
  onSkipBackward,
  onDownloadTrack,
  isDownloaded
}) => {
  if (!currentTrack) return null;

  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div className="fixed-bottom-player">
      <div className="player-card-inner">
        {/* Main Player Row */}
        <div className="player-main-row">
          {/* Small Artwork Image + Song Name on Right -> Tap to Open Modal */}
          <div
            onClick={onOpenModal}
            style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1, cursor: 'pointer' }}
          >
            <img
              src={currentTrack.artwork}
              alt={currentTrack.title}
              className="player-thumb-tiny"
            />
            <div className="player-track-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <h4 className="player-track-title">{currentTrack.title}</h4>
                <span className="full-badge">{Math.round(progressPercent)}%</span>
              </div>
              <p className="player-track-artist">
                {currentTrack.artist} • {currentTrack.movieTitle}
              </p>
            </div>
          </div>

          {/* Controls: -10s | Play/Pause | +10s | Save */}
          <div className="player-btn-group">
            <button
              onClick={onSkipBackward}
              className="icon-action-btn"
              title="Rewind 10s"
            >
              <RotateCcw style={{ width: 16, height: 16 }} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
              }}
              className="play-circle-btn"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause style={{ width: 16, height: 16, fill: '#000' }} />
              ) : (
                <Play style={{ width: 16, height: 16, fill: '#000', marginLeft: 2 }} />
              )}
            </button>

            <button
              onClick={onSkipForward}
              className="icon-action-btn"
              title="Fast Forward 10s"
            >
              <RotateCw style={{ width: 16, height: 16 }} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDownloadTrack(currentTrack);
              }}
              className={`icon-action-btn ${isDownloaded ? 'saved' : ''}`}
              title={isDownloaded ? 'Saved Offline' : 'Save Song'}
            >
              {isDownloaded ? (
                <Check style={{ width: 18, height: 18, color: '#1DB954' }} />
              ) : (
                <Heart style={{ width: 18, height: 18 }} />
              )}
            </button>
          </div>
        </div>

        {/* Music Playback Timing Slider & How Much Music is Played */}
        <div className="seek-bar-row">
          <span className="seek-time-label green">{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime || 0}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="seek-input"
            title="Drag slider to seek any time position in song"
          />
          <span className="seek-time-label">{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
};
