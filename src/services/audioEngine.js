import { getOfflineSong, getTempPlayCache, saveTempPlayCache, flushTempPlayCache, recordPlayStat } from './db';

class AudioEngine {
  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.queue = [];
    this.currentIndex = -1;
    this.isPlaying = false;
    this.isOfflineMode = false;
    this.currentTime = 0;
    this.duration = 0;
    this.volume = 1;
    this.isMuted = false;
    this.playbackRate = 1.0;
    this.repeatMode = 'all';
    this.isShuffle = false;
    this.listeners = new Set();
    this.currentTrack = null;
    this.listenTimer = null;
    this.listenedTimeInSession = 0;
    this.currentServerInfo = null;
    this._errorRetryCount = 0;

    this._bindAudioEvents();
  }

  _bindAudioEvents() {
    this.audio.addEventListener('timeupdate', () => {
      this.currentTime = this.audio.currentTime || 0;
      this.duration = this.audio.duration || 0;
      this._emitChange();
    });

    this.audio.addEventListener('loadedmetadata', () => {
      this.duration = this.audio.duration || 0;
      this._errorRetryCount = 0;
      this._emitChange();
    });

    this.audio.addEventListener('ended', async () => {
      await this._onTrackEnded();
    });

    this.audio.addEventListener('error', async () => {
      this._errorRetryCount++;
      if (this._errorRetryCount > 1) {
        console.error('[AudioEngine] Audio failed after retry. Skipping.');
        this._errorRetryCount = 0;
        this.isPlaying = false;
        this._emitChange();
        if (this.queue.length > 1) {
          setTimeout(() => this.nextTrack(), 500);
        }
        return;
      }

      // Single retry: check offline cache
      if (this.currentTrack) {
        const offlineSong = await getOfflineSong(this.currentTrack.id);
        if (offlineSong && offlineSong.audioBlob && offlineSong.audioBlob.size > 1000) {
          const blobUrl = URL.createObjectURL(offlineSong.audioBlob);
          this.audio.src = blobUrl;
          this.audio.play().catch(() => {});
          return;
        }
      }

      if (this.queue.length > 1) {
        setTimeout(() => this.nextTrack(), 500);
      }
    });

    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this._errorRetryCount = 0;
      this._startListenTracker();
      this._updateMediaSession();
      this._emitChange();
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this._stopListenTracker();
      this._emitChange();
    });
  }

  _startListenTracker() {
    this._stopListenTracker();
    this.listenTimer = setInterval(() => {
      if (this.isPlaying && this.currentTrack) {
        this.listenedTimeInSession += 1;
        if (this.listenedTimeInSession === 4) {
          recordPlayStat(this.currentTrack, 4);
        } else if (this.listenedTimeInSession > 4 && this.listenedTimeInSession % 10 === 0) {
          recordPlayStat(this.currentTrack, 10);
        }
      }
    }, 1000);
  }

  _stopListenTracker() {
    if (this.listenTimer) {
      clearInterval(this.listenTimer);
      this.listenTimer = null;
    }
  }

  _updateMediaSession() {
    if ('mediaSession' in navigator && this.currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: this.currentTrack.title,
        artist: this.currentTrack.artist,
        album: this.currentTrack.movieTitle || this.currentTrack.album || 'CinePulse',
        artwork: [
          { src: this.currentTrack.artwork, sizes: '512x512', type: 'image/jpeg' }
        ]
      });

      navigator.mediaSession.setActionHandler('play', () => this.resume());
      navigator.mediaSession.setActionHandler('pause', () => this.pause());
      navigator.mediaSession.setActionHandler('previoustrack', () => this.prevTrack());
      navigator.mediaSession.setActionHandler('nexttrack', () => this.nextTrack());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime) this.seek(details.seekTime);
      });
    }
  }

  async _onTrackEnded() {
    const isSavedPermanently = await getOfflineSong(this.currentTrack?.id);
    if (!isSavedPermanently && this.currentTrack) {
      await flushTempPlayCache(this.currentTrack.id);
    }

    if (this.repeatMode === 'one') {
      this.seek(0);
      this.resume();
      return;
    }

    if (this.currentIndex < this.queue.length - 1) {
      this.nextTrack();
    } else if (this.repeatMode === 'all' && this.queue.length > 0) {
      this.playTrackAtIndex(0);
    } else {
      this.isPlaying = false;
      this._emitChange();
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  _emitChange() {
    this.listeners.forEach(fn => fn(this.getState()));
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      currentTrack: this.currentTrack,
      currentTime: this.currentTime,
      duration: this.duration,
      volume: this.volume,
      isMuted: this.isMuted,
      playbackRate: this.playbackRate,
      repeatMode: this.repeatMode,
      isShuffle: this.isShuffle,
      queue: this.queue,
      currentIndex: this.currentIndex,
      isOfflineMode: this.isOfflineMode,
      currentServerInfo: this.currentServerInfo
    };
  }

  async playTrack(track, queueList = []) {
    if (!track) return;

    // Flush previous track temp cache when switching songs
    if (this.currentTrack && this.currentTrack.id !== track.id) {
      const isSaved = await getOfflineSong(this.currentTrack.id);
      if (!isSaved) {
        await flushTempPlayCache(this.currentTrack.id);
      }
    }

    this.currentTrack = track;
    this.listenedTimeInSession = 0;
    this._errorRetryCount = 0;

    if (queueList.length > 0) {
      this.queue = queueList;
      this.currentIndex = queueList.findIndex(t => t.id === track.id);
    }

    this.currentServerInfo = track.serverSource || '⚡ Audio Stream';

    // 1. Check offline saved song first
    const offlineSong = await getOfflineSong(track.id);
    if (offlineSong && offlineSong.audioBlob && offlineSong.audioBlob.size > 1000) {
      const blobUrl = URL.createObjectURL(offlineSong.audioBlob);
      this.audio.src = blobUrl;
      this.currentServerInfo = '⚡ Offline Storage (0ms)';
      this._startPlayback();
      return;
    }

    // 2. Play directly from URL (JioSaavn, Jamendo, SoundHelix, etc.)
    if (track.audioUrl) {
      this.audio.src = track.audioUrl;
      this._startPlayback();
      return;
    }

    console.warn('[AudioEngine] No audio source for track:', track.title);
    this.isPlaying = false;
    this._emitChange();
  }

  _startPlayback() {
    this.audio.playbackRate = this.playbackRate;
    this.audio.volume = this.isMuted ? 0 : this.volume;
    this.audio.play().catch(err => {
      console.warn('[AudioEngine] Play error:', err.message);
      this.isPlaying = false;
      this._emitChange();
    });
  }

  playTrackAtIndex(index) {
    if (index >= 0 && index < this.queue.length) {
      this.playTrack(this.queue[index], this.queue);
    }
  }

  togglePlay() {
    if (!this.currentTrack && this.queue.length > 0) {
      this.playTrack(this.queue[0], this.queue);
      return;
    }
    if (this.isPlaying) this.pause();
    else this.resume();
  }

  pause() { this.audio.pause(); }

  resume() {
    if (this.audio.src) {
      this.audio.play().catch(err => console.error('Resume error:', err));
    }
  }

  seek(timeSec) {
    if (!this.currentTrack) return;
    const maxTime = this.audio.duration || this.duration || 300;
    this.audio.currentTime = Math.max(0, Math.min(timeSec, maxTime));
    this.currentTime = this.audio.currentTime;
    this._emitChange();
  }

  skipForward10() { this.seek(this.currentTime + 10); }
  skipBackward10() { this.seek(this.currentTime - 10); }

  nextTrack() {
    if (this.queue.length === 0) return;
    let nextIndex = this.currentIndex + 1;
    if (this.isShuffle) nextIndex = Math.floor(Math.random() * this.queue.length);
    else if (nextIndex >= this.queue.length) nextIndex = 0;
    this.playTrackAtIndex(nextIndex);
  }

  prevTrack() {
    if (this.queue.length === 0) return;
    let prevIndex = this.currentIndex - 1;
    if (prevIndex < 0) prevIndex = this.queue.length - 1;
    this.playTrackAtIndex(prevIndex);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    this.audio.volume = this.isMuted ? 0 : this.volume;
    this._emitChange();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.audio.volume = this.isMuted ? 0 : this.volume;
    this._emitChange();
  }

  setSpeed(rate) {
    this.playbackRate = rate;
    this.audio.playbackRate = rate;
    this._emitChange();
  }

  toggleRepeat() {
    const modes = ['off', 'all', 'one'];
    const nextIdx = (modes.indexOf(this.repeatMode) + 1) % modes.length;
    this.repeatMode = modes[nextIdx];
    this._emitChange();
  }

  toggleShuffle() {
    this.isShuffle = !this.isShuffle;
    this._emitChange();
  }

  toggleOfflineSimulatedMode(val) {
    this.isOfflineMode = val;
    this._emitChange();
  }
}

export const audioEngine = new AudioEngine();
