import React from 'react';
import { Smartphone, Download, Share, PlusSquare, CheckCircle2, X, Sparkles, HardDriveDownload } from 'lucide-react';

export const InstallModal = ({ isOpen, onClose, deferredPrompt, onTriggerInstall }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 99999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      backgroundColor: 'rgba(0,0,0,0.85)',
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 420,
        backgroundColor: '#181818',
        border: '1px solid #333333',
        borderRadius: 24,
        padding: 24,
        boxShadow: '0 20px 50px rgba(0,0,0,0.9)',
        color: '#ffffff'
      }}>
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            padding: 8,
            borderRadius: '50%',
            backgroundColor: '#242424',
            border: 'none',
            color: '#b3b3b3',
            cursor: 'pointer'
          }}
        >
          <X style={{ width: 18, height: 18 }} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: 16,
            backgroundColor: '#1DB954',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 16px rgba(29,185,84,0.4)',
            flexShrink: 0
          }}>
            <Smartphone style={{ width: 24, height: 24, color: '#000000' }} />
          </div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 900, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 6 }}>
              Install CinePulse App <Sparkles style={{ width: 16, height: 16, color: '#1DB954' }} />
            </h3>
            <p style={{ fontSize: 12, color: '#b3b3b3', marginTop: 2 }}>Download to your Mobile Home Screen</p>
          </div>
        </div>

        {/* Direct One-Click Install Button if supported */}
        {deferredPrompt ? (
          <button
            type="button"
            onClick={onTriggerInstall}
            style={{
              width: '100%',
              padding: '14px 16px',
              borderRadius: 14,
              backgroundColor: '#1DB954',
              color: '#000000',
              fontWeight: 900,
              fontSize: 13,
              letterSpacing: '0.5px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(29,185,84,0.4)',
              marginBottom: 20
            }}
          >
            <Download style={{ width: 18, height: 18 }} />
            <span>DOWNLOAD & INSTALL APP NOW</span>
          </button>
        ) : (
          <div style={{
            padding: 12,
            borderRadius: 12,
            backgroundColor: 'rgba(29,185,84,0.12)',
            border: '1px solid rgba(29,185,84,0.3)',
            fontSize: 12,
            color: '#1DB954',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 20,
            fontWeight: 700
          }}>
            <CheckCircle2 style={{ width: 18, height: 18, flexShrink: 0 }} />
            <span>Add CinePulse directly to your phone's Home Screen for standalone mobile play!</span>
          </div>
        )}

        {/* OS Steps */}
        <div style={{ paddingTop: 16, borderTop: '1px solid #282828', marginBottom: 20 }}>
          {/* Android Chrome Instructions */}
          <div style={{ marginBottom: 14 }}>
            <h4 style={{ fontSize: 12, fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: 'rgba(29,185,84,0.2)', color: '#1DB954', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>A</span>
              Android Devices (Chrome / Brave / Edge)
            </h4>
            <ol style={{ fontSize: 11, color: '#b3b3b3', paddingLeft: 24, lineHeight: '1.6' }}>
              <li>Tap the browser menu button (3 vertical dots <strong>⋮</strong> in top right).</li>
              <li>Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
              <li>Tap <strong>Install</strong>. Open CinePulse directly from your home screen!</li>
            </ol>
          </div>

          {/* iOS Safari Instructions */}
          <div>
            <h4 style={{ fontSize: 12, fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: 'rgba(56,189,248,0.2)', color: '#38bdf8', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>i</span>
              iPhone & iPad (Safari Browser)
            </h4>
            <ol style={{ fontSize: 11, color: '#b3b3b3', paddingLeft: 24, lineHeight: '1.6' }}>
              <li>Tap the <strong>Share button</strong> <Share style={{ width: 12, height: 12, display: 'inline', color: '#38bdf8' }} /> at the bottom of Safari.</li>
              <li>Scroll down and tap <strong>"Add to Home Screen"</strong> <PlusSquare style={{ width: 12, height: 12, display: 'inline', color: '#38bdf8' }} />.</li>
              <li>Tap <strong>Add</strong>. The app icon will appear on your iOS home screen!</li>
            </ol>
          </div>
        </div>

        {/* Benefits List */}
        <div style={{ padding: 12, borderRadius: 12, backgroundColor: '#242424', border: '1px solid #333333', fontSize: 11, color: '#b3b3b3' }}>
          <p style={{ fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <HardDriveDownload style={{ width: 14, height: 14, color: '#1DB954' }} /> Mobile Standalone Perks:
          </p>
          <ul style={{ paddingLeft: 18, lineHeight: '1.5' }}>
            <li>Uninterrupted background audio & lock screen media controls.</li>
            <li>Offline music playback saved directly to device storage.</li>
            <li>Zero app store installation required.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
