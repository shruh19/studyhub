import { useState, useCallback } from 'react'

function getKey(userId, examId, subjectId, chapterId) {
  return `studyhub_hl_${userId || 'guest'}_${examId}_${subjectId}_${chapterId}`
}

function load(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}

export function useHighlights(userId, examId, subjectId, chapterId) {
  const key = getKey(userId, examId, subjectId, chapterId)
  const [highlights, setHighlights] = useState(() => load(key))

  const persist = useCallback((updated) => {
    setHighlights(updated)
    localStorage.setItem(key, JSON.stringify(updated))
  }, [key])

  const addHighlight = useCallback((text, color = '#fef08a') => {
    const all = load(key)
    if (all.find(h => h.text === text)) return
    persist([...all, { id: Date.now().toString(), text, color, note: '', createdAt: new Date().toISOString() }])
  }, [key, persist])

  const addNoteToHighlight = useCallback((text, note) => {
    const all = load(key)
    const idx = all.findIndex(h => h.text === text)
    if (idx >= 0) {
      const updated = [...all]
      updated[idx] = { ...updated[idx], note }
      persist(updated)
    } else {
      persist([...all, { id: Date.now().toString(), text, color: '#fef08a', note, createdAt: new Date().toISOString() }])
    }
  }, [key, persist])

  const removeHighlight = useCallback((id) => {
    persist(load(key).filter(h => h.id !== id))
  }, [key, persist])

  return { highlights, addHighlight, addNoteToHighlight, removeHighlight }
}
