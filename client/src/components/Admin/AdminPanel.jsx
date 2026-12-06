import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, RefreshCw, Trash2, Users, BookOpen, TrendingUp, FileText, ChevronDown, ChevronUp, Search, X, BarChart2, ExternalLink, Plus, Pencil, CheckCircle, XCircle, Flag, ChevronLeft, ChevronRight } from 'lucide-react'
import { EXAMS } from '../../data/kasContent'
import { API_BASE } from '../../config'
import { useCurrentAffairs } from '../../hooks/useCurrentAffairs'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../api/studyhubApi'

const BASE = `${API_BASE}/api/admin`
const GA_ID = import.meta.env.VITE_GA_ID
const CA_PAGE_SIZE = 15

function subjectName(examId, subjectId) {
  for (const exam of EXAMS) {
    const sub = exam.data.subjects.find(s => s.id === subjectId)
    if (sub) return sub.name
  }
  return subjectId || '—'
}
function examName(examId) {
  return EXAMS.find(e => e.id === examId)?.name || examId || '—'
}

const ACTION_COLORS = {
  created: { bg: '#ede9fe', text: '#6d28d9' },
  updated: { bg: '#fff7ed', text: '#c2410c' },
  shared:  { bg: '#f0fdf4', text: '#15803d' },
}

