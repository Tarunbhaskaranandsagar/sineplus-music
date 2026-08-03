import React from 'react';
import { Flame, ArrowDownCircle, Trophy, Play, ListMusic } from 'lucide-react';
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
  const handlePlayWholePlaylist = () => {
    if (topSongs.length > 0) {
      onPlayTrack(topSongs[0], topSongs);
    }
  };

  return (
    <div style={{ padding: '16px 16px 32px 16px' }}>
      {/* Playlist Hero Banner */}
      <div style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: 16,
        borderRadius: 16,
        background: 'linear-gradient(180deg, rgba(29,185,84,0.25) 0%, rgba(24,24,24,1) 100%)',
        border: '1px solid rgba(29,185,84,0.2)',
        marginBottom: 16,
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
      }}>
        <div style={{
          width: 72,
          height: 72,
          borderRadius: 12,
          background: 'linear-gradient(135deg, #1DB954 0%, #065f46 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 8px 24px rgba(29,185,84,0.4)'
        }}>
          <Flame style={{ width: 36, height: 36, color: '#000000', fill: '#000000' }} />
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px', color: '#1DB954', display: 'flex', alignItems: 'center', gap: 4 }}>
            <ListMusic style={{ width: 12, height: 12 }} /> Ordered Playlist • {topSongs.length} Tracks
          </span>
          <h1 style={{ fontSize: 18, fontWeight: 900, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
            Top Hits Playlist
          </h1>
          <p style={{ fontSize: 11, color: '#b3b3b3', marginTop: 2 }}>
            Plays sequentially from track #1 to end.
          </p>
        </div>

        {/* Play Playlist Floating Button */}
        {topSongs.length > 0 && (
          <button
            type="button"
            onClick={handlePlayWholePlaylist}
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              backgroundColor: '#1DB954',
              color: '#000000',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 6px 18px rgba(29,185,84,0.5)',
              flexShrink: 0
            }}
            title="Start Top Hits Playlist"
          >
            <Play style={{ width: 22, height: 22, fill: '#000000', marginLeft: 2 }} />
          </button>
        )}
      </div>

      {/* Playlist Actions Bar */}
      {topSongs.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, marginBottom: 14, borderBottom: '1px solid #282828' }}>
          <button
            type="button"
            onClick={handlePlayWholePlaylist}
            style={{
              padding: '7px 16px',
              borderRadius: 20,
              backgroundColor: '#1DB954',
              color: '#000000',
              fontSize: 12,
              fontWeight: 900,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(29,185,84,0.3)'
            }}
          >
            <Play style={{ width: 14, height: 14, fill: '#000000' }} />
            <span>Start Playlist In Order</span>
          </button>

          <button
            type="button"
            onClick={() => onBatchDownloadTop(topSongs)}
            style={{
              padding: '6px 12px',
              borderRadius: 20,
              backgroundColor: '#242424',
              color: '#ffffff',
              fontSize: 11,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #333333',
              cursor: 'pointer'
            }}
          >
            <ArrowDownCircle style={{ width: 14, height: 14, color: '#1DB954' }} />
            <span>Download All</span>
          </button>
        </div>
      )}

      {/* Track List */}
      {topSongs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 16px', backgroundColor: '#181818', borderRadius: 12, border: '1px solid #282828' }}>
          <Trophy style={{ width: 32, height: 32, color: '#1DB954', margin: '0 auto 8px auto' }} />
          <p style={{ fontSize: 12, color: '#b3b3b3' }}>Start playing songs! Your top played tracks will appear here in a sequential playlist.</p>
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
