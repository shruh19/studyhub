import { GraduationCap, X, Download, Share } from 'lucide-react'
import { usePWAInstall } from '../../hooks/usePWAInstall'

export default function PWAInstallBanner() {
  const { showBanner, isIOS, triggerInstall, dismiss } = usePWAInstall()

  if (!showBanner) return null

  return (
    <div style={{
      position: 'fixed', bottom: '1rem', left: '50%', transform: 'translateX(-50%)',
      zIndex: 9999, width: 'calc(100% - 2rem)', maxWidth: '480px',
      background: 'white', borderRadius: '16px',
      boxShadow: '0 8px 40px rgba(99,102,241,0.18), 0 2px 8px rgba(0,0,0,0.08)',
      border: '1px solid #e0e7ff',
      padding: '1rem 1.1rem',
      display: 'flex', alignItems: 'flex-start', gap: '0.85rem',
      animation: 'slideUp 0.3s ease',
    }}>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(20px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      {/* App icon */}
      <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '12px', padding: '10px', display: 'flex', flexShrink: 0 }}>
        <GraduationCap size={22} color="white" />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b', marginBottom: '2px' }}>
          Install StudyHubKAS
        </div>

        {isIOS ? (
          <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 0.65rem' }}>
            Tap <Share size={12} style={{ display: 'inline', verticalAlign: 'middle', margin: '0 2px' }} /> (Share) then <strong>"Add to Home Screen"</strong> to install the app.
          </p>
        ) : (
          <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 0.65rem' }}>
            Install for a full-screen experience — works offline too.
          </p>
        )}

        {!isIOS && (
          <button
            onClick={triggerInstall}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
              padding: '0.45rem 1rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: 'white', border: 'none', borderRadius: '8px',
              fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
            }}
          >
            <Download size={14} /> Install App
          </button>
        )}
      </div>

      <button
        onClick={dismiss}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '2px', flexShrink: 0, display: 'flex' }}
        title="Dismiss"
      >
        <X size={18} />
      </button>
    </div>
  )
}
