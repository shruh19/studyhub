import { useState, useCallback } from 'react'

const STORAGE_KEY = 'studyhub_planner'

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

export function usePlanner() {
  const [data, setData] = useState(load)

  const save = (updated) => {
    setData(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const updateChapterStatus = useCallback((subjectId, chapterId, status) => {
    const all = load()
    if (!all[subjectId]) all[subjectId] = {}
    all[subjectId][chapterId] = status
    save(all)
  }, [])

  const getChapterStatus = useCallback((subjectId, chapterId) => {
    return load()[subjectId]?.[chapterId] || 'not_started'
  }, [])

  return { plannerData: data, updateChapterStatus, getChapterStatus }
}
