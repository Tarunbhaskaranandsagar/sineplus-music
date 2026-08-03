// CinePulse Music Engine — Full-length songs via JioSaavn
// Uses JioSaavn's API for search + DES-ECB decryption for media URLs
// This gives us EXACT Bollywood songs in full length (320kbps)

import CryptoJS from 'crypto-js';

const SAAVN_API = '/saavn-api'; // Proxied through Vite locally & vercel.json on Vercel
const DES_KEY = '38346591'; // JioSaavn's public DES key

/**
 * Decrypt JioSaavn's encrypted media URL using DES-ECB
 */
function decryptMediaUrl(encryptedUrl) {
  try {
    const key = CryptoJS.enc.Utf8.parse(DES_KEY);
    const encrypted = CryptoJS.enc.Base64.parse(encryptedUrl);

    const decrypted = CryptoJS.DES.decrypt(
      { ciphertext: encrypted },
      key,
      {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
      }
    );

    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (err) {
    console.error('DES decrypt error:', err);
    return null;
  }
}

/**
 * Search for songs on JioSaavn and return full metadata with decrypted URLs
 */
export const fetchMovieTracksFromApi = async (searchTerm = 'trending songs') => {
  if (!searchTerm || !searchTerm.trim()) return DEFAULT_CATALOG;

  const query = searchTerm.trim();
  const directSaavnUrl = `https://www.jiosaavn.com/api.php?__call=search.getResults&p=1&q=${encodeURIComponent(query)}&_format=json&_marker=0&ctx=wap6dot0&n=25`;

  // Array of endpoints to try (Vercel/Vite proxy first, then CORS proxy fallbacks)
  const endpoints = [
    `${SAAVN_API}?__call=search.getResults&p=1&q=${encodeURIComponent(query)}&_format=json&_marker=0&ctx=wap6dot0&n=25`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(directSaavnUrl)}`
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        let data = null;
        try {
          data = JSON.parse(text);
        } catch (e) {
          continue;
        }

        if (data && data.results && data.results.length > 0) {
          const tracks = data.results
            .filter(s => s.encrypted_media_url)
            .map(s => {
              const decryptedUrl = decryptMediaUrl(s.encrypted_media_url);
              if (!decryptedUrl) return null;

              // Upgrade quality to 320kbps
              const audioUrl = decryptedUrl
                .replace(/_\d+\.mp4$/, '_320.mp4')
                .replace(/_\d+_p\.mp4$/, '_320.mp4')
                .replace(/_\d+\.m4a$/, '_320.m4a');

              const artwork = (s.image || '')
                .replace('150x150', '500x500')
                .replace('50x50', '500x500');

              return {
                id: `saavn-${s.id}`,
                title: decodeHtml(s.song || 'Unknown'),
                artist: decodeHtml(s.primary_artists || s.singers || 'Unknown'),
                movieTitle: decodeHtml(s.album || 'Single'),
                album: decodeHtml(s.album || 'Single'),
                artwork: artwork || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80',
                audioUrl: audioUrl,
                duration: parseInt(s.duration) || 240,
                category: s.language ? capitalizeFirst(s.language) : 'Music',
                serverSource: `⚡ Saavn ${s['320kbps'] === 'true' ? '320kbps' : '128kbps'} Full Stream`,
                _needsResolve: false
              };
            })
            .filter(Boolean);

          if (tracks.length > 0) return tracks;
        }
      }
    } catch (err) {
      console.warn('API endpoint error:', url, err);
    }
  }

  // 2. Fallback: Jamendo (independent artist full songs)
  try {
    const jamUrl = `https://api.jamendo.com/v3.0/tracks/?client_id=56d30c95&format=json&limit=20&audioformat=mp32&search=${encodeURIComponent(query)}`;
    const jamRes = await fetch(jamUrl);
    if (jamRes.ok) {
      const jamData = await jamRes.json();
      if (jamData.results && jamData.results.length > 0) {
        return jamData.results.map(t => ({
          id: `jam-${t.id}`,
          title: t.name,
          artist: t.artist_name || 'Unknown',
          movieTitle: t.album_name || 'Single',
          album: t.album_name || 'Single',
          artwork: t.album_image || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop&q=80',
          audioUrl: t.audio,
          duration: t.duration ? Number(t.duration) : 240,
          category: 'Music',
          serverSource: '⚡ Jamendo Full Song',
          _needsResolve: false
        }));
      }
    }
  } catch (e) {
    console.warn('Jamendo fallback error:', e);
  }

  return DEFAULT_CATALOG;
};

/**
 * Resolve audio URL (compatibility export)
 */
export const resolveAudioUrl = async (track) => {
  return track.audioUrl || null;
};

function decodeHtml(html) {
  if (!html) return '';
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
}

function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// Default catalog with verified working audio
export const DEFAULT_CATALOG = [
  {
    id: 'default-1',
    title: 'Cinematic Epic Journey',
    artist: 'SoundHelix Studio',
    movieTitle: 'Movie Soundtrack Collection',
    album: 'Epic Soundtracks Vol.1',
    artwork: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=400&auto=format&fit=crop&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: 372,
    category: 'Movie OSTs',
    serverSource: '⚡ SoundHelix Full Stream',
    _needsResolve: false
  },
  {
    id: 'default-2',
    title: 'Action Drama Score',
    artist: 'SoundHelix Studio',
    movieTitle: 'Action Film OST',
    album: 'Epic Soundtracks Vol.2',
    artwork: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&auto=format&fit=crop&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: 356,
    category: 'Movie OSTs',
    serverSource: '⚡ SoundHelix Full Stream',
    _needsResolve: false
  },
  {
    id: 'default-3',
    title: 'Emotional Piano Suite',
    artist: 'SoundHelix Studio',
    movieTitle: 'Romance Film OST',
    album: 'Piano Collections',
    artwork: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: 300,
    category: 'Music',
    serverSource: '⚡ SoundHelix Full Stream',
    _needsResolve: false
  }
];

export const FULL_LENGTH_SONGS = DEFAULT_CATALOG;
export const BROAD_FALLBACK_SONGS = DEFAULT_CATALOG;
export const LARGE_MUSIC_LIBRARY = DEFAULT_CATALOG;
