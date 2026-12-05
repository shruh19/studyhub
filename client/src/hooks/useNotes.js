import { useState, useCallback, useMemo, useEffect } from 'react'
import { api } from '../api/studyhubApi'

export const FREE_WORD_LIMIT = Infinity

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ')
}

export function countWords(html) {
  return stripHtml(html).trim().split(/\s+/).filter(Boolean).length
}

function getNotesKey(userId)    { return userId ? `studyhub_notes_${userId}`    : 'studyhub_notes_guest' }
function getSectionsKey(userId) { return userId ? `studyhub_sections_${userId}` : 'studyhub_sections_guest' }

function loadLocal(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') } catch { return null }
}

export function useNotes(userId) {
  const token = localStorage.getItem('studyhub_token')

  // Seed from localStorage so the UI is instant on mount
  const [notes, setNotes]       = useState(() => loadLocal(getNotesKey(userId))    || [])
  const [sections, setSections] = useState(() => {
    const stored = loadLocal(getSectionsKey(userId))
    if (stored) return stored
    // Legacy migration: derive section names from note subjects
    const legacy = loadLocal(getNotesKey(userId)) || []
    return [...new Set(legacy.map(n => n.subject).filter(Boolean))]
  })
  const [syncing, setSyncing] = useState(false)

  // ── Sync from API whenever user logs in ────────────────────────────────────
  useEffect(() => {
    if (!userId || !token) return
    setSyncing(true)
    Promise.all([api.getNotes(token), api.getSections(token)])
      .then(([apiNotes, apiSections]) => {
        // Normalise API shape to match localStorage shape
        const normalized = apiNotes.map(n => ({
          id:        n.id,
          title:     n.title,
          content:   n.content,
          subject:   apiSections.find(s => s.id === n.section_id)?.name || '',
          updatedAt: n.updated_at,
          createdAt: n.created_at,
        }))
        const sectionNames = apiSections.map(s => s.name)
        setNotes(normalized)
        setSections(sectionNames)
        localStorage.setItem(getNotesKey(userId),    JSON.stringify(normalized))
        localStorage.setItem(getSectionsKey(userId), JSON.stringify(sectionNames))
      })
      .catch(() => { /* network offline — use localStorage */ })
      .finally(() => setSyncing(false))
  }, [userId, token])

  // ── Helper: get section_id by name ────────────────────────────────────────
  const getSectionIdByName = async (name) => {
    if (!name || !token) return null
    const all = await api.getSections(token)
    const found = all.find(s => s.name === name)
    if (found) return found.id
    const created = await api.createSection(token, name)
    return created.id
  }

  // ── Sections ───────────────────────────────────────────────────────────────
  const addSection = useCallback(async (name) => {
    const trimmed = name.trim()
    if (!trimmed || sections.includes(trimmed)) return
    const updated = [...sections, trimmed]
    setSections(updated)
    localStorage.setItem(getSectionsKey(userId), JSON.stringify(updated))
    if (token) await api.createSection(token, trimmed).catch(() => {})
  }, [userId, sections, token])

  const deleteSection = useCallback(async (name) => {
    // Remove section locally
    const updatedSections = sections.filter(s => s !== name)
    setSections(updatedSections)
    localStorage.setItem(getSectionsKey(userId), JSON.stringify(updatedSections))

    // Move orphaned notes to unsectioned locally
    const updatedNotes = notes.map(n => n.subject === name ? { ...n, subject: '' } : n)
    setNotes(updatedNotes)
    localStorage.setItem(getNotesKey(userId), JSON.stringify(updatedNotes))

    // Sync to API
    if (token) {
      try {
        const all = await api.getSections(token)
        const target = all.find(s => s.name === name)
        if (target) await api.deleteSection(token, target.id)
      } catch {}
    }
  }, [userId, sections, notes, token])

  // ── Notes ──────────────────────────────────────────────────────────────────
  const addNote = useCallback(async (data) => {
    const tempId = `local_${Date.now()}`
    const note = {
      id:        tempId,
      title:     data.title   || 'Untitled Note',
      content:   data.content || '',
      subject:   data.subject || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Instant local update
    const updated = [note, ...notes]
    setNotes(updated)
    localStorage.setItem(getNotesKey(userId), JSON.stringify(updated))

    // Sync to API and replace tempId with real ID
    if (token) {
      try {
        const sectionId = await getSectionIdByName(data.subject)
        const saved = await api.createNote(token, {
          title:      note.title,
          content:    note.content,
          section_id: sectionId,
        })
        const withRealId = updated.map(n => n.id === tempId ? { ...n, id: saved.id } : n)
        setNotes(withRealId)
        localStorage.setItem(getNotesKey(userId), JSON.stringify(withRealId))
        return saved.id
      } catch {}
    }
    return tempId
  }, [userId, notes, token])

  const updateNote = useCallback(async (id, data) => {
    const now = new Date().toISOString()
    const updated = notes.map(n => n.id === id ? { ...n, ...data, updatedAt: now } : n)
    setNotes(updated)
    localStorage.setItem(getNotesKey(userId), JSON.stringify(updated))

    if (token && !id.startsWith('local_')) {
      try {
        const patch = {}
        if (data.title   !== undefined) patch.title   = data.title
        if (data.content !== undefined) patch.content = data.content
        if (data.subject !== undefined) {
          patch.section_id = data.subject ? await getSectionIdByName(data.subject) : ''
        }
        if (Object.keys(patch).length) await api.updateNote(token, id, patch)
      } catch {}
    }
  }, [userId, notes, token])

  const deleteNote = useCallback(async (id) => {
    const updated = notes.filter(n => n.id !== id)
    setNotes(updated)
    localStorage.setItem(getNotesKey(userId), JSON.stringify(updated))

    if (token && !id.startsWith('local_')) {
      await api.deleteNote(token, id).catch(() => {})
    }
  }, [userId, notes, token])

  const getNote = useCallback((id) => notes.find(n => n.id === id), [notes])

  const totalWordCount = useMemo(
    () => notes.reduce((acc, n) => acc + countWords(n.content), 0),
    [notes]
  )

  return {
    notes, sections, syncing,
    addNote, updateNote, deleteNote, getNote,
    addSection, deleteSection,
    totalWordCount, isAtLimit: totalWordCount >= FREE_WORD_LIMIT,
    FREE_WORD_LIMIT, countWords,
  }
}
