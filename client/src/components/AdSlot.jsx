import { useEffect, useRef } from 'react'

const PUB_ID = 'ca-pub-4581041698007828'

/**
 * Renders a Google AdSense responsive display ad.
 *
 * Usage:
 *   <AdSlot slotId="1234567890" />
 *
 * slotId: the 10-digit ad unit ID from your AdSense dashboard
 *   (Ads → By ad unit → Display ads → copy the data-ad-slot value)
 *
 * Leave slotId as the placeholder "XXXXXXXXXX" while you're setting
 * up ad units — the slot will silently render nothing.
 */
export default function AdSlot({ slotId = 'XXXXXXXXXX', style = {} }) {
  const ref = useRef(null)
  const pushed = useRef(false)

  useEffect(() => {
    if (pushed.current) return
    if (!ref.current) return
    // Only push once adsbygoogle is available
    try {
      if (window.adsbygoogle) {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
        pushed.current = true
      }
    } catch { /* AdSense not loaded yet — auto ads script handles it */ }
  }, [])

  // Don't render anything for the placeholder slot
  if (slotId === 'XXXXXXXXXX') return null

  return (
    <div
      style={{
        textAlign: 'center',
        margin: '1.5rem auto',
        maxWidth: '100%',
        ...style,
      }}
      aria-label="Advertisement"
    >
      <div style={{ fontSize: '0.65rem', color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '4px' }}>
        Advertisement
      </div>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={PUB_ID}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  )
}
