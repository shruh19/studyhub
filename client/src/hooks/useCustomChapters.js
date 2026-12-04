import { useState, useCallback } from 'react'

function getKey(userId) {
  return `studyhub_custom_chapters_${userId || 'guest'}`
}

function load(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}

export function useCustomChapters(userId) {
  const key = getKey(userId)
  const [chapters, setChapters] = useState(() => load(key))

  const persist = useCallback((updated) => {
    setChapters(updated)
    localStorage.setItem(key, JSON.stringify(updated))
  }, [key])

  const getChaptersForSubject = useCallback((examId, subjectId) => {
    return load(key).filter(c => c.examId === examId && c.subjectId === subjectId)
  }, [key])

  const getChapter = useCallback((id) => {
    return load(key).find(c => c.id === id) || null
  }, [key])

  const addChapter = useCallback(({ examId, subjectId, title, keyPoints, previousYearQs, content }) => {
    const all = load(key)
    const newChapter = {
      id: `custom_${Date.now()}`,
      examId,
      subjectId,
      title,
      keyPoints: keyPoints || [],
      previousYearQs: previousYearQs || [],
      content: content || '',
      isCustom: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    persist([...all, newChapter])
    return newChapter
  }, [key, persist])

  const updateChapter = useCallback((id, changes) => {
    const all = load(key)
    const idx = all.findIndex(c => c.id === id)
    if (idx < 0) return
    const updated = [...all]
    updated[idx] = { ...updated[idx], ...changes, updatedAt: new Date().toISOString() }
    persist(updated)
  }, [key, persist])

  const deleteChapter = useCallback((id) => {
    persist(load(key).filter(c => c.id !== id))
  }, [key, persist])

  return { chapters, getChaptersForSubject, getChapter, addChapter, updateChapter, deleteChapter }
}
