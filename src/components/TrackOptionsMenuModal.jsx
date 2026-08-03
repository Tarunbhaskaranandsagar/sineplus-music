import React from 'react';
import { Play, Download, CheckCircle2, Info, X, Music, Radio, Disc3 } from 'lucide-react';

export const TrackOptionsMenuModal = ({
  isOpen,
  onClose,
  track,
  onPlayTrack,
  onDownloadTrack,
  isDownloaded,
  isDownloading,
  playlistContext = []
}) => {
  if (!isOpen || !track) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(8px)',
        padding: '0 0 16px 0'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 480,
          backgroundColor: '#181818',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          border: '1px solid #333333',
          padding: 20,
          boxShadow: '0 -10px 40px rgba(0,0,0,0.9)',
          color: '#ffffff'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Track Header Card */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #282828' }}>
          <img
            src={track.artwork}
            alt={track.title}
            style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover', flexShrink: 0, boxShadow: '0 4px 12px rgba(0,0,0,0.6)' }}
          />
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {track.title}
            </h3>
            <p style={{ fontSize: 12, color: '#b3b3b3', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {track.artist} • {track.movieTitle}
            </p>
            <span style={{ fontSize: 9, fontWeight: 900, color: '#1DB954', backgroundColor: 'rgba(29,185,84,0.15)', padding: '2px 6px', borderRadius: 4, display: 'inline-block', marginTop: 4 }}>
              320kbps High Fidelity Stream
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: 6, borderRadius: '50%', backgroundColor: '#242424', border: 'none', color: '#b3b3b3', cursor: 'pointer' }}
          >
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        {/* Action Menu Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {/* Play Now */}
          <button
            type="button"
            onClick={() => {
              onPlayTrack(track, playlistContext);
              onClose();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 14px',
              borderRadius: 10,
              backgroundColor: '#242424',
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            <Play style={{ width: 18, height: 18, color: '#1DB954', fill: '#1DB954' }} />
            <span>Play Track Now</span>
          </button>

          {/* Download / Saved status */}
          <button
            type="button"
            onClick={() => {
              if (!isDownloaded && !isDownloading) {
                onDownloadTrack(track);
              }
              onClose();
            }}
            disabled={isDownloaded || isDownloading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 14px',
              borderRadius: 10,
              backgroundColor: '#242424',
              color: isDownloaded ? '#1DB954' : '#ffffff',
              fontSize: 13,
              fontWeight: 700,
              border: 'none',
              cursor: isDownloaded ? 'default' : 'pointer',
              textAlign: 'left'
            }}
          >
            {isDownloaded ? (
              <>
                <CheckCircle2 style={{ width: 18, height: 18, color: '#1DB954', fill: '#1DB954' }} />
                <span>Saved to Your Offline Library</span>
              </>
            ) : isDownloading ? (
              <>
                <div style={{ width: 18, height: 18, border: '2px solid #1DB954', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <span>Saving Song to Device Storage...</span>
              </>
            ) : (
              <>
                <Download style={{ width: 18, height: 18, color: '#b3b3b3' }} />
                <span>Download for Offline Listening</span>
              </>
            )}
          </button>

          {/* Metadata Specs Info */}
          <div style={{ padding: 12, borderRadius: 10, backgroundColor: '#1f1f1f', border: '1px solid #282828', marginTop: 4, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, color: '#b3b3b3' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontWeight: 700 }}>
                <Disc3 style={{ width: 14, height: 14, color: '#1DB954' }} /> Audio Format:
              </span>
              <span style={{ fontFamily: 'monospace', color: '#1DB954', fontWeight: 800 }}>MP4 / 320kbps AAC</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontWeight: 700 }}>
                <Radio style={{ width: 14, height: 14, color: '#1DB954' }} /> Source Engine:
              </span>
              <span>{track.serverSource || '⚡ High Fidelity CDN'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#fff', fontWeight: 700 }}>
                <Music style={{ width: 14, height: 14, color: '#1DB954' }} /> Duration:
              </span>
              <span>{track.duration ? `${Math.floor(track.duration / 60)}:${String(track.duration % 60).padStart(2, '0')}` : 'Full Length'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
