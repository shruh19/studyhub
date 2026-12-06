const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function headers(token) {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function req(method, path, token, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(token),
    body: body ? JSON.stringify(body) : undefined,
  })
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Request failed')
  return data
}

export const api = {
  login:          (email, name, password)  => req('POST', '/auth/login',   null,  { email, name, password }),
  refreshToken:   (token)                 => req('POST', '/auth/refresh', token),

  getNotes:       (token)               => req('GET',  '/notes/',        token),
  createNote:     (token, note)         => req('POST', '/notes/',        token, note),
  updateNote:     (token, id, patch)    => req('PUT',  `/notes/${id}`,   token, patch),
  deleteNote:     (token, id)           => req('DELETE',`/notes/${id}`,  token),
  bulkImport:     (token, notes)        => req('POST', '/notes/bulk',    token, notes),

  getSections:    (token)               => req('GET',  '/sections/',     token),
  createSection:  (token, name)         => req('POST', '/sections/',     token, { name }),
  deleteSection:  (token, id)           => req('DELETE',`/sections/${id}`,token),

  getArticles:    ()                    => req('GET',  '/articles/',     null),
  getAllArticles:  (token)              => req('GET',  '/articles/all',  token),
  createArticle:  (token, data)        => req('POST', '/articles/',     token, data),
  updateArticle:  (token, id, data)    => req('PUT',  `/articles/${id}`,token, data),
  deleteArticle:  (token, id)          => req('DELETE',`/articles/${id}`,token),

  getPublishedChapters:  (examId)            => req('GET',    `/chapters/?exam_id=${examId}`, null),
  getPendingChapters:    (token)             => req('GET',    '/chapters/pending',            token),
  submitChapter:         (token, data)       => req('POST',   '/chapters/',                   token, data),
  updateChapterStatus:   (token, id, status) => req('PUT',    `/chapters/${id}/status`,       token, { status }),
  updateChapterContent:  (token, id, data)   => req('PUT',    `/chapters/${id}/content`,      token, data),
  adminDeleteChapter:    (token, id)         => req('DELETE', `/chapters/${id}`,              token),

  submitFeedback:        (token, data)       => req('POST',   '/feedback/',                   token, data),
  getFeedback:           (token)             => req('GET',    '/feedback/',                   token),
  updateFeedbackStatus:  (token, id, status) => req('PUT',    `/feedback/${id}/status`,       token, { status }),
  deleteFeedback:        (token, id)         => req('DELETE', `/feedback/${id}`,              token),

  searchYoutube:         (q, limit = 2)      => req('GET',    `/youtube/search?q=${encodeURIComponent(q)}&limit=${limit}`, null),
}
