import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

export default function UpdatePrompt() {
  const [showBanner, setShowBanner] = useState(false)
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegistered(r) {
      setInterval(() => r && r.update(), 30 * 1000)
    },
  })

  useEffect(() => {
    if (needRefresh) {
      setShowBanner(true)
      // Auto-reload after 3 seconds
      const t = setTimeout(() => updateServiceWorker(true), 3000)
      return () => clearTimeout(t)
    }
  }, [needRefresh, updateServiceWorker])

  if (!showBanner) return null

  return (
    <div
      onClick={() => updateServiceWorker(true)}
      style={{
        position: 'fixed', bottom: '1rem', left: '50%', transform: 'translateX(-50%)',
        background: '#1e293b', color: 'white', padding: '0.65rem 1.25rem',
        borderRadius: '999px', fontSize: '0.82rem', fontWeight: 600,
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)', zIndex: 9999, cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap',
      }}
    >
      <span>🔄</span> New version available — tap to update
    </div>
  )
}
