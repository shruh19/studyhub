import { useState, useEffect, useCallback } from 'react'
import { api } from '../api/studyhubApi'

export const CATEGORIES = [
  'Economy', 'Polity & Governance', 'International Relations',
  'Science & Technology', 'Environment & Ecology',
  'Karnataka', 'Social Issues', 'Defence & Security', 'History & Culture',
]

function getToken() { return localStorage.getItem('studyhub_token') || null }

export function useCurrentAffairs({ adminMode = false } = {}) {
  const [articles, setArticles]   = useState([])
  const [loading,  setLoading]    = useState(true)
  const [error,    setError]      = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = adminMode
        ? await api.getAllArticles(getToken())
        : await api.getArticles()
      setArticles(Array.isArray(data) ? data : [])
    } catch (e) {
      setError(e.message)
      setArticles([])
    }
    setLoading(false)
  }, [adminMode])

  useEffect(() => { load() }, [load])

  const addArticle = useCallback(async (data) => {
    const article = await api.createArticle(getToken(), toApiShape(data))
    setArticles(prev => [article, ...prev])
    return article
  }, [])

  const updateArticle = useCallback(async (id, data) => {
    const updated = await api.updateArticle(getToken(), id, toApiShape(data))
    setArticles(prev => prev.map(a => a.id === id ? updated : a))
    return updated
  }, [])

  const deleteArticle = useCallback(async (id) => {
    await api.deleteArticle(getToken(), id)
    setArticles(prev => prev.filter(a => a.id !== id))
  }, [])

  const getArticle = useCallback((id) => articles.find(a => a.id === id), [articles])

  const published = [...articles]
    .filter(a => a.status === 'published')
    .sort((a, b) => b.date.localeCompare(a.date))

  return { articles, published, loading, error, addArticle, updateArticle, deleteArticle, getArticle, reload: load }
}

// Frontend uses camelCase; API uses snake_case
function toApiShape(data) {
  return {
    title:          data.title          ?? '',
    date:           data.date           ?? '',
    category:       data.category       ?? 'General',
    exam_type:      data.examType       ?? 'Both',
    summary:        data.summary        ?? '',
    what_happened:  data.whatHappened   ?? '',
    why_important:  data.whyImportant   ?? '',
    exam_relevance: data.examRelevance  ?? [],
    key_facts:      data.keyFacts       ?? [],
    practice_q:     data.practiceQ      ?? null,
    source_name:    data.sourceName     ?? '',
    source_url:     data.sourceUrl      ?? '',
    status:         data.status         ?? 'draft',
  }
}
