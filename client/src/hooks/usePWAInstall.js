import { useState, useEffect } from 'react'

// Captures the browser's native "Add to Home Screen" prompt
// Works on Android Chrome; iOS Safari shows a manual instruction instead
export function usePWAInstall() {
  const [prompt, setPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('pwa_banner_dismissed') === '1'
  )

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)

    // Detect if already installed (standalone mode)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true)
    }
    window.addEventListener('appinstalled', () => setInstalled(true))

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const triggerInstall = async () => {
    if (!prompt) return
    prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') setInstalled(true)
    setPrompt(null)
  }

  const dismiss = () => {
    sessionStorage.setItem('pwa_banner_dismissed', '1')
    setDismissed(true)
  }

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
  const showBanner = !installed && !dismissed && (prompt !== null || isIOS)

  return { showBanner, isIOS, triggerInstall, dismiss }
}
