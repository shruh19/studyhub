import { useState, useCallback, useMemo } from 'react'

const FREE_WORD_LIMIT = Infinity // Phase 1: unlimited — payment model added in phase 2

function getStorageKey(userId) {
  return userId ? `studyhub_notes_${userId}` : 'studyhub_notes_guest'
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ')
}

function countWords(html) {
  return stripHtml(html).trim().split(/\s+/).filter(Boolean).length
}

function loadNotes(userId) {
  try {
    return JSON.parse(localStorage.getItem(getStorageKey(userId)) || '[]')
  } catch {
    return []
  }
}

export function useNotes(userId) {
  const [notes, setNotes] = useState(() => loadNotes(userId))

  const save = useCallback((updated) => {
    setNotes(updated)
    localStorage.setItem(getStorageKey(userId), JSON.stringify(updated))
  }, [userId])

  const totalWordCount = useMemo(
    () => notes.reduce((acc, n) => acc + countWords(n.content), 0),
    [notes]
  )

  const isAtLimit = totalWordCount >= FREE_WORD_LIMIT

  const addNote = useCallback((data) => {
    const all = loadNotes(userId)
    const note = {
      id: Date.now().toString(),
      title: data.title || 'Untitled Note',
      content: data.content || '',
      subject: data.subject || '',
      chapter: data.chapter || '',
      isPersonalCopy: data.isPersonalCopy || false,
      sourceChapterId: data.sourceChapterId || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const updated = [note, ...all]
    save(updated)
    return note.id
  }, [userId, save])

  const updateNote = useCallback((id, data) => {
    const all = loadNotes(userId)
    const updated = all.map(n => n.id === id ? { ...n, ...data, updatedAt: new Date().toISOString() } : n)
    save(updated)
  }, [userId, save])

  const deleteNote = useCallback((id) => {
    save(loadNotes(userId).filter(n => n.id !== id))
  }, [userId, save])

  const getNote = useCallback((id) => loadNotes(userId).find(n => n.id === id), [userId])

  return {
    notes,
    addNote,
    updateNote,
    deleteNote,
    getNote,
    totalWordCount,
    isAtLimit,
    FREE_WORD_LIMIT,
    countWords,
  }
}
