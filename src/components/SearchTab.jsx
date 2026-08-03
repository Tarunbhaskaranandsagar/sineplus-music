import React, { useState } from 'react';
import { Search, Sparkles, Music2, X } from 'lucide-react';
import { fetchMovieTracksFromApi } from '../services/musicApi';
import { SpotifyTrackRow } from './SpotifyTrackRow';

export const SearchTab = ({
  tracks,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onDownloadTrack,
  offlineSongIds,
  downloadingIds
}) => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState(tracks);
  const [isSearching, setIsSearching] = useState(false);
  const [activeQuery, setActiveQuery] = useState('');

  const quickGenres = ['Inaam', 'Arijit Singh', 'Khat', 'Interstellar', 'Guru Randhawa', 'Animal', 'OST', 'Romantic'];

  const executeSearch = async (searchTerm) => {
    if (!searchTerm || !searchTerm.trim()) return;
    setIsSearching(true);
    setActiveQuery(searchTerm.trim());
    try {
      const results = await fetchMovieTracksFromApi(searchTerm.trim());
      setSearchResults(results || []);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    executeSearch(query);
  };

  const handleChipClick = (term) => {
    setQuery(term);
    executeSearch(term);
  };

  const handleClearQuery = () => {
    setQuery('');
  };

  return (
    <div style={{ padding: '16px 16px 32px 16px' }}>
      {/* Search Input Bar */}
      <form onSubmit={handleFormSubmit} className="search-form">
        <Search className="search-icon-inside" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search songs, artists, movies (e.g. Inaam, Khat)..."
          className="search-input"
        />
        {query && (
          <button
            type="button"
            onClick={handleClearQuery}
            style={{
              position: 'absolute',
              right: 84,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'transparent',
              border: 'none',
              color: '#a7a7a7',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 4
            }}
          >
            <X style={{ width: 14, height: 14 }} />
          </button>
        )}
        <button type="submit" className="search-submit-btn" disabled={isSearching}>
          {isSearching ? '...' : 'Search'}
        </button>
      </form>

      {/* Quick Search Tags / Trending Chips */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <Sparkles style={{ width: 12, height: 12, color: '#1db954' }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: '#b3b3b3', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Trending Keywords
          </span>
        </div>
        <div className="chips-scroll-container">
          {quickGenres.map((g) => {
            const isActive = activeQuery.toLowerCase() === g.toLowerCase();
            return (
              <button
                key={g}
                type="button"
                onClick={() => handleChipClick(g)}
                className={`search-chip-btn ${isActive ? 'active' : ''}`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Results Display */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ fontSize: 15, fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Music2 style={{ width: 16, height: 16, color: '#1db954' }} />
            {activeQuery ? `Results for "${activeQuery}"` : 'Popular Track Recommendations'}
          </h2>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#1db954', backgroundColor: 'rgba(29,185,84,0.1)', padding: '2px 8px', borderRadius: 10 }}>
            {searchResults.length} {searchResults.length === 1 ? 'song' : 'songs'}
          </span>
        </div>

        {isSearching ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#1db954', fontSize: 13, fontWeight: 700 }}>
            <div style={{ display: 'inline-block', width: 24, height: 24, border: '3px solid #1db954', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', marginBottom: 8 }} />
            <div>Fetching full 320kbps songs...</div>
          </div>
        ) : searchResults.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', backgroundColor: '#181818', borderRadius: 12, color: '#b3b3b3', fontSize: 13, border: '1px solid #282828' }}>
            No songs found for "{activeQuery}". Try another artist or song title.
          </div>
        ) : (
          <div>
            {searchResults.map((track) => {
              const isDownloaded = offlineSongIds.includes(String(track.id));
              const isDownloading = downloadingIds.includes(String(track.id));

              return (
                <SpotifyTrackRow
                  key={track.id}
                  track={track}
                  currentTrack={currentTrack}
                  isPlaying={isPlaying}
                  onPlayTrack={onPlayTrack}
                  onDownloadTrack={onDownloadTrack}
                  isDownloaded={isDownloaded}
                  isDownloading={isDownloading}
                  playlistContext={searchResults}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
