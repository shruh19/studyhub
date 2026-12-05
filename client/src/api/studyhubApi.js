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
  getNotes:       (token)               => req('GET',  '/notes/',        token),
  createNote:     (token, note)         => req('POST', '/notes/',        token, note),
  updateNote:     (token, id, patch)    => req('PUT',  `/notes/${id}`,   token, patch),
  deleteNote:     (token, id)           => req('DELETE',`/notes/${id}`,  token),
  bulkImport:     (token, notes)        => req('POST', '/notes/bulk',    token, notes),
  getSections:    (token)               => req('GET',  '/sections/',     token),
  createSection:  (token, name)         => req('POST', '/sections/',     token, { name }),
  deleteSection:  (token, id)           => req('DELETE',`/sections/${id}`,token),
}
