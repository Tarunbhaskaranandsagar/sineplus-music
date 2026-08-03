import React from 'react';
import { HardDriveDownload, WifiOff, Library } from 'lucide-react';
import { SpotifyTrackRow } from './SpotifyTrackRow';

export const OfflineLibrary = ({
  offlineSongs,
  storageInfo,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onRemoveOfflineSong,
  isOfflineSimulated,
  onToggleOfflineMode
}) => {
  return (
    <div style={{ padding: '16px 16px 32px 16px' }}>
      {/* Spotify Library Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Library style={{ width: 22, height: 22, color: '#1DB954' }} />
          <h1 style={{ fontSize: 20, fontWeight: 900, color: '#ffffff' }}>Your Library</h1>
        </div>

        <button
          type="button"
          onClick={onToggleOfflineMode}
          style={{
            padding: '6px 12px',
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            border: 'none',
            cursor: 'pointer',
            backgroundColor: isOfflineSimulated ? '#f59e0b' : '#282828',
            color: isOfflineSimulated ? '#000000' : '#ffffff'
          }}
        >
          <WifiOff style={{ width: 14, height: 14 }} />
          <span>{isOfflineSimulated ? 'Offline Mode Active' : 'Test Offline'}</span>
        </button>
      </div>

      {/* Storage Meter Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#b3b3b3', paddingBottom: 10, marginBottom: 14, borderBottom: '1px solid #282828' }}>
        <span>Downloaded Songs • {storageInfo.count} Tracks</span>
        <span style={{ fontFamily: 'monospace', color: '#1DB954', fontWeight: 700 }}>{storageInfo.totalMB} MB Saved</span>
      </div>

      {/* Downloaded Songs List */}
      {offlineSongs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 16px', backgroundColor: '#181818', borderRadius: 12, border: '1px solid #282828' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: '#282828', color: '#1DB954', margin: '0 auto 12px auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HardDriveDownload style={{ width: 24, height: 24 }} />
          </div>
          <h3 style={{ fontSize: 14, fontWeight: 800, color: '#ffffff', marginBottom: 4 }}>Your Library is empty</h3>
          <p style={{ fontSize: 12, color: '#b3b3b3', maxWidth: 260, margin: '0 auto' }}>
            Tap the download icon on any song to save it for offline listening.
          </p>
        </div>
      ) : (
        <div>
          {offlineSongs.map((song) => (
            <SpotifyTrackRow
              key={song.id}
              track={song}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onPlayTrack={onPlayTrack}
              onDownloadTrack={() => onRemoveOfflineSong(song.id)}
              isDownloaded={true}
              isDownloading={false}
              playlistContext={offlineSongs}
            />
          ))}
        </div>
      )}
    </div>
  );
};
