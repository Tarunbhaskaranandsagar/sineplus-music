import React from 'react';
import { Flame, ArrowDownCircle, Trophy } from 'lucide-react';
import { SpotifyTrackRow } from './SpotifyTrackRow';

export const HighlyHeard = ({
  topSongs,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onDownloadTrack,
  onBatchDownloadTop,
  offlineSongIds,
  downloadingIds
}) => {
  return (
    <div style={{ padding: '16px 16px 32px 16px' }}>
      {/* Playlist Hero Banner */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14, borderRadius: 12, background: 'linear-gradient(180deg, rgba(29,185,84,0.2) 0%, rgba(24,24,24,1) 100%)', marginBottom: 16 }}>
        <div style={{ width: 64, height: 64, borderRadius: 8, background: 'linear-gradient(135deg, #1DB954 0%, #065f46 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 8px 20px rgba(0,0,0,0.6)' }}>
          <Flame style={{ width: 32, height: 32, color: '#000', fill: '#000' }} />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px', color: '#1DB954' }}>
            Top Hits • Ranked by Play Count
          </span>
          <h1 style={{ fontSize: 18, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            On Repeat • Most Played
          </h1>
          <p style={{ fontSize: 11, color: '#b3b3b3', marginTop: 2 }}>
            Your unique top-played songs automatically ranked.
          </p>
        </div>
      </div>

      {/* Batch Save Action Button */}
      {topSongs.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid #282828' }}>
          <span style={{ fontSize: 12, color: '#b3b3b3', fontWeight: 600 }}>
            {topSongs.length} {topSongs.length === 1 ? 'Unique Top Song' : 'Unique Top Songs'}
          </span>
          <button
            type="button"
            onClick={() => onBatchDownloadTop(topSongs)}
            style={{
              padding: '6px 14px',
              borderRadius: 20,
              backgroundColor: '#1DB954',
              color: '#000',
              fontSize: 12,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(29,185,84,0.3)'
            }}
          >
            <ArrowDownCircle style={{ width: 14, height: 14 }} />
            <span>Download All Top Songs</span>
          </button>
        </div>
      )}

      {/* Track List */}
      {topSongs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 16px', backgroundColor: '#181818', borderRadius: 12, border: '1px solid #282828' }}>
          <Trophy style={{ width: 32, height: 32, color: '#1DB954', margin: '0 auto 8px auto' }} />
          <p style={{ fontSize: 12, color: '#b3b3b3' }}>Start playing songs! Your top played tracks will appear here without duplicates.</p>
        </div>
      ) : (
        <div>
          {topSongs.map((song, index) => {
            const isDownloaded = offlineSongIds.includes(String(song.id));
            const isDownloading = downloadingIds.includes(String(song.id));

            return (
              <SpotifyTrackRow
                key={song.id}
                rank={index + 1}
                playCount={song.playCount || 1}
                track={song}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayTrack={onPlayTrack}
                onDownloadTrack={onDownloadTrack}
                isDownloaded={isDownloaded}
                isDownloading={isDownloading}
                playlistContext={topSongs}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
