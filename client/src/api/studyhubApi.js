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

  getPYQPapers:          (examId, stage)      => req('GET',    `/pyq/papers?exam_id=${examId}&stage=${stage}`, null),
  getAllPYQPapers:        (token)             => req('GET',    '/pyq/papers/all',     token),
  createPYQPaper:        (token, data)        => req('POST',   '/pyq/papers',         token, data),
  updatePYQPaper:        (token, id, data)    => req('PUT',    `/pyq/papers/${id}`,   token, data),
  setPYQStatus:          (token, id, status)  => req('PUT',    `/pyq/papers/${id}/status`, token, { status }),
  deletePYQPaper:        (token, id)          => req('DELETE', `/pyq/papers/${id}`,   token),

  getDynamicExams:          ()                   => req('GET',    '/exams/',                     null),
  getAllDynamicExams:        (token)              => req('GET',    '/exams/all',                  token),
  createDynamicExam:        (token, data)         => req('POST',   '/exams/',                     token, data),
  updateDynamicExam:        (token, id, data)     => req('PUT',    `/exams/${id}`,                token, data),
  setDynamicExamStatus:     (token, id, status)   => req('PUT',    `/exams/${id}/status`,         token, { status }),
  deleteDynamicExam:        (token, id)           => req('DELETE', `/exams/${id}`,                token),

  getDynamicSubjects:       (examId)              => req('GET',    examId ? `/exams/subjects?exam_id=${examId}` : '/exams/subjects', null),
  getAllDynamicSubjects:     (token, examId)       => req('GET',    examId ? `/exams/subjects/all?exam_id=${examId}` : '/exams/subjects/all', token),
  createDynamicSubject:     (token, data)         => req('POST',   '/exams/subjects',             token, data),
  updateDynamicSubject:     (token, id, data)     => req('PUT',    `/exams/subjects/${id}`,       token, data),
  setDynamicSubjectStatus:  (token, id, status)   => req('PUT',    `/exams/subjects/${id}/status`, token, { status }),
  deleteDynamicSubject:     (token, id)           => req('DELETE', `/exams/subjects/${id}`,       token),

  getAllChapters:            (token)              => req('GET',    '/chapters/all',               token),
  setChapterStatus:         (token, id, status)   => req('PUT',    `/chapters/${id}/status`,      token, { status }),

  setArticleStatus:         (token, id, status)   => req('PUT',    `/articles/${id}/status`,      token, { status }),

  getPendingReview:         (token)              => req('GET',    '/pending/',                   token),

  getAllUsers:              (token)              => req('GET',    '/users/',                     token),
  deleteUser:              (token, id)           => req('DELETE', `/users/${id}`,               token),
}
