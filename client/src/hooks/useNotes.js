import { useState, useCallback, useMemo } from 'react'

const FREE_WORD_LIMIT = Infinity

function getNotesKey(userId) {
  return userId ? `studyhub_notes_${userId}` : 'studyhub_notes_guest'
}

function getSectionsKey(userId) {
  return userId ? `studyhub_sections_${userId}` : 'studyhub_sections_guest'
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ')
}

function countWords(html) {
  return stripHtml(html).trim().split(/\s+/).filter(Boolean).length
}

function loadNotes(userId) {
  try { return JSON.parse(localStorage.getItem(getNotesKey(userId)) || '[]') } catch { return [] }
}

function loadSections(userId) {
  try {
    const stored = JSON.parse(localStorage.getItem(getSectionsKey(userId)) || 'null')
    if (stored) return stored
    // Migrate: build sections from existing note subjects
    const notes = loadNotes(userId)
    return [...new Set(notes.map(n => n.subject).filter(Boolean))]
  } catch { return [] }
}

export function useNotes(userId) {
  const [notes, setNotes] = useState(() => loadNotes(userId))
  const [sections, setSections] = useState(() => loadSections(userId))

  const saveNotes = useCallback((updated) => {
    setNotes(updated)
    localStorage.setItem(getNotesKey(userId), JSON.stringify(updated))
  }, [userId])

  const saveSections = useCallback((updated) => {
    setSections(updated)
    localStorage.setItem(getSectionsKey(userId), JSON.stringify(updated))
  }, [userId])

  const totalWordCount = useMemo(
    () => notes.reduce((acc, n) => acc + countWords(n.content), 0),
    [notes]
  )

  const addSection = useCallback((name) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const all = loadSections(userId)
    if (all.includes(trimmed)) return
    saveSections([...all, trimmed])
  }, [userId, saveSections])

  const deleteSection = useCallback((name) => {
    saveSections(loadSections(userId).filter(s => s !== name))
    // move orphaned notes to unsectioned
    const all = loadNotes(userId)
    saveNotes(all.map(n => n.subject === name ? { ...n, subject: '' } : n))
  }, [userId, saveSections, saveNotes])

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
    saveNotes([note, ...all])
    return note.id
  }, [userId, saveNotes])

  const updateNote = useCallback((id, data) => {
    const all = loadNotes(userId)
    saveNotes(all.map(n => n.id === id ? { ...n, ...data, updatedAt: new Date().toISOString() } : n))
  }, [userId, saveNotes])

  const deleteNote = useCallback((id) => {
    saveNotes(loadNotes(userId).filter(n => n.id !== id))
  }, [userId, saveNotes])

  const getNote = useCallback((id) => loadNotes(userId).find(n => n.id === id), [userId])

  return {
    notes, sections,
    addNote, updateNote, deleteNote, getNote,
    addSection, deleteSection,
    totalWordCount, isAtLimit: totalWordCount >= FREE_WORD_LIMIT,
    FREE_WORD_LIMIT, countWords,
  }
}
