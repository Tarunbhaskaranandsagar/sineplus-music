import React, { useState } from 'react';
import { Flame, Sparkles } from 'lucide-react';
import { SpotifyTrackRow } from './SpotifyTrackRow';

export const MovieSoundtracks = ({
  tracks,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onDownloadTrack,
  offlineSongIds,
  downloadingIds,
  listenStatsMap
}) => {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Music', 'Movie OSTs', 'Most Played'];

  // Filter & deduplicate songs according to selected pill
  let displayedSongs = tracks;
  if (activeFilter === 'Music') {
    displayedSongs = tracks.filter(t => t.category === 'Music' || !t.category?.includes('OST'));
  } else if (activeFilter === 'Movie OSTs') {
    displayedSongs = tracks.filter(t => t.category?.includes('OST') || t.category === 'Movie OSTs' || t.movieTitle);
  } else if (activeFilter === 'Most Played') {
    // Deduplicate songs by canonical title & artist key, sorted by play count
    const map = new Map();
    tracks.forEach(t => {
      const cleanTitle = (t.title || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      const cleanArtist = (t.artist || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      const key = cleanTitle ? `${cleanTitle}_${cleanArtist}` : String(t.id);
      if (!map.has(key)) {
        map.set(key, t);
      }
    });

    displayedSongs = Array.from(map.values()).sort((a, b) => {
      const keyA = (a.title || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      const keyB = (b.title || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      const artistA = (a.artist || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      const artistB = (b.artist || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');

      const statA = listenStatsMap[String(a.id)]?.playCount || listenStatsMap[`stat_${keyA}_${artistA}`]?.playCount || 0;
      const statB = listenStatsMap[String(b.id)]?.playCount || listenStatsMap[`stat_${keyB}_${artistB}`]?.playCount || 0;
      return statB - statA;
    });
  }

  return (
    <div style={{ padding: '16px 16px 32px 16px' }}>
      {/* Category Pills (ALL, MUSIC, MOVIE OSTs, MOST PLAYED) */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <Sparkles style={{ width: 12, height: 12, color: '#1db954' }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: '#b3b3b3', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Categories
          </span>
        </div>
        <div className="chips-scroll-container">
          {filters.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`search-chip-btn ${isActive ? 'active' : ''}`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Most Played & Popular Songs Section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Flame style={{ width: 18, height: 18, color: '#1db954', fill: '#1db954' }} />
            {activeFilter === 'Most Played' ? 'Most Played Songs' : 'Popular Tracks'}
          </h2>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#1db954', backgroundColor: 'rgba(29,185,84,0.1)', padding: '2px 8px', borderRadius: 10 }}>
            {displayedSongs.length} {displayedSongs.length === 1 ? 'song' : 'songs'}
          </span>
        </div>

        {/* Compact Spotify Track Rows (Tiny image on left, title on right) */}
        <div>
          {displayedSongs.map((track, idx) => {
            const isDownloaded = offlineSongIds.includes(String(track.id));
            const isDownloading = downloadingIds.includes(String(track.id));
            const cleanTitle = (track.title || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
            const cleanArtist = (track.artist || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
            const stat = listenStatsMap[String(track.id)] || listenStatsMap[`stat_${cleanTitle}_${cleanArtist}`];

            return (
              <SpotifyTrackRow
                key={track.id}
                rank={activeFilter === 'Most Played' ? idx + 1 : undefined}
                playCount={stat?.playCount || undefined}
                track={track}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayTrack={onPlayTrack}
                onDownloadTrack={onDownloadTrack}
                isDownloaded={isDownloaded}
                isDownloading={isDownloading}
                playlistContext={displayedSongs}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