export default function AdminPanel() {
  const { user } = useAuth()
  // Auto-authenticate admins — no password prompt needed
  const [token, setToken] = useState(() => sessionStorage.getItem('admin_token') || '')
  const [input, setInput] = useState('')
  const [authError, setAuthError] = useState('')
  const [entries, setEntries] = useState([])
  const [stats, setStats] = useState(null)
  const [activeTab, setActiveTab] = useState('chapters')
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState('all')
  const [deleting, setDeleting] = useState(null)
  const [pendingChapters, setPendingChapters] = useState([])
  const [pendingLoading, setPendingLoading] = useState(false)
  const [actioningChapter, setActioningChapter] = useState(null)
  const [expandedPending, setExpandedPending] = useState(null)
  const [feedbackItems, setFeedbackItems] = useState([])
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [resolvingFeedback, setResolvingFeedback] = useState(null)
  const [caSearch,     setCaSearch]     = useState('')
  const [caStatus,     setCaStatus]     = useState('all')
  const [caExam,       setCaExam]       = useState('all')
  const [caCategory,   setCaCategory]   = useState('all')
  const [caPage,       setCaPage]       = useState(1)
  const navigate = useNavigate()
  const { articles, deleteArticle } = useCurrentAffairs({ adminMode: true })

  const isAuthed = Boolean(token) || user?.role === 'admin'

  const fetchData = useCallback(async (t) => {
    setLoading(true)
    try {
      const headers = { 'x-admin-token': t }
      const [chapRes, statsRes] = await Promise.all([
        fetch(`${BASE}/chapters`, { headers }),
        fetch(`${BASE}/stats`, { headers }),
      ])
      if (chapRes.status === 401) { setToken(''); sessionStorage.removeItem('admin_token'); setAuthError('Wrong password.'); setLoading(false); return }
      const chapData  = await chapRes.json().catch(() => [])
      const statsData = await statsRes.json().catch(() => null)
      setEntries(Array.isArray(chapData) ? chapData : [])
      setStats(statsData && !statsData.detail ? statsData : null)
    } catch { /* server offline */ }
    setLoading(false)
  }, [])

  useEffect(() => { if (isAuthed) fetchData(token) }, [isAuthed, token, fetchData])

  const loadPendingChapters = useCallback(async () => {
    if (!isAuthed) return
    setPendingLoading(true)
    const t = token || localStorage.getItem('studyhub_token')
    api.getPendingChapters(t)
      .then(data => setPendingChapters(Array.isArray(data) ? data : []))
      .catch(() => setPendingChapters([]))
      .finally(() => setPendingLoading(false))
  }, [isAuthed, token])

  useEffect(() => {
    if (activeTab === 'pending-chapters') loadPendingChapters()
  }, [activeTab, loadPendingChapters])

  const loadFeedback = useCallback(async () => {
    if (!isAuthed) return
    setFeedbackLoading(true)
    const t = token || localStorage.getItem('studyhub_token')
    api.getFeedback(t)
      .then(data => setFeedbackItems(Array.isArray(data) ? data : []))
      .catch(() => setFeedbackItems([]))
      .finally(() => setFeedbackLoading(false))
  }, [isAuthed, token])

  useEffect(() => {
    if (activeTab === 'feedback') loadFeedback()
  }, [activeTab, loadFeedback])

  const handleLogin = () => {
    if (!input.trim()) return
    setAuthError('')
    sessionStorage.setItem('admin_token', input.trim())
    setToken(input.trim())
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this chapter from community and activity log?')) return
    setDeleting(id)
    await fetch(`${BASE}/chapters/${id}`, { method: 'DELETE', headers: { 'x-admin-token': token } })
    setEntries(prev => prev.filter(e => e.chapterId !== id && e.id !== id))
    setDeleting(null)
  }

  const handleChapterAction = async (id, status) => {
    setActioningChapter(id)
    const t = token || localStorage.getItem('studyhub_token')
    api.updateChapterStatus(t, id, status)
      .then(() => setPendingChapters(prev => prev.filter(c => c.id !== id)))
      .catch(() => {})
      .finally(() => setActioningChapter(null))
  }

  const handleFeedbackResolve = async (id, currentStatus) => {
    setResolvingFeedback(id)
    const t = token || localStorage.getItem('studyhub_token')
    const newStatus = currentStatus === 'resolved' ? 'open' : 'resolved'
    api.updateFeedbackStatus(t, id, newStatus)
      .then(updated => setFeedbackItems(prev => prev.map(f => f.id === id ? updated : f)))
      .catch(() => {})
      .finally(() => setResolvingFeedback(null))
  }

  const handleFeedbackDelete = async (id) => {
    if (!window.confirm('Delete this feedback permanently?')) return
    const t = token || localStorage.getItem('studyhub_token')
    api.deleteFeedback(t, id)
      .then(() => setFeedbackItems(prev => prev.filter(f => f.id !== id)))
      .catch(() => {})
  }

  const caCategories = useMemo(() => [...new Set(articles.map(a => a.category).filter(Boolean))].sort(), [articles])

  const caFiltered = useMemo(() => {
    const q = caSearch.trim().toLowerCase()
    return [...articles]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .filter(a => {
        if (caStatus !== 'all' && a.status !== caStatus) return false
        if (caExam !== 'all' && a.examType !== caExam && !(caExam === 'Both' && a.examType === 'Both')) return false
        if (caCategory !== 'all' && a.category !== caCategory) return false
        if (q && !a.title.toLowerCase().includes(q) && !(a.category || '').toLowerCase().includes(q)) return false
        return true
      })
  }, [articles, caSearch, caStatus, caExam, caCategory])

  const caTotalPages = Math.max(1, Math.ceil(caFiltered.length / CA_PAGE_SIZE))
  const caSafePage   = Math.min(caPage, caTotalPages)
  const caPageSlice  = caFiltered.slice((caSafePage - 1) * CA_PAGE_SIZE, caSafePage * CA_PAGE_SIZE)
  const caReset      = () => setCaPage(1)

  if (!isAuthed) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', background: '#f8fafc' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '380px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
            <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '10px', padding: '8px', display: 'flex' }}>
              <Shield size={20} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>Admin Panel</h1>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Enter admin password to continue</p>
            </div>
          </div>
          <input
            type="password"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="Admin password"
            autoFocus
            style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '0.65rem 0.75rem', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', marginBottom: '0.75rem' }}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
          {authError && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{authError}</p>}
          <button
            onClick={handleLogin}
            style={{ width: '100%', padding: '0.7rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}
          >
            Sign In
          </button>
          <p style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#94a3b8', textAlign: 'center' }}>
            Default password: <code style={{ background: '#f1f5f9', padding: '1px 5px', borderRadius: '4px' }}>admin123</code> — set <code style={{ background: '#f1f5f9', padding: '1px 5px', borderRadius: '4px' }}>ADMIN_PASSWORD</code> in server <code>.env</code> to change.
          </p>
        </div>
      </div>
    )
  }

  const filtered = entries.filter(e => {
    if (filterAction !== 'all' && e.action !== filterAction) return false
    if (search) {
      const q = search.toLowerCase()
      return (e.title || '').toLowerCase().includes(q) ||
        (e.userName || '').toLowerCase().includes(q) ||
        (e.userId || '').toLowerCase().includes(q) ||
        subjectName(e.examId, e.subjectId).toLowerCase().includes(q)
    }
    return true
  })

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '10px', padding: '7px', display: 'flex' }}>
            <Shield size={18} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>Admin Panel</h1>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Manage content and view analytics</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => fetchData(token)} disabled={loading} style={{ padding: '0.5rem 0.9rem', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#475569' }}>
            <RefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
          <button onClick={() => { setToken(''); sessionStorage.removeItem('admin_token') }} style={{ padding: '0.5rem 0.9rem', border: '1px solid #fca5a5', borderRadius: '8px', background: 'white', cursor: 'pointer', fontSize: '0.82rem', color: '#dc2626' }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* Admin Tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.5rem', background: '#f1f5f9', borderRadius: '10px', padding: '4px', width: 'fit-content', flexWrap: 'wrap' }}>
        {[
          { id: 'chapters', label: 'Activity Log', icon: BookOpen },
          { id: 'pending-chapters', label: pendingChapters.length > 0 ? `Pending Chapters (${pendingChapters.length})` : 'Pending Chapters', icon: CheckCircle },
          { id: 'current-affairs', label: 'Current Affairs', icon: TrendingUp },
          { id: 'feedback', label: feedbackItems.filter(f => f.status === 'open').length > 0 ? `Feedback (${feedbackItems.filter(f => f.status === 'open').length})` : 'Feedback', icon: Flag },
          { id: 'analytics', label: 'Analytics', icon: BarChart2 },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ padding: '0.45rem 1rem', borderRadius: '8px', border: 'none', background: activeTab === tab.id ? 'white' : 'transparent', color: activeTab === tab.id ? '#4f46e5' : '#64748b', fontWeight: activeTab === tab.id ? 700 : 500, cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', boxShadow: activeTab === tab.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}>
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Pending Chapters Tab */}
      {activeTab === 'pending-chapters' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
              {pendingChapters.length} chapter{pendingChapters.length !== 1 ? 's' : ''} waiting for review
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => navigate('/admin/chapters/new')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
                <Plus size={14} /> Create Chapter
              </button>
              <button onClick={loadPendingChapters} disabled={pendingLoading} style={{ padding: '0.5rem 0.9rem', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#475569' }}>
                <RefreshCw size={14} style={{ animation: pendingLoading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
              </button>
            </div>
          </div>

          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
            {pendingLoading && (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>
            )}
            {!pendingLoading && pendingChapters.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                <CheckCircle size={32} style={{ opacity: 0.3, marginBottom: '0.75rem', display: 'block', margin: '0 auto 0.75rem' }} />
                <p style={{ fontSize: '0.875rem' }}>No chapters pending review.</p>
              </div>
            )}
            {pendingChapters.map((ch, i) => {
              const examLabel = EXAMS.find(e => e.id === ch.exam_id)?.name || ch.exam_id
              const subjectLabel = (() => {
                for (const exam of EXAMS) {
                  const sub = exam.data.subjects.find(s => s.id === ch.subject_id)
                  if (sub) return sub.name
                }
                return ch.subject_id
              })()
              const isActioning = actioningChapter === ch.id
              const isExp = expandedPending === ch.id
              return (
                <div key={ch.id} style={{ borderBottom: i < pendingChapters.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  {/* Summary row */}
                  <div
                    style={{ padding: '1rem 1.1rem', display: 'flex', gap: '1rem', alignItems: 'flex-start', cursor: 'pointer', transition: 'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    onClick={() => setExpandedPending(isExp ? null : ch.id)}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '3px' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.title}</span>
                        {isExp ? <ChevronUp size={14} color="#94a3b8" style={{ flexShrink: 0 }} /> : <ChevronDown size={14} color="#94a3b8" style={{ flexShrink: 0 }} />}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.78rem', color: '#64748b' }}>
                        <span>by <strong>{ch.author_name}</strong></span>
                        <span style={{ color: '#cbd5e1' }}>·</span>
                        <span>{examLabel} › {subjectLabel}</span>
                        <span style={{ color: '#cbd5e1' }}>·</span>
                        <span>{new Date(ch.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        {ch.key_points?.length > 0 && <span style={{ color: '#94a3b8' }}>· {ch.key_points.length} key points</span>}
                        {ch.content && <span style={{ color: '#94a3b8' }}>· {ch.content.length} chars</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => navigate(`/admin/chapters/${ch.id}/edit`, { state: { chapter: ch } })}
                        style={{ padding: '0.45rem 0.9rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem', color: '#6366f1', fontWeight: 600 }}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        onClick={() => handleChapterAction(ch.id, 'published')}
                        disabled={isActioning}
                        style={{ padding: '0.45rem 0.9rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', cursor: isActioning ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem', color: '#16a34a', fontWeight: 600 }}
                      >
                        <CheckCircle size={14} /> {isActioning ? '…' : 'Publish'}
                      </button>
                      <button
                        onClick={() => handleChapterAction(ch.id, 'rejected')}
                        disabled={isActioning}
                        style={{ padding: '0.45rem 0.9rem', background: 'white', border: '1px solid #fca5a5', borderRadius: '8px', cursor: isActioning ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem', color: '#dc2626', fontWeight: 600 }}
                      >
                        <XCircle size={14} /> {isActioning ? '…' : 'Reject'}
                      </button>
                    </div>
                  </div>

                  {/* Expanded detail */}
                  {isExp && (
                    <div style={{ padding: '0 1.1rem 1.1rem', background: '#fafbff', borderTop: '1px solid #f1f5f9' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: ch.content ? '1fr 1fr' : '1fr', gap: '1rem', marginTop: '0.75rem' }}>
                        {ch.key_points?.filter(k => k.trim()).length > 0 && (
                          <div>
                            <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>⭐ Key Points</h4>
                            <ul style={{ paddingLeft: '1.1rem', margin: 0 }}>
                              {ch.key_points.filter(k => k.trim()).map((kp, j) => (
                                <li key={j} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.25rem' }}>{kp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {ch.content && (
                          <div>
                            <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>📄 Content</h4>
                            <pre style={{ background: '#f1f5f9', borderRadius: '6px', padding: '0.65rem 0.8rem', fontSize: '0.78rem', color: '#374151', whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0, fontFamily: 'inherit', maxHeight: '200px', overflowY: 'auto' }}>
                              {ch.content.length > 500 ? ch.content.slice(0, 500) + '\n…' : ch.content}
                            </pre>
                          </div>
                        )}
                        {ch.previous_year_qs?.filter(q => q.trim()).length > 0 && (
                          <div style={{ gridColumn: '1 / -1' }}>
                            <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>📋 Previous Year Questions</h4>
                            {ch.previous_year_qs.filter(q => q.trim()).map((q, j) => (
                              <p key={j} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.25rem' }}>{j + 1}. {q}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Feedback Tab */}
      {activeTab === 'feedback' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
              {feedbackItems.filter(f => f.status === 'open').length} open · {feedbackItems.filter(f => f.status === 'resolved').length} resolved
            </span>
            <button onClick={loadFeedback} disabled={feedbackLoading} style={{ padding: '0.5rem 0.9rem', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#475569' }}>
              <RefreshCw size={14} style={{ animation: feedbackLoading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
            </button>
          </div>

          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
            {feedbackLoading && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>}
            {!feedbackLoading && feedbackItems.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                <Flag size={32} style={{ opacity: 0.3, marginBottom: '0.75rem', display: 'block', margin: '0 auto 0.75rem' }} />
                <p style={{ fontSize: '0.875rem' }}>No feedback submitted yet.</p>
              </div>
            )}
            {feedbackItems.map((fb, i) => {
              const isOpen = fb.status === 'open'
              const issueLabels = {
                incorrect_info: 'Incorrect information',
                outdated_content: 'Outdated content',
                missing_information: 'Missing information',
                typo_grammar: 'Typo / grammar',
                broken_formatting: 'Broken formatting',
                other: 'Other',
              }
              return (
                <div key={fb.id} style={{ borderBottom: i < feedbackItems.length - 1 ? '1px solid #f1f5f9' : 'none', padding: '1rem 1.1rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Chapter + location */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.875rem' }}>{fb.chapter_title}</span>
                      <span style={{ background: isOpen ? '#fef2f2' : '#f0fdf4', color: isOpen ? '#dc2626' : '#16a34a', fontSize: '0.68rem', fontWeight: 700, padding: '1px 7px', borderRadius: '999px' }}>
                        {isOpen ? 'OPEN' : 'RESOLVED'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span>{fb.exam_name || fb.exam_id} › {fb.subject_name || fb.subject_id}</span>
                      <span style={{ color: '#cbd5e1' }}>·</span>
                      <span style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: '999px', padding: '1px 7px', fontSize: '0.72rem', fontWeight: 600 }}>
                        {issueLabels[fb.issue_type] || fb.issue_type}
                      </span>
                      <span style={{ color: '#cbd5e1' }}>·</span>
                      <span>by <strong>{fb.user_name}</strong> ({fb.user_email})</span>
                      <span style={{ color: '#cbd5e1' }}>·</span>
                      <span>{new Date(fb.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#374151', background: '#f8fafc', borderRadius: '7px', padding: '0.55rem 0.75rem', lineHeight: 1.6 }}>
                      {fb.description}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0, flexDirection: 'column', alignItems: 'flex-end' }}>
                    <button
                      onClick={() => handleFeedbackResolve(fb.id, fb.status)}
                      disabled={resolvingFeedback === fb.id}
                      style={{ padding: '0.4rem 0.75rem', background: isOpen ? '#f0fdf4' : '#f8fafc', border: `1px solid ${isOpen ? '#bbf7d0' : '#e2e8f0'}`, borderRadius: '7px', cursor: 'pointer', fontSize: '0.78rem', color: isOpen ? '#16a34a' : '#64748b', fontWeight: 600, whiteSpace: 'nowrap' }}
                    >
                      {resolvingFeedback === fb.id ? '…' : isOpen ? '✓ Mark Resolved' : '↩ Reopen'}
                    </button>
                    <button
                      onClick={() => handleFeedbackDelete(fb.id)}
                      style={{ padding: '0.4rem 0.5rem', background: 'white', border: '1px solid #fca5a5', borderRadius: '7px', cursor: 'pointer', color: '#dc2626', display: 'flex', alignItems: 'center' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Current Affairs Tab */}
      {activeTab === 'current-affairs' && (
        <div>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
              {articles.length} total · {articles.filter(a => a.status === 'published').length} published · {articles.filter(a => a.status === 'draft').length} drafts
            </span>
            <button onClick={() => navigate('/admin/current-affairs/new')} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
              <Plus size={14} /> New Article
            </button>
          </div>

          {/* Search */}
          <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
            <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
            <input
              value={caSearch}
              onChange={e => { setCaSearch(e.target.value); caReset() }}
              placeholder="Search by title…"
              style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '0.55rem 2rem 0.55rem 2.2rem', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
            {caSearch && (
              <button onClick={() => { setCaSearch(''); caReset() }} style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: '2px' }}>
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter row */}
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.1rem', flexWrap: 'wrap' }}>
            {/* Status */}
            {[{ id: 'all', label: 'All' }, { id: 'published', label: '● Published' }, { id: 'draft', label: '○ Draft' }].map(f => (
              <button key={f.id} onClick={() => { setCaStatus(f.id); caReset() }} style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', border: '1.5px solid', borderColor: caStatus === f.id ? '#6366f1' : '#e2e8f0', background: caStatus === f.id ? '#6366f1' : 'white', color: caStatus === f.id ? 'white' : '#475569', fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer' }}>
                {f.label}
              </button>
            ))}
            <div style={{ width: '1px', background: '#e2e8f0', margin: '0 2px' }} />
            {/* Exam */}
            {[{ id: 'all', label: 'All Exams' }, { id: 'KAS', label: 'KAS' }, { id: 'UPSC', label: 'UPSC' }, { id: 'Both', label: 'Common' }].map(f => (
              <button key={f.id} onClick={() => { setCaExam(f.id); caReset() }} style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', border: '1.5px solid', borderColor: caExam === f.id ? '#0ea5e9' : '#e2e8f0', background: caExam === f.id ? '#0ea5e9' : 'white', color: caExam === f.id ? 'white' : '#475569', fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer' }}>
                {f.label}
              </button>
            ))}
            <div style={{ width: '1px', background: '#e2e8f0', margin: '0 2px' }} />
            {/* Category */}
            <select
              value={caCategory}
              onChange={e => { setCaCategory(e.target.value); caReset() }}
              style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', border: `1.5px solid ${caCategory !== 'all' ? '#8b5cf6' : '#e2e8f0'}`, background: caCategory !== 'all' ? '#8b5cf6' : 'white', color: caCategory !== 'all' ? 'white' : '#475569', fontSize: '0.78rem', cursor: 'pointer', outline: 'none' }}
            >
              <option value="all">All Topics</option>
              {caCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Results info */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              {caFiltered.length} article{caFiltered.length !== 1 ? 's' : ''} · page {caSafePage} of {caTotalPages}
            </span>
            {(caSearch || caStatus !== 'all' || caExam !== 'all' || caCategory !== 'all') && (
              <button onClick={() => { setCaSearch(''); setCaStatus('all'); setCaExam('all'); setCaCategory('all'); caReset() }} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '0.2rem 0.6rem', cursor: 'pointer', fontSize: '0.73rem', color: '#64748b' }}>
                <X size={11} /> Clear
              </button>
            )}
          </div>

          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
            {articles.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                <TrendingUp size={32} style={{ opacity: 0.3, marginBottom: '0.75rem', display: 'block', margin: '0 auto 0.75rem' }} />
                <p style={{ fontSize: '0.875rem' }}>No articles yet. Click "New Article" to create one.</p>
              </div>
            ) : caFiltered.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>No articles match these filters.</div>
            ) : (
              caPageSlice.map((article, i) => (
                <div key={article.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.1rem', borderBottom: i < caPageSlice.length - 1 ? '1px solid #f1f5f9' : 'none', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: article.status === 'published' ? '#10b981' : '#e2e8f0', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{article.title}</div>
                    <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '1px', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span>{article.date}</span>
                      <span style={{ color: '#e2e8f0' }}>·</span>
                      <span>{article.category}</span>
                      <span style={{ color: '#e2e8f0' }}>·</span>
                      <span>{article.examType}</span>
                    </div>
                  </div>
                  <span style={{ background: article.status === 'published' ? '#f0fdf4' : '#f8fafc', color: article.status === 'published' ? '#16a34a' : '#94a3b8', borderRadius: '999px', padding: '2px 8px', fontSize: '0.7rem', fontWeight: 600, flexShrink: 0 }}>
                    {article.status}
                  </span>
                  <button onClick={() => navigate(`/admin/current-affairs/${article.id}`)} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', color: '#6366f1', padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                    <Pencil size={12} /> Edit
                  </button>
                  <button onClick={() => { if (window.confirm('Delete this article?')) deleteArticle(article.id) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', padding: '4px', flexShrink: 0 }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {caTotalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
              <button onClick={() => setCaPage(p => Math.max(1, p - 1))} disabled={caSafePage === 1} style={{ minWidth: '32px', height: '32px', border: '1.5px solid #e2e8f0', borderRadius: '7px', background: 'white', cursor: caSafePage === 1 ? 'default' : 'pointer', color: caSafePage === 1 ? '#cbd5e1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: caTotalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === caTotalPages || Math.abs(p - caSafePage) <= 2)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('…')
                  acc.push(p); return acc
                }, [])
                .map((p, i) => p === '…'
                  ? <span key={`e${i}`} style={{ padding: '0 4px', color: '#94a3b8', fontSize: '0.82rem' }}>…</span>
                  : <button key={p} onClick={() => setCaPage(p)} style={{ minWidth: '32px', height: '32px', border: `1.5px solid ${p === caSafePage ? '#6366f1' : '#e2e8f0'}`, borderRadius: '7px', background: p === caSafePage ? '#6366f1' : 'white', color: p === caSafePage ? 'white' : '#475569', cursor: 'pointer', fontSize: '0.82rem', fontWeight: p === caSafePage ? 700 : 400, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{p}</button>
                )}
              <button onClick={() => setCaPage(p => Math.min(caTotalPages, p + 1))} disabled={caSafePage === caTotalPages} style={{ minWidth: '32px', height: '32px', border: '1.5px solid #e2e8f0', borderRadius: '7px', background: 'white', cursor: caSafePage === caTotalPages ? 'default' : 'pointer', color: caSafePage === caTotalPages ? '#cbd5e1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
          {caTotalPages > 1 && (
            <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
              {(caSafePage - 1) * CA_PAGE_SIZE + 1}–{Math.min(caSafePage * CA_PAGE_SIZE, caFiltered.length)} of {caFiltered.length}
            </div>
          )}
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div>
          {!GA_ID ? (
            <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '10px', display: 'flex' }}>
                  <BarChart2 size={20} color="#d97706" />
                </div>
                <div>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>Analytics Setup Required</h2>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Connect Google Analytics to track visitors</p>
                </div>
              </div>
              <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '1.25rem', marginBottom: '1.25rem' }}>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b', marginBottom: '0.75rem' }}>Setup Steps:</p>
                {[
                  { step: '1', text: 'Go to analytics.google.com and sign in with your Google account' },
                  { step: '2', text: 'Click "Start measuring" → Create a property → Choose "Web"' },
                  { step: '3', text: 'Enter your website URL: studyhubkas.in' },
                  { step: '4', text: 'Copy your Measurement ID (looks like G-XXXXXXXXXX)' },
                  { step: '5', text: 'In Vercel → your project → Settings → Environment Variables → Add: VITE_GA_ID = G-XXXXXXXXXX' },
                  { step: '6', text: 'Redeploy on Vercel → analytics will start tracking visitors automatically' },
                ].map(s => (
                  <div key={s.step} style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.6rem', alignItems: 'flex-start' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>{s.step}</div>
                    <p style={{ fontSize: '0.84rem', color: '#475569', lineHeight: 1.5 }}>{s.text}</p>
                  </div>
                ))}
              </div>
              <a href="https://analytics.google.com" target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                <button style={{ padding: '0.65rem 1.25rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ExternalLink size={15} /> Open Google Analytics
                </button>
              </a>
            </div>
          ) : (
            <div>
              {/* Quick links */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {[
                  { label: 'Realtime Users', desc: 'Who is on the site right now', url: `https://analytics.google.com/analytics/web/#/p${GA_ID}/realtime/overview`, color: '#10b981' },
                  { label: 'User Acquisition', desc: 'Where visitors come from', url: `https://analytics.google.com/analytics/web/#/p${GA_ID}/acquisition/overview`, color: '#6366f1' },
                  { label: 'Engagement', desc: 'Pages visited, session duration', url: `https://analytics.google.com/analytics/web/#/p${GA_ID}/engagement/overview`, color: '#f59e0b' },
                  { label: 'Retention', desc: 'How many users come back', url: `https://analytics.google.com/analytics/web/#/p${GA_ID}/retention/overview`, color: '#0ea5e9' },
                ].map(card => (
                  <a key={card.label} href={card.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                    <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem', cursor: 'pointer', transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = card.color; e.currentTarget.style.boxShadow = `0 2px 12px ${card.color}20` }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>{card.label}</span>
                        <ExternalLink size={13} color="#94a3b8" />
                      </div>
                      <p style={{ fontSize: '0.78rem', color: '#64748b' }}>{card.desc}</p>
                    </div>
                  </a>
                ))}
              </div>
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', flexShrink: 0, animation: 'pulse 2s infinite' }} />
                <p style={{ fontSize: '0.84rem', color: '#065f46' }}>Google Analytics is active. Tracking ID: <strong>{GA_ID}</strong></p>
                <a href="https://analytics.google.com" target="_blank" rel="noreferrer" style={{ marginLeft: 'auto', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: '#6366f1', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  Open Dashboard <ExternalLink size={12} />
                </a>
              </div>
              <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
            </div>
          )}
        </div>
      )}

      {activeTab === 'chapters' && (<>
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Submissions', value: stats.totalEntries, icon: FileText, color: '#6366f1' },
            { label: 'Unique Users', value: stats.uniqueUsers, icon: Users, color: '#0369a1' },
            { label: 'Community Shared', value: stats.communityShared, icon: TrendingUp, color: '#15803d' },
            { label: 'Chapters Created', value: (stats.byAction?.created || 0) + (stats.byAction?.updated || 0), icon: BookOpen, color: '#c2410c' },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: `${s.color}18`, borderRadius: '8px', padding: '8px', display: 'flex' }}>
                <s.icon size={16} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
          <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by title, user, subject…"
            style={{ width: '100%', paddingLeft: '2rem', paddingRight: '0.75rem', paddingTop: '0.55rem', paddingBottom: '0.55rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
          />
          {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={13} /></button>}
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {['all', 'created', 'updated', 'shared'].map(a => (
            <button key={a} onClick={() => setFilterAction(a)} style={{ padding: '0.4rem 0.75rem', borderRadius: '999px', border: '1px solid', borderColor: filterAction === a ? '#6366f1' : '#e2e8f0', background: filterAction === a ? '#6366f1' : 'white', color: filterAction === a ? 'white' : '#475569', fontSize: '0.8rem', cursor: 'pointer', fontWeight: filterAction === a ? 600 : 400 }}>
              {a === 'all' ? 'All' : a.charAt(0).toUpperCase() + a.slice(1)}
            </button>
          ))}
        </div>
        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{filtered.length} records</span>
      </div>

      {/* Table */}
      <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        {/* Header row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 80px 80px 110px 36px', gap: '0', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '0.65rem 1rem', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          <span>Chapter / User</span>
          <span>Subject</span>
          <span>Timestamp</span>
          <span>Action</span>
          <span>Content</span>
          <span>Key Points</span>
          <span></span>
        </div>

        {loading && (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
            <BookOpen size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
            <p style={{ fontSize: '0.875rem' }}>No chapter submissions yet.</p>
          </div>
        )}

        {filtered.map((entry, idx) => {
          const isExpanded = expanded === entry.id
          const ac = ACTION_COLORS[entry.action] || { bg: '#f1f5f9', text: '#475569' }
          return (
            <div key={entry.id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
              {/* Main row */}
              <div
                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 80px 80px 110px 36px', gap: '0', padding: '0.85rem 1rem', alignItems: 'center', cursor: 'pointer', transition: 'background 0.1s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                onClick={() => setExpanded(isExpanded ? null : entry.id)}
              >
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '220px' }}>{entry.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    <span style={{ fontWeight: 500 }}>{entry.userName}</span>
                    <span style={{ color: '#cbd5e1', margin: '0 4px' }}>·</span>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.68rem', color: '#94a3b8' }}>{entry.userId?.slice(0, 12)}</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#475569' }}>{subjectName(entry.examId, entry.subjectId)}</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{examName(entry.examId)}</div>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {new Date(entry.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{new Date(entry.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
                <div>
                  <span style={{ background: ac.bg, color: ac.text, borderRadius: '999px', padding: '2px 8px', fontSize: '0.72rem', fontWeight: 700 }}>
                    {entry.action}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {entry.contentLength > 0 ? `${entry.contentLength} chars` : <span style={{ color: '#cbd5e1' }}>—</span>}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {entry.keyPointsCount > 0 ? `${entry.keyPointsCount} points` : <span style={{ color: '#cbd5e1' }}>—</span>}
                  {entry.previousYearQs?.length > 0 && <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>{entry.previousYearQs.length} Q&A</div>}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  {isExpanded ? <ChevronUp size={15} color="#94a3b8" /> : <ChevronDown size={15} color="#94a3b8" />}
                </div>
              </div>

              {/* Expanded detail */}
              {isExpanded && (
                <div style={{ padding: '0 1rem 1rem 1rem', background: '#fafbff', borderTop: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {/* Key Points */}
                    {entry.keyPoints?.length > 0 && (
                      <div>
                        <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>⭐ Key Points</h4>
                        <ul style={{ paddingLeft: '1.1rem', margin: 0 }}>
                          {entry.keyPoints.filter(k => k.trim()).map((kp, i) => (
                            <li key={i} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.2rem' }}>{kp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* PYQs */}
                    {entry.previousYearQs?.length > 0 && (
                      <div>
                        <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>📋 Previous Year Questions</h4>
                        {entry.previousYearQs.filter(q => q.trim()).map((q, i) => (
                          <p key={i} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.2rem' }}>{i + 1}. {q}</p>
                        ))}
                      </div>
                    )}
                  </div>
                  {/* Content preview */}
                  {entry.contentPreview && (
                    <div style={{ marginTop: '0.75rem' }}>
                      <h4 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Content Preview</h4>
                      <pre style={{ background: '#f1f5f9', borderRadius: '6px', padding: '0.65rem 0.8rem', fontSize: '0.78rem', color: '#374151', whiteSpace: 'pre-wrap', wordBreak: 'break-word', margin: 0, fontFamily: 'inherit', maxHeight: '180px', overflowY: 'auto' }}>
                        {entry.contentPreview}{entry.contentLength > 300 ? '\n…' : ''}
                      </pre>
                    </div>
                  )}
                  {/* Admin actions */}
                  <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    {(entry.action === 'shared' || entry.isCommunity) && (
                      <button
                        onClick={() => handleDelete(entry.chapterId || entry.id)}
                        disabled={deleting === (entry.chapterId || entry.id)}
                        style={{ padding: '0.4rem 0.9rem', background: 'white', border: '1px solid #fca5a5', borderRadius: '7px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: '#dc2626' }}
                      >
                        <Trash2 size={13} /> {deleting === (entry.chapterId || entry.id) ? 'Removing…' : 'Remove from Community'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </>)}

      {/* Footer — Create Chapter button */}
      <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={() => navigate('/admin/chapters/new')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 700, boxShadow: '0 2px 12px rgba(99,102,241,0.3)' }}
        >
          <Plus size={16} /> Create New Chapter
        </button>
      </div>
    </div>
  )
}
