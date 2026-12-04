import { useState, useEffect, useCallback } from 'react'
import { API_BASE } from '../config'

const BASE = `${API_BASE}/api/community`

export function useCommunityChapters(examId, subjectId) {
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchChapters = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (examId) params.set('examId', examId)
      if (subjectId) params.set('subjectId', subjectId)
      const res = await fetch(`${BASE}/chapters?${params}`)
      if (res.ok) setChapters(await res.json())
    } catch { /* server offline — show nothing */ }
    setLoading(false)
  }, [examId, subjectId])

  useEffect(() => { fetchChapters() }, [fetchChapters])

  const shareChapter = useCallback(async ({ examId: eId, subjectId: sId, title, keyPoints, previousYearQs, content, authorId, authorName }) => {
    const res = await fetch(`${BASE}/chapters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ examId: eId, subjectId: sId, title, keyPoints, previousYearQs, content, authorId, authorName }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error || 'Failed to share chapter')
    }
    const created = await res.json()
    setChapters(prev => [...prev, created])
    return created
  }, [])

  const unshareChapter = useCallback(async (id, authorId) => {
    const res = await fetch(`${BASE}/chapters/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorId }),
    })
    if (!res.ok) throw new Error('Failed to remove chapter')
    setChapters(prev => prev.filter(c => c.id !== id))
  }, [])

  return { chapters, loading, shareChapter, unshareChapter, refetch: fetchChapters }
}
