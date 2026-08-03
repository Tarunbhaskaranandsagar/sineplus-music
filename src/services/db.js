import { openDB } from 'idb';

const DB_NAME = 'CinePulseDB';
const DB_VERSION = 2; // Incremented for temp cache

export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      // Store for permanent offline audio blobs & track metadata (When user clicks Save)
      if (!db.objectStoreNames.contains('offline_songs')) {
        const songStore = db.createObjectStore('offline_songs', { keyPath: 'id' });
        songStore.createIndex('downloadedAt', 'downloadedAt');
      }

      // Store for temporary playback cache (Flushed after play unless saved)
      if (!db.objectStoreNames.contains('temp_play_cache')) {
        db.createObjectStore('temp_play_cache', { keyPath: 'id' });
      }

      // Store for listen stats (highly heard songs)
      if (!db.objectStoreNames.contains('listen_stats')) {
        const statsStore = db.createObjectStore('listen_stats', { keyPath: 'id' });
        statsStore.createIndex('playCount', 'playCount');
        statsStore.createIndex('lastPlayed', 'lastPlayed');
      }

      // Store for user favorites
      if (!db.objectStoreNames.contains('favorites')) {
        db.createObjectStore('favorites', { keyPath: 'id' });
      }
    },
  });
};

// --- Temporary Playback Cache (Auto-flushed after track ends) ---

export const saveTempPlayCache = async (song, audioBlob, serverSource = 'Fastest CDN') => {
  try {
    const db = await initDB();
    const tx = db.transaction('temp_play_cache', 'readwrite');
    const store = tx.objectStore('temp_play_cache');
    await store.put({
      id: String(song.id),
      song: song,
      audioBlob: audioBlob,
      cachedAt: Date.now(),
      serverSource: serverSource
    });
    await tx.done;
  } catch (err) {
    console.error('Error saving temp play cache:', err);
  }
};

export const getTempPlayCache = async (songId) => {
  try {
    const db = await initDB();
    return await db.get('temp_play_cache', String(songId));
  } catch (err) {
    return null;
  }
};

export const flushTempPlayCache = async (songId = null) => {
  try {
    const db = await initDB();
    if (songId) {
      await db.delete('temp_play_cache', String(songId));
      console.log(`[Cache Manager] Flushed temporary cache for track: ${songId}`);
    } else {
      await db.clear('temp_play_cache');
      console.log('[Cache Manager] Flushed all temporary playback cache');
    }
  } catch (err) {
    console.error('Error flushing temp play cache:', err);
  }
};

// --- Permanent Offline Audio Blobs (When user clicks Save) ---

export const saveOfflineSong = async (song, audioBlob) => {
  const db = await initDB();
  const tx = db.transaction('offline_songs', 'readwrite');
  const store = tx.objectStore('offline_songs');
  
  const record = {
    id: String(song.id),
    title: song.title,
    artist: song.artist,
    album: song.album || song.movieTitle || 'Movie Soundtrack',
    movieTitle: song.movieTitle || song.album || 'Movie Track',
    artwork: song.artwork,
    duration: song.duration || 180,
    audioBlob: audioBlob,
    mimeType: audioBlob.type || 'audio/mpeg',
    sizeBytes: audioBlob.size,
    downloadedAt: Date.now(),
    audioUrl: song.audioUrl,
    serverSource: song.serverSource || 'Fastest CDN'
  };
  
  await store.put(record);
  await tx.done;

  // Also remove from temp cache since it is now permanently saved
  await flushTempPlayCache(String(song.id));
  return record;
};

export const getOfflineSong = async (songId) => {
  try {
    const db = await initDB();
    return await db.get('offline_songs', String(songId));
  } catch (err) {
    console.error('Error fetching offline song:', err);
    return null;
  }
};

export const removeOfflineSong = async (songId) => {
  const db = await initDB();
  await db.delete('offline_songs', String(songId));
};

export const getAllOfflineSongs = async () => {
  try {
    const db = await initDB();
    return await db.getAll('offline_songs');
  } catch (err) {
    console.error('Error getting offline songs:', err);
    return [];
  }
};

export const getStorageUsage = async () => {
  const songs = await getAllOfflineSongs();
  const totalBytes = songs.reduce((acc, song) => acc + (song.sizeBytes || 0), 0);
  return {
    count: songs.length,
    totalBytes: totalBytes,
    totalMB: (totalBytes / (1024 * 1024)).toFixed(2)
  };
};

// --- Listen Statistics & Highly Heard Songs ---

/**
 * Generate a canonical deduplication key based on normalized song title & artist
 */
function getCanonicalKey(song) {
  if (!song) return 'unknown';
  const cleanTitle = (song.title || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  const cleanArtist = (song.artist || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  if (cleanTitle) {
    return `${cleanTitle}_${cleanArtist}`;
  }
  return String(song.id);
}

export const recordPlayStat = async (song, listenedDurationSec = 5) => {
  if (!song || !song.title) return;
  try {
    const db = await initDB();
    const key = getCanonicalKey(song);
    const primaryId = `stat_${key}`;

    const existing = (await db.get('listen_stats', primaryId)) || (await db.get('listen_stats', String(song.id))) || {
      id: primaryId,
      canonicalKey: key,
      title: song.title,
      artist: song.artist || 'Unknown Artist',
      movieTitle: song.movieTitle || song.album || 'Single',
      album: song.album || song.movieTitle || 'Single',
      artwork: song.artwork,
      audioUrl: song.audioUrl,
      duration: song.duration || 240,
      playCount: 0,
      totalListenTimeSec: 0,
      lastPlayed: Date.now()
    };

    existing.playCount += 1;
    existing.totalListenTimeSec += Math.round(listenedDurationSec);
    existing.lastPlayed = Date.now();
    existing.title = song.title || existing.title;
    existing.artist = song.artist || existing.artist;
    existing.artwork = song.artwork || existing.artwork;
    existing.audioUrl = song.audioUrl || existing.audioUrl;
    existing.id = primaryId;

    await db.put('listen_stats', existing);
    return existing;
  } catch (err) {
    console.error('Error recording play stat:', err);
  }
};

export const getTopHeardSongs = async (limit = 20) => {
  try {
    const db = await initDB();
    const allStats = await db.getAll('listen_stats');
    
    // Group & aggregate all stats by canonical key (normalized title + artist)
    const aggregatedMap = new Map();

    for (const stat of allStats) {
      const key = stat.canonicalKey || getCanonicalKey(stat);

      if (aggregatedMap.has(key)) {
        const existing = aggregatedMap.get(key);
        existing.playCount = (existing.playCount || 0) + (stat.playCount || 1);
        existing.totalListenTimeSec = (existing.totalListenTimeSec || 0) + (stat.totalListenTimeSec || 0);

        if ((stat.lastPlayed || 0) > (existing.lastPlayed || 0)) {
          existing.lastPlayed = stat.lastPlayed;
          existing.audioUrl = stat.audioUrl || existing.audioUrl;
          existing.artwork = stat.artwork || existing.artwork;
          existing.id = stat.id || existing.id;
        }
      } else {
        aggregatedMap.set(key, { ...stat });
      }
    }

    const uniqueList = Array.from(aggregatedMap.values());

    // Sort strictly by playCount descending, then by lastPlayed descending
    uniqueList.sort((a, b) => {
      if (b.playCount !== a.playCount) {
        return b.playCount - a.playCount;
      }
      return (b.lastPlayed || 0) - (a.lastPlayed || 0);
    });

    return uniqueList.slice(0, limit);
  } catch (err) {
    console.error('Error getting top heard songs:', err);
    return [];
  }
};
