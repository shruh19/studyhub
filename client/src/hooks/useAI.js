import { useState, useCallback } from 'react'

export function useAI() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  const ask = useCallback(async (text, action) => {
    setLoading(true)
    setResult('')
    setError('')

    const apiKey = localStorage.getItem('claude_api_key')
    if (!apiKey) {
      setError('API key not configured. Go to AI Settings (sidebar) and add your Claude API key.')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({ text, action }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'AI request failed')
      } else {
        setResult(data.result)
      }
    } catch (err) {
      setError('Could not connect to AI server. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }, [])

  return { ask, loading, result, error }
}
