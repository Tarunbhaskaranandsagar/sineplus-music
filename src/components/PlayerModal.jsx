import React, { useState } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
  Heart,
  Check,
  RotateCcw,
  RotateCw,
  MoreHorizontal,
  Clock
} from 'lucide-react';

export const PlayerModal = ({
  isOpen,
  onClose,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  playbackRate,
  repeatMode,
  isShuffle,
  queue,
  onTogglePlay,
  onSeek,
  onNext,
  onPrev,
  onSkipForward,
  onSkipBackward,
  onSetVolume,
  onToggleMute,
  onSetSpeed,
  onToggleRepeat,
  onToggleShuffle,
  onDownloadTrack,
  offlineSongIds,
  downloadingIds
}) => {
  const [showQueue, setShowQueue] = useState(false);

  if (!isOpen || !currentTrack) return null;

  const isDownloaded = offlineSongIds.includes(String(currentTrack.id));

  const formatTime = (secs) => {
    if (!secs || isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const remainingTimeSec = Math.max(0, (duration || 0) - (currentTime || 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 max-w-[480px] mx-auto bg-gradient-to-b from-[#333333] via-[#121212] to-[#121212] animate-in fade-in duration-200">
      <div className="relative z-10 w-full h-full flex flex-col justify-between p-6">
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <button onClick={onClose} className="p-2 text-white hover:text-[#b3b3b3]">
            <ChevronDown className="w-6 h-6" />
          </button>

          <div className="text-center">
            <span className="text-[10px] font-extrabold tracking-widest text-[#1DB954] uppercase flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" /> MUSIC TIMING & SCRUBBER
            </span>
            <h3 className="text-xs font-bold text-white truncate max-w-[220px]">
              {currentTrack.movieTitle || 'CinePulse Music'}
            </h3>
          </div>

          <button onClick={() => setShowQueue(!showQueue)} className="p-2 text-white hover:text-[#1DB954]">
            <MoreHorizontal className="w-6 h-6" />
          </button>
        </div>

        {/* Center Artwork or Queue */}
        {showQueue ? (
          <div className="flex-1 my-6 overflow-y-auto space-y-2 pr-1 no-scrollbar bg-[#181818] p-4 rounded-xl border border-[#282828]">
            <h4 className="text-xs font-extrabold text-[#1DB954] uppercase tracking-wider mb-3">
              Up Next Queue ({queue.length})
            </h4>
            {queue.map((track, idx) => (
              <div
                key={track.id + idx}
                className={`flex items-center gap-3 p-2 rounded-md text-xs ${
                  track.id === currentTrack.id ? 'bg-[#282828] text-[#1DB954] font-bold' : 'text-[#b3b3b3] hover:bg-[#282828]'
                }`}
              >
                <img src={track.artwork} alt="" className="w-10 h-10 rounded-[4px] object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{track.title}</p>
                  <p className="text-[11px] text-[#b3b3b3] truncate">{track.artist}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="my-auto py-4 flex flex-col items-center">
            <div className="w-64 h-64 sm:w-72 sm:h-72 rounded-lg overflow-hidden shadow-2xl shadow-black bg-black relative group">
              <img src={currentTrack.artwork} alt={currentTrack.title} className="w-full h-full object-cover" />
              {/* Progress Played Badge Overlay */}
              <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-extrabold text-[#1DB954] border border-[#1DB954]/30 shadow-md">
                {Math.round(progressPercent)}% Played
              </div>
            </div>

            <div className="mt-6 w-full flex items-center justify-between">
              <div className="min-w-0 flex-1 pr-4">
                <h2 className="text-xl font-bold text-white truncate">{currentTrack.title}</h2>
                <p className="text-sm font-medium text-[#b3b3b3] truncate mt-1">{currentTrack.artist}</p>
              </div>
              <button
                onClick={() => onDownloadTrack(currentTrack)}
                className="p-2 text-[#b3b3b3] hover:text-[#1DB954]"
              >
                {isDownloaded ? (
                  <Check className="w-6 h-6 text-[#1DB954]" />
                ) : (
                  <Heart className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Music Playback Timing Slider & Progress Controls */}
        <div className="space-y-4">
          {/* Detailed Music Timing Bar */}
          <div className="space-y-1.5 bg-[#181818] p-3 rounded-xl border border-[#282828]">
            <div className="flex items-center justify-between text-xs font-semibold text-white">
              <span className="text-[#1DB954] flex items-center gap-1">
                ⏱️ Elapsed: {formatTime(currentTime)}
              </span>
              <span className="text-xs text-[#b3b3b3] font-mono">
                {Math.round(progressPercent)}% Played
              </span>
              <span className="text-gray-300">
                Total: {formatTime(duration)}
              </span>
            </div>

            {/* Main Interactive Timing Slider */}
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime || 0}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="w-full h-2 bg-[#535353] rounded-lg appearance-none cursor-pointer accent-[#1DB954] hover:accent-[#1ed760] transition-all"
              title="Drag slider to seek any time position in song"
            />

            <div className="flex justify-between text-[11px] font-mono text-[#b3b3b3] pt-0.5">
              <span>{formatTime(currentTime)}</span>
              <span className="text-gray-400">-{formatTime(remainingTimeSec)} remaining</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Main Controls */}
          <div className="flex items-center justify-between px-2">
            <button onClick={onToggleShuffle} className={`p-2 ${isShuffle ? 'text-[#1DB954]' : 'text-[#b3b3b3]'}`}>
              <Shuffle className="w-5 h-5" />
            </button>

            <button onClick={onSkipBackward} className="p-2 text-[#b3b3b3] hover:text-white" title="-10 Seconds">
              <RotateCcw className="w-5 h-5" />
            </button>

            <button onClick={onPrev} className="p-2 text-white hover:text-[#b3b3b3]">
              <SkipBack className="w-7 h-7 fill-white" />
            </button>

            <button
              onClick={onTogglePlay}
              className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-black shadow-xl active:scale-95 transition-transform"
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-black" />
              ) : (
                <Play className="w-7 h-7 fill-black ml-1" />
              )}
            </button>

            <button onClick={onNext} className="p-2 text-white hover:text-[#b3b3b3]">
              <SkipForward className="w-7 h-7 fill-white" />
            </button>

            <button onClick={onSkipForward} className="p-2 text-[#b3b3b3] hover:text-white" title="+10 Seconds">
              <RotateCw className="w-5 h-5" />
            </button>

            <button onClick={onToggleRepeat} className={`p-2 relative ${repeatMode !== 'off' ? 'text-[#1DB954]' : 'text-[#b3b3b3]'}`}>
              <Repeat className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
