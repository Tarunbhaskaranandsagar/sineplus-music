import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { MovieSoundtracks } from './components/MovieSoundtracks';
import { SearchTab } from './components/SearchTab';
import { HighlyHeard } from './components/HighlyHeard';
import { OfflineLibrary } from './components/OfflineLibrary';
import { PlayerBar } from './components/PlayerBar';
import { PlayerModal } from './components/PlayerModal';
import { InstallModal } from './components/InstallModal';

import { audioEngine } from './services/audioEngine';
import {
  fetchMovieTracksFromApi,
  FULL_LENGTH_SONGS
} from './services/musicApi';
import {
  saveOfflineSong,
  getAllOfflineSongs,
  removeOfflineSong,
  getTopHeardSongs,
  getStorageUsage,
  initDB
} from './services/db';

export function App() {
  const [activeTab, setActiveTab] = useState('soundtracks');
  const [audioState, setAudioState] = useState(audioEngine.getState());
  const [tracks, setTracks] = useState(FULL_LENGTH_SONGS);

  // Offline & Stats Data
  const [offlineSongs, setOfflineSongs] = useState([]);
  const [topSongs, setTopSongs] = useState([]);
  const [storageInfo, setStorageInfo] = useState({ count: 0, totalBytes: 0, totalMB: '0.0' });
  const [downloadingIds, setDownloadingIds] = useState([]);
  const [listenStatsMap, setListenStatsMap] = useState({});

  // Modals & PWA Install
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    const unsubscribe = audioEngine.subscribe((newState) => {
      setAudioState({ ...newState });
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      setIsStandalone(true);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(err => console.log('SW registration error:', err));
    }

    initDB().then(() => {
      refreshData();
    });

    fetchMovieTracksFromApi('soundtrack').then(fetchedTracks => {
      if (fetchedTracks && fetchedTracks.length > 0) {
        setTracks(fetchedTracks);
      }
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const refreshData = async () => {
    try {
      const offline = await getAllOfflineSongs();
      setOfflineSongs(offline);

      const top = await getTopHeardSongs(20);
      setTopSongs(top);

      const statsMap = {};
      top.forEach(item => {
        statsMap[item.id] = item;
      });
      setListenStatsMap(statsMap);

      const usage = await getStorageUsage();
      setStorageInfo(usage);
    } catch (err) {
      console.error('Error refreshing storage data:', err);
    }
  };

  useEffect(() => {
    refreshData();
  }, [activeTab]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Search submit handler: Fetches & displays search results list WITHOUT auto-playing
  const handleTopSearchSubmit = async (queryTerm) => {
    showToast(`Searching songs for "${queryTerm}"...`);
    setActiveTab('search');
    try {
      const results = await fetchMovieTracksFromApi(queryTerm);
      if (results && results.length > 0) {
        setTracks(results);
        showToast(`Found ${results.length} songs for "${queryTerm}". Tap play on any song to listen!`);
      } else {
        showToast(`No songs found for "${queryTerm}".`);
      }
    } catch (err) {
      console.error(err);
      showToast('Error querying music server.');
    }
  };

  const handlePlayTrack = (track, trackList = []) => {
    audioEngine.playTrack(track, trackList.length > 0 ? trackList : tracks);
    showToast(`Playing "${track.title}" (Full Song)`);
    refreshData();
  };

  const handleTogglePlay = () => {
    audioEngine.togglePlay();
  };

  const handleSeek = (timeSec) => {
    audioEngine.seek(timeSec);
  };

  const handleNext = () => {
    audioEngine.nextTrack();
  };

  const handlePrev = () => {
    audioEngine.prevTrack();
  };

  const handleSkipForward = () => {
    audioEngine.skipForward10();
  };

  const handleSkipBackward = () => {
    audioEngine.skipBackward10();
  };

  const handleDownloadTrack = async (track) => {
    const trackIdStr = String(track.id);
    if (downloadingIds.includes(trackIdStr)) return;

    setDownloadingIds(prev => [...prev, trackIdStr]);
    showToast(`Saving "${track.title}" to Your Library...`);

    try {
      const res = await fetch(track.audioUrl);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();

      await saveOfflineSong(track, blob);

      confetti({
        particleCount: 35,
        spread: 50,
        origin: { y: 0.8 }
      });

      showToast(`Added "${track.title}" to Your Library (Offline)`);
      await refreshData();
    } catch (err) {
      console.error('Error downloading song:', err);
      showToast(`Failed to save song. Try again.`);
    } finally {
      setDownloadingIds(prev => prev.filter(id => id !== trackIdStr));
    }
  };

  const handleBatchDownloadTop = async (topSongList) => {
    showToast(`Saving ${topSongList.length} top songs to Your Library...`);
    for (const song of topSongList) {
      const isAlready = offlineSongs.some(s => String(s.id) === String(song.id));
      if (!isAlready) {
        await handleDownloadTrack(song);
      }
    }
    showToast(`All top songs saved for offline listening!`);
  };

  const handleRemoveOfflineSong = async (songId) => {
    await removeOfflineSong(songId);
    showToast(`Removed song from Your Library.`);
    await refreshData();
  };

  const handleToggleOfflineSimulatedMode = () => {
    const nextState = !audioState.isOfflineMode;
    audioEngine.toggleOfflineSimulatedMode(nextState);
    showToast(nextState ? 'Offline Mode Enabled' : 'Online Mode Enabled');
  };

  const handleTriggerInstall = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          showToast('CinePulse installed on your device!');
        }
        setDeferredPrompt(null);
        setIsInstallModalOpen(false);
      });
    }
  };

  const offlineSongIds = offlineSongs.map(s => String(s.id));
  const isCurrentDownloaded = audioState.currentTrack ? offlineSongIds.includes(String(audioState.currentTrack.id)) : false;

  return (
    <div className="app-container">
      {/* Toast Banner */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: 16,
          left: 0,
          right: 0,
          zIndex: 999999,
          maxWidth: 360,
          margin: '0 auto',
          padding: '0 16px'
        }}>
          <div style={{
            padding: '10px 16px',
            backgroundColor: '#1DB954',
            color: '#000000',
            fontWeight: 900,
            fontSize: 12,
            textAlign: 'center',
            borderRadius: 30,
            boxShadow: '0 8px 24px rgba(0,0,0,0.8)'
          }}>
            {toastMessage}
          </div>
        </div>
      )}

      {/* Header */}
      <Header
        isOfflineSimulated={audioState.isOfflineMode}
        onToggleOfflineMode={handleToggleOfflineSimulatedMode}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        isStandalone={isStandalone}
        onSearchSubmit={handleTopSearchSubmit}
        currentServerInfo={audioState.currentServerInfo}
      />

      {/* Main Screen Content */}
      <main className="flex-1">
        {activeTab === 'soundtracks' && (
          <MovieSoundtracks
            tracks={tracks}
            currentTrack={audioState.currentTrack}
            isPlaying={audioState.isPlaying}
            onPlayTrack={handlePlayTrack}
            onDownloadTrack={handleDownloadTrack}
            offlineSongIds={offlineSongIds}
            downloadingIds={downloadingIds}
            listenStatsMap={listenStatsMap}
          />
        )}

        {activeTab === 'search' && (
          <SearchTab
            tracks={tracks}
            currentTrack={audioState.currentTrack}
            isPlaying={audioState.isPlaying}
            onPlayTrack={handlePlayTrack}
            onDownloadTrack={handleDownloadTrack}
            offlineSongIds={offlineSongIds}
            downloadingIds={downloadingIds}
          />
        )}

        {activeTab === 'highly-heard' && (
          <HighlyHeard
            topSongs={topSongs}
            currentTrack={audioState.currentTrack}
            isPlaying={audioState.isPlaying}
            onPlayTrack={handlePlayTrack}
            onDownloadTrack={handleDownloadTrack}
            onBatchDownloadTop={handleBatchDownloadTop}
            offlineSongIds={offlineSongIds}
            downloadingIds={downloadingIds}
          />
        )}

        {activeTab === 'offline' && (
          <OfflineLibrary
            offlineSongs={offlineSongs}
            storageInfo={storageInfo}
            currentTrack={audioState.currentTrack}
            isPlaying={audioState.isPlaying}
            onPlayTrack={handlePlayTrack}
            onRemoveOfflineSong={handleRemoveOfflineSong}
            isOfflineSimulated={audioState.isOfflineMode}
            onToggleOfflineMode={handleToggleOfflineSimulatedMode}
          />
        )}
      </main>

      {/* Fixed Bottom Player Bar */}
      <PlayerBar
        currentTrack={audioState.currentTrack}
        isPlaying={audioState.isPlaying}
        currentTime={audioState.currentTime}
        duration={audioState.duration}
        onTogglePlay={handleTogglePlay}
        onOpenModal={() => setIsPlayerModalOpen(true)}
        onSeek={handleSeek}
        onSkipForward={handleSkipForward}
        onSkipBackward={handleSkipBackward}
        onDownloadTrack={handleDownloadTrack}
        isDownloaded={isCurrentDownloaded}
      />

      {/* Fullscreen Player Modal */}
      <PlayerModal
        isOpen={isPlayerModalOpen}
        onClose={() => setIsPlayerModalOpen(false)}
        currentTrack={audioState.currentTrack}
        isPlaying={audioState.isPlaying}
        currentTime={audioState.currentTime}
        duration={audioState.duration}
        volume={audioState.volume}
        isMuted={audioState.isMuted}
        playbackRate={audioState.playbackRate}
        repeatMode={audioState.repeatMode}
        isShuffle={audioState.isShuffle}
        queue={audioState.queue}
        onTogglePlay={handleTogglePlay}
        onSeek={handleSeek}
        onNext={handleNext}
        onPrev={handlePrev}
        onSkipForward={handleSkipForward}
        onSkipBackward={handleSkipBackward}
        onSetVolume={(vol) => audioEngine.setVolume(vol)}
        onToggleMute={() => audioEngine.toggleMute()}
        onSetSpeed={(rate) => audioEngine.setSpeed(rate)}
        onToggleRepeat={() => audioEngine.toggleRepeat()}
        onToggleShuffle={() => audioEngine.toggleShuffle()}
        onDownloadTrack={handleDownloadTrack}
        offlineSongIds={offlineSongIds}
        downloadingIds={downloadingIds}
      />

      {/* PWA Installation Modal */}
      <InstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onTriggerInstall={handleTriggerInstall}
      />

      {/* Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        offlineCount={offlineSongs.length}
        highlyHeardCount={topSongs.length}
      />
    </div>
  );
}

export default App;
