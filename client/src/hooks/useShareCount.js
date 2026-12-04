import { useState, useCallback } from 'react'

export const FREE_SHARE_LIMIT = Infinity // Phase 1: unlimited — payment model added in phase 2

function getKey(userId) { return `studyhub_share_count_${userId || 'guest'}` }

export function useShareCount(userId) {
  const key = getKey(userId)
  const [count, setCount] = useState(() => {
    try { return parseInt(localStorage.getItem(key) || '0', 10) } catch { return 0 }
  })

  const increment = useCallback(() => {
    const next = (parseInt(localStorage.getItem(key) || '0', 10)) + 1
    localStorage.setItem(key, String(next))
    setCount(next)
    return next
  }, [key])

  return { shareCount: count, increment, FREE_SHARE_LIMIT, canShare: count < FREE_SHARE_LIMIT }
}
