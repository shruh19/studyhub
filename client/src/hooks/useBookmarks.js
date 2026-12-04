import { useState, useCallback } from 'react'

const STORAGE_KEY = 'studyhub_bookmarks'

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(load)

  const save = (updated) => {
    setBookmarks(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const addBookmark = useCallback((item) => {
    const all = load()
    if (all.find(b => b.id === item.id)) {
      save(all.filter(b => b.id !== item.id))
    } else {
      save([{ ...item, savedAt: new Date().toISOString() }, ...all])
    }
  }, [])

  const isBookmarked = useCallback((id) => load().some(b => b.id === id), [])

  const removeBookmark = useCallback((id) => {
    save(load().filter(b => b.id !== id))
  }, [])

  return { bookmarks, addBookmark, isBookmarked, removeBookmark }
}
