import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield, RefreshCw, Trash2, BookOpen, TrendingUp, FileText,
  Search, BarChart2, ExternalLink, Plus, Pencil, Users,
  CheckCircle, XCircle, Flag, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { EXAMS } from '../../data/kasContent'
import { API_BASE } from '../../config'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../api/studyhubApi'

const GA_ID = import.meta.env.VITE_GA_ID
const CA_PAGE_SIZE = 15

function StatusChip({ status }) {
  const map = {
    draft:          { bg: '#fef3c7', color: '#92400e', label: 'Draft' },
    pending:        { bg: '#dbeafe', color: '#1d4ed8', label: 'Pending' },
    published:      { bg: '#f0fdf4', color: '#15803d', label: 'Published' },
    pending_delete: { bg: '#fef2f2', color: '#dc2626', label: 'Pending Delete' },
    rejected:       { bg: '#f1f5f9', color: '#64748b', label: 'Rejected' },
  }
  const s = map[status] || { bg: '#f1f5f9', color: '#64748b', label: status }
  return (
    <span style={{ background: s.bg, color: s.color, borderRadius: '999px', padding: '2px 8px', fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
      {s.label}
    </span>
  )
}

function toSlug(name) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function AdminPanel() {
  const { user } = useAuth()
  const [token, setToken] = useState(() => sessionStorage.getItem('admin_token') || '')
  const [input, setInput] = useState('')
  const [authError, setAuthError] = useState('')
  const [activeTab, setActiveTab] = useState('pending')
  const navigate = useNavigate()

  // ── Pending Review ──────────────────────────────────────────────
  const [pendingReview, setPendingReview] = useState({ exams: [], subjects: [], chapters: [], articles: [], pyq: [] })
  const [pendingLoading, setPendingLoading] = useState(false)
  const [pendingError, setPendingError] = useState(false)
  const [actioningPending, setActioningPending] = useState(null)

  // ── Exams ────────────────────────────────────────────────────────
  const [dynExams, setDynExams] = useState([])
  const [examsLoading, setExamsLoading] = useState(false)
  const [examsOffline, setExamsOffline] = useState(false)
  const [savingExam, setSavingExam] = useState(false)
  const [deletingExam, setDeletingExam] = useState(null)
  const [editingExam, setEditingExam] = useState(null)
  const [editExamVal, setEditExamVal] = useState({ name: '', slug: '' })
  const [examForm, setExamForm] = useState({ name: '' })

  // ── Subjects ─────────────────────────────────────────────────────
  const [dynSubs, setDynSubs] = useState([])
  const [subsLoading, setSubsLoading] = useState(false)
  const [savingSub, setSavingSub] = useState(false)
  const [deletingSub, setDeletingSub] = useState(null)
  const [editingSub, setEditingSub] = useState(null)
  const [editSubVal, setEditSubVal] = useState({ name: '', slug: '' })
  const [subForm, setSubForm] = useState({ exam_id: 'kas', name: '' })
  const [subExamFilter, setSubExamFilter] = useState('all')

  // ── Chapters ─────────────────────────────────────────────────────
  const [allChapters, setAllChapters] = useState([])
  const [chaptersLoading, setChaptersLoading] = useState(false)
  const [deletingChapter, setDeletingChapter] = useState(null)
  const [chapSearch, setChapSearch] = useState('')
  const [chapStatusFilter, setChapStatusFilter] = useState('all')

  // ── Articles ─────────────────────────────────────────────────────
  const [allArticles, setAllArticles] = useState([])
  const [articlesLoading, setArticlesLoading] = useState(false)
  const [deletingArticle, setDeletingArticle] = useState(null)
  const [caSearch, setCaSearch]     = useState('')
  const [caStatus, setCaStatus]     = useState('all')
  const [caPage,   setCaPage]       = useState(1)

  // ── PYQ ──────────────────────────────────────────────────────────
  const [pyqPapers,   setPyqPapers]   = useState([])
  const [pyqLoading,  setPyqLoading]  = useState(false)
  const [deletingPyq, setDeletingPyq] = useState(null)
  const [savingPyq,   setSavingPyq]   = useState(false)
  const [editingPyq,  setEditingPyq]  = useState(null)
  const EMPTY_PYQ = { exam_id: 'kas', stage: 'prelims', year: '', name: '', lang: ['EN', 'KN'], source: 'kpsc', url: '', download: true, note: '' }
  const [pyqForm,     setPyqForm]     = useState(EMPTY_PYQ)
  const [editPyqForm, setEditPyqForm] = useState(EMPTY_PYQ)

  // ── Feedback ─────────────────────────────────────────────────────
  const [feedbackItems,     setFeedbackItems]     = useState([])
  const [feedbackLoading,   setFeedbackLoading]   = useState(false)
  const [resolvingFeedback, setResolvingFeedback] = useState(null)

  // ── Users ─────────────────────────────────────────────────────────
  const [allUsers,      setAllUsers]      = useState([])
  const [usersLoading,  setUsersLoading]  = useState(false)
  const [deletingUser,  setDeletingUser]  = useState(null)
  const [userSearch,    setUserSearch]    = useState('')

  const isAuthed = Boolean(token) || user?.role === 'admin'
  const jwt = useCallback(() => token || localStorage.getItem('studyhub_token'), [token])

  // ── Load functions ────────────────────────────────────────────────
  const loadPendingReview = useCallback(() => {
    if (!isAuthed) return
    setPendingLoading(true)
    setPendingError(false)
    api.getPendingReview(jwt())
      .then(d => { setPendingReview(d || { exams: [], subjects: [], chapters: [], articles: [], pyq: [] }); setPendingError(false) })
      .catch(() => setPendingError(true))
      .finally(() => setPendingLoading(false))
  }, [isAuthed, jwt])

  const loadDynExams = useCallback(() => {
    if (!isAuthed) return
    setExamsLoading(true)
    setExamsOffline(false)
    api.getAllDynamicExams(jwt())
      .then(d => setDynExams(Array.isArray(d) ? d : []))
      .catch(err => { if (err.message === 'Failed to fetch') setExamsOffline(true) })
      .finally(() => setExamsLoading(false))
  }, [isAuthed, jwt])

  const loadDynSubs = useCallback(() => {
    if (!isAuthed) return
    setSubsLoading(true)
    api.getAllDynamicSubjects(jwt())
      .then(d => setDynSubs(Array.isArray(d) ? d : []))
      .catch(() => setDynSubs([]))
      .finally(() => setSubsLoading(false))
  }, [isAuthed, jwt])

  const loadAllChapters = useCallback(() => {
    if (!isAuthed) return
    setChaptersLoading(true)
    api.getAllChapters(jwt())
      .then(d => setAllChapters(Array.isArray(d) ? d : []))
      .catch(() => setAllChapters([]))
      .finally(() => setChaptersLoading(false))
  }, [isAuthed, jwt])

  const loadAllArticles = useCallback(() => {
    if (!isAuthed) return
    setArticlesLoading(true)
    api.getAllArticles(jwt())
      .then(d => setAllArticles(Array.isArray(d) ? d : []))
      .catch(() => setAllArticles([]))
      .finally(() => setArticlesLoading(false))
  }, [isAuthed, jwt])

  const loadPYQPapers = useCallback(() => {
    if (!isAuthed) return
    setPyqLoading(true)
    api.getAllPYQPapers(jwt())
      .then(d => setPyqPapers(Array.isArray(d) ? d : []))
      .catch(() => setPyqPapers([]))
      .finally(() => setPyqLoading(false))
  }, [isAuthed, jwt])

  const loadFeedback = useCallback(() => {
    if (!isAuthed) return
    setFeedbackLoading(true)
    api.getFeedback(jwt())
      .then(d => setFeedbackItems(Array.isArray(d) ? d : []))
      .catch(() => setFeedbackItems([]))
      .finally(() => setFeedbackLoading(false))
  }, [isAuthed, jwt])

  useEffect(() => { if (activeTab === 'pending')   loadPendingReview() }, [activeTab, loadPendingReview])
  useEffect(() => { if (activeTab === 'exams')     loadDynExams()      }, [activeTab, loadDynExams])
  useEffect(() => { if (activeTab === 'subjects')  { loadDynExams(); loadDynSubs() } }, [activeTab, loadDynExams, loadDynSubs])
  useEffect(() => { if (activeTab === 'chapters')  loadAllChapters()   }, [activeTab, loadAllChapters])
  useEffect(() => { if (activeTab === 'articles')  loadAllArticles()   }, [activeTab, loadAllArticles])
  useEffect(() => { if (activeTab === 'pyq')       loadPYQPapers()     }, [activeTab, loadPYQPapers])
  useEffect(() => { if (activeTab === 'feedback')  loadFeedback()      }, [activeTab, loadFeedback])

  const loadUsers = useCallback(() => {
    if (!isAuthed) return
    setUsersLoading(true)
    api.getAllUsers(jwt())
      .then(data => setAllUsers(Array.isArray(data) ? data : []))
      .catch(() => setAllUsers([]))
      .finally(() => setUsersLoading(false))
  }, [isAuthed, jwt])

  useEffect(() => { if (activeTab === 'users') loadUsers() }, [activeTab, loadUsers])

  // ── Auth ──────────────────────────────────────────────────────────
  const handleLogin = () => {
    if (!input.trim()) return
    setAuthError('')
    sessionStorage.setItem('admin_token', input.trim())
    setToken(input.trim())
  }

  // ── Pending Review actions ────────────────────────────────────────
  const handlePendingAction = async (type, id, action) => {
    setActioningPending({ type, id })
    const t = jwt()
    try {
      if (action === 'publish') {
        if (type === 'exam')    await api.setDynamicExamStatus(t, id, 'published')
        else if (type === 'subject') await api.setDynamicSubjectStatus(t, id, 'published')
        else if (type === 'chapter') await api.setChapterStatus(t, id, 'published')
        else if (type === 'article') await api.setArticleStatus(t, id, 'published')
        else if (type === 'pyq')     await api.setPYQStatus(t, id, 'published')
      } else if (action === 'reject') {
        if (type === 'exam')    await api.setDynamicExamStatus(t, id, 'rejected')
        else if (type === 'subject') await api.setDynamicSubjectStatus(t, id, 'rejected')
        else if (type === 'chapter') await api.setChapterStatus(t, id, 'rejected')
        else if (type === 'article') await api.setArticleStatus(t, id, 'rejected')
        else if (type === 'pyq')     await api.setPYQStatus(t, id, 'rejected')
      } else if (action === 'confirm_delete') {
        if (type === 'exam')    await api.deleteDynamicExam(t, id)
        else if (type === 'subject') await api.deleteDynamicSubject(t, id)
        else if (type === 'chapter') await api.adminDeleteChapter(t, id)
        else if (type === 'article') await api.deleteArticle(t, id)
        else if (type === 'pyq')     await api.deletePYQPaper(t, id)
      } else if (action === 'cancel_delete') {
        if (type === 'exam')    await api.setDynamicExamStatus(t, id, 'published')
        else if (type === 'subject') await api.setDynamicSubjectStatus(t, id, 'published')
        else if (type === 'chapter') await api.setChapterStatus(t, id, 'published')
        else if (type === 'article') await api.setArticleStatus(t, id, 'published')
        else if (type === 'pyq')     await api.setPYQStatus(t, id, 'published')
      }
      setPendingReview(prev => ({
        exams:    type === 'exam'    ? prev.exams.filter(e    => e.id !== id) : prev.exams,
        subjects: type === 'subject' ? prev.subjects.filter(s => s.id !== id) : prev.subjects,
        chapters: type === 'chapter' ? prev.chapters.filter(c => c.id !== id) : prev.chapters,
        articles: type === 'article' ? prev.articles.filter(a => a.id !== id) : prev.articles,
        pyq:      type === 'pyq'    ? (prev.pyq || []).filter(p => p.id !== id) : (prev.pyq || []),
      }))
    } catch (err) {
      alert(err.message || 'Action failed')
    }
    setActioningPending(null)
  }

  // ── Exam CRUD ─────────────────────────────────────────────────────
  const handleExamCreate = (e) => {
    e.preventDefault()
    if (!examForm.name.trim()) return
    setSavingExam(true)
    api.createDynamicExam(jwt(), { name: examForm.name.trim(), slug: toSlug(examForm.name) })
      .then(exam => { setDynExams(prev => [...prev, exam]); setExamForm({ name: '' }) })
      .catch(err => alert(err.message === 'Failed to fetch' ? 'Backend is waking up — please wait ~30 seconds and try again.' : (err.message || 'Failed — slug may already exist')))
      .finally(() => setSavingExam(false))
  }

  const handleExamDelete = (id) => {
    const exam = dynExams.find(e => e.id === id)
    if (!exam) return
    const t = jwt()
    if (exam.status === 'published') {
      if (!window.confirm(`Mark "${exam.name}" for deletion? It will appear in Pending Review.`)) return
      setDeletingExam(id)
      api.setDynamicExamStatus(t, id, 'pending_delete')
        .then(() => setDynExams(prev => prev.map(e => e.id === id ? { ...e, status: 'pending_delete' } : e)))
        .catch(() => {})
        .finally(() => setDeletingExam(null))
    } else {
      if (!window.confirm(`Delete exam "${exam.name}"?`)) return
      setDeletingExam(id)
      api.deleteDynamicExam(t, id)
        .then(() => { setDynExams(prev => prev.filter(e => e.id !== id)); setDynSubs(prev => prev.filter(s => s.exam_id !== exam.slug)) })
        .catch(() => {})
        .finally(() => setDeletingExam(null))
    }
  }

  const startEditExam = (id) => {
    const exam = dynExams.find(e => e.id === id)
    setEditingExam(id)
    setEditExamVal({ name: exam.name, slug: exam.slug })
  }

  const saveEditExam = (id) => {
    setSavingExam(true)
    api.updateDynamicExam(jwt(), id, { name: editExamVal.name, slug: editExamVal.slug })
      .then(updated => { setDynExams(prev => prev.map(e => e.id === id ? updated : e)); setEditingExam(null) })
      .catch(err => alert(err.message || 'Update failed'))
      .finally(() => setSavingExam(false))
  }

  // ── Subject CRUD ──────────────────────────────────────────────────
  const handleSubCreate = (e) => {
    e.preventDefault()
    if (!subForm.name.trim() || !subForm.exam_id) return
    setSavingSub(true)
    api.createDynamicSubject(jwt(), { exam_id: subForm.exam_id, name: subForm.name.trim(), slug: toSlug(subForm.name) })
      .then(sub => { setDynSubs(prev => [...prev, sub]); setSubForm(prev => ({ ...prev, name: '' })) })
      .catch(err => alert(err.message === 'Failed to fetch' ? 'Backend is waking up — please wait ~30 seconds and try again.' : (err.message || 'Failed to create subject')))
      .finally(() => setSavingSub(false))
  }

  const handleSubDelete = (id) => {
    const sub = dynSubs.find(s => s.id === id)
    if (!sub) return
    const t = jwt()
    if (sub.status === 'published') {
      if (!window.confirm(`Mark "${sub.name}" for deletion?`)) return
      setDeletingSub(id)
      api.setDynamicSubjectStatus(t, id, 'pending_delete')
        .then(() => setDynSubs(prev => prev.map(s => s.id === id ? { ...s, status: 'pending_delete' } : s)))
        .catch(() => {})
        .finally(() => setDeletingSub(null))
    } else {
      if (!window.confirm(`Delete subject "${sub.name}"?`)) return
      setDeletingSub(id)
      api.deleteDynamicSubject(t, id)
        .then(() => setDynSubs(prev => prev.filter(s => s.id !== id)))
        .catch(() => {})
        .finally(() => setDeletingSub(null))
    }
  }

  const startEditSub = (id) => {
    const sub = dynSubs.find(s => s.id === id)
    setEditingSub(id)
    setEditSubVal({ name: sub.name, slug: sub.slug })
  }

  const saveEditSub = (id) => {
    setSavingSub(true)
    api.updateDynamicSubject(jwt(), id, { name: editSubVal.name, slug: editSubVal.slug })
      .then(updated => { setDynSubs(prev => prev.map(s => s.id === id ? updated : s)); setEditingSub(null) })
      .catch(err => alert(err.message || 'Update failed'))
      .finally(() => setSavingSub(false))
  }

  // ── Chapter delete ────────────────────────────────────────────────
  const handleChapterDelete = (id) => {
    const ch = allChapters.find(c => c.id === id)
    if (!ch) return
    const t = jwt()
    if (ch.status === 'published') {
      if (!window.confirm(`Mark "${ch.title}" for deletion?`)) return
      setDeletingChapter(id)
      api.setChapterStatus(t, id, 'pending_delete')
        .then(() => setAllChapters(prev => prev.map(c => c.id === id ? { ...c, status: 'pending_delete' } : c)))
        .catch(() => {})
        .finally(() => setDeletingChapter(null))
    } else {
      if (!window.confirm(`Delete chapter "${ch.title}"?`)) return
      setDeletingChapter(id)
      api.adminDeleteChapter(t, id)
        .then(() => setAllChapters(prev => prev.filter(c => c.id !== id)))
        .catch(() => {})
        .finally(() => setDeletingChapter(null))
    }
  }

  // ── Article delete ────────────────────────────────────────────────
  const handleArticleDelete = (id) => {
    const art = allArticles.find(a => a.id === id)
    if (!art) return
    const t = jwt()
    if (art.status === 'published') {
      if (!window.confirm(`Mark "${art.title}" for deletion?`)) return
      setDeletingArticle(id)
      api.setArticleStatus(t, id, 'pending_delete')
        .then(() => setAllArticles(prev => prev.map(a => a.id === id ? { ...a, status: 'pending_delete' } : a)))
        .catch(() => {})
        .finally(() => setDeletingArticle(null))
    } else {
      if (!window.confirm(`Delete article "${art.title}"?`)) return
      setDeletingArticle(id)
      api.deleteArticle(t, id)
        .then(() => setAllArticles(prev => prev.filter(a => a.id !== id)))
        .catch(() => {})
        .finally(() => setDeletingArticle(null))
    }
  }

  // ── PYQ handlers ──────────────────────────────────────────────────
  const handlePYQCreate = (e) => {
    e.preventDefault()
    if (!pyqForm.year.trim() || !pyqForm.name.trim() || !pyqForm.url.trim()) return
    setSavingPyq(true)
    api.createPYQPaper(jwt(), { ...pyqForm, note: pyqForm.note || null })
      .then(paper => { setPyqPapers(prev => [paper, ...prev]); setPyqForm(EMPTY_PYQ) })
      .catch(err => alert(err.message || 'Failed to save'))
      .finally(() => setSavingPyq(false))
  }

  const handlePYQEditStart = (p) => {
    setEditingPyq(p.id)
    setEditPyqForm({ exam_id: p.exam_id, stage: p.stage, year: p.year, name: p.name, lang: p.lang || ['EN', 'KN'], source: p.source, url: p.url, download: p.download, note: p.note || '' })
  }

  const handlePYQSaveEdit = (id) => {
    if (!editPyqForm.name.trim() || !editPyqForm.url.trim()) return
    api.updatePYQPaper(jwt(), id, editPyqForm)
      .then(updated => { setPyqPapers(prev => prev.map(p => p.id === id ? updated : p)); setEditingPyq(null) })
      .catch(err => alert(err.message || 'Failed'))
  }

  const handlePYQDelete = (id) => {
    const paper = pyqPapers.find(p => p.id === id)
    if (!paper) return
    if (paper.status === 'published') {
      if (!window.confirm(`Mark "${paper.name}" for deletion? It will appear in Pending Review for confirmation.`)) return
      setDeletingPyq(id)
      api.setPYQStatus(jwt(), id, 'pending_delete')
        .then(() => setPyqPapers(prev => prev.map(p => p.id === id ? { ...p, status: 'pending_delete' } : p)))
        .catch(() => {})
        .finally(() => setDeletingPyq(null))
    } else {
      if (!window.confirm('Delete this paper entry?')) return
      setDeletingPyq(id)
      api.deletePYQPaper(jwt(), id)
        .then(() => setPyqPapers(prev => prev.filter(p => p.id !== id)))
        .catch(() => {})
        .finally(() => setDeletingPyq(null))
    }
  }

  // ── Feedback handlers ─────────────────────────────────────────────
  const handleFeedbackResolve = (id, currentStatus) => {
    setResolvingFeedback(id)
    const newStatus = currentStatus === 'resolved' ? 'open' : 'resolved'
    api.updateFeedbackStatus(jwt(), id, newStatus)
      .then(updated => setFeedbackItems(prev => prev.map(f => f.id === id ? updated : f)))
      .catch(() => {})
      .finally(() => setResolvingFeedback(null))
  }

  const handleFeedbackDelete = (id) => {
    if (!window.confirm('Delete this feedback permanently?')) return
    api.deleteFeedback(jwt(), id)
      .then(() => setFeedbackItems(prev => prev.filter(f => f.id !== id)))
      .catch(() => {})
  }

  const handleUserDelete = (id, name) => {
    if (!window.confirm(`Delete user "${name}" and all their content (notes, chapters)? This cannot be undone.`)) return
    setDeletingUser(id)
    api.deleteUser(jwt(), id)
      .then(() => setAllUsers(prev => prev.filter(u => u.id !== id)))
      .catch(err => alert(err.message || 'Failed to delete user'))
      .finally(() => setDeletingUser(null))
  }

  // ── Derived state ─────────────────────────────────────────────────
  const pendingTotal = (pendingReview.exams?.length || 0) + (pendingReview.subjects?.length || 0) + (pendingReview.chapters?.length || 0) + (pendingReview.articles?.length || 0) + (pendingReview.pyq?.length || 0)

  const caFiltered = useMemo(() => {
    const q = caSearch.trim().toLowerCase()
    return allArticles.filter(a => {
      if (caStatus !== 'all' && a.status !== caStatus) return false
      if (q && !a.title.toLowerCase().includes(q) && !(a.category || '').toLowerCase().includes(q)) return false
      return true
    })
  }, [allArticles, caSearch, caStatus])
  const caTotalPages = Math.max(1, Math.ceil(caFiltered.length / CA_PAGE_SIZE))
  const caSafePage   = Math.min(caPage, caTotalPages)
  const caPageSlice  = caFiltered.slice((caSafePage - 1) * CA_PAGE_SIZE, caSafePage * CA_PAGE_SIZE)
  const caReset      = () => setCaPage(1)

  const filteredChapters = useMemo(() => {
    const q = chapSearch.trim().toLowerCase()
    return allChapters.filter(c => {
      if (chapStatusFilter !== 'all' && c.status !== chapStatusFilter) return false
      if (q && !c.title.toLowerCase().includes(q)) return false
      return true
    })
  }, [allChapters, chapSearch, chapStatusFilter])

  const filteredSubs = useMemo(
    () => subExamFilter === 'all' ? dynSubs : dynSubs.filter(s => s.exam_id === subExamFilter),
    [dynSubs, subExamFilter],
  )

  // ── Login gate ────────────────────────────────────────────────────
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
          <input type="password" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()} placeholder="Admin password" autoFocus
            style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '0.65rem 0.75rem', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', marginBottom: '0.75rem' }}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
          {authError && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{authError}</p>}
          <button onClick={handleLogin}
            style={{ width: '100%', padding: '0.7rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}>
            Sign In
          </button>
          <p style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#94a3b8', textAlign: 'center' }}>
            Default password: <code style={{ background: '#f1f5f9', padding: '1px 5px', borderRadius: '4px' }}>admin123</code> — set <code style={{ background: '#f1f5f9', padding: '1px 5px', borderRadius: '4px' }}>ADMIN_PASSWORD</code> in server <code>.env</code> to change.
          </p>
        </div>
      </div>
    )
  }

  // ── Shared styles ─────────────────────────────────────────────────
  const btnPrimary = (disabled) => ({
    padding: '0.5rem 1rem', background: disabled ? '#a5b4fc' : '#6366f1', color: 'white',
    border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.85rem',
    cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap',
  })
  const btnSecondary = {
    padding: '0.5rem 0.9rem', border: '1px solid #e2e8f0', borderRadius: '8px',
    background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#475569',
  }
  const inputStyle = {
    width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px',
    padding: '0.5rem 0.6rem', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box',
  }
  const labelStyle = { fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }
  const card = { background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '10px', padding: '7px', display: 'flex' }}>
            <Shield size={18} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>Admin Panel</h1>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Manage content and review pending changes</p>
          </div>
        </div>
        <button onClick={() => { setToken(''); sessionStorage.removeItem('admin_token') }}
          style={{ padding: '0.5rem 0.9rem', border: '1px solid #fca5a5', borderRadius: '8px', background: 'white', cursor: 'pointer', fontSize: '0.82rem', color: '#dc2626' }}>
          Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.5rem', background: '#f1f5f9', borderRadius: '10px', padding: '4px', flexWrap: 'wrap' }}>
        {[
          { id: 'pending',   label: pendingTotal > 0 ? `Pending Review (${pendingTotal})` : 'Pending Review', icon: CheckCircle },
          { id: 'exams',     label: 'Exams',          icon: BookOpen },
          { id: 'subjects',  label: 'Subjects',        icon: BookOpen },
          { id: 'chapters',  label: 'Chapters',        icon: FileText },
          { id: 'articles',  label: 'Current Affairs', icon: TrendingUp },
          { id: 'pyq',       label: 'PYQ Papers',      icon: FileText },
          { id: 'users',     label: 'Users',           icon: Users },
          { id: 'feedback',  label: feedbackItems.filter(f => f.status === 'open').length > 0 ? `Feedback (${feedbackItems.filter(f => f.status === 'open').length})` : 'Feedback', icon: Flag },
          { id: 'analytics', label: 'Analytics',       icon: BarChart2 },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{ padding: '0.45rem 1rem', borderRadius: '8px', border: 'none', background: activeTab === tab.id ? 'white' : 'transparent', color: activeTab === tab.id ? '#4f46e5' : '#64748b', fontWeight: activeTab === tab.id ? 700 : 500, cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', boxShadow: activeTab === tab.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}>
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      {/* ─────────────── PENDING REVIEW ─────────────── */}
      {activeTab === 'pending' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{pendingTotal} item{pendingTotal !== 1 ? 's' : ''} awaiting review</span>
            <button onClick={loadPendingReview} disabled={pendingLoading} style={btnSecondary}>
              <RefreshCw size={14} style={{ animation: pendingLoading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
            </button>
          </div>

          {pendingLoading && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>}

          {!pendingLoading && pendingError && (
            <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '8px', padding: '0.9rem 1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <span style={{ fontSize: '0.85rem', color: '#92400e' }}>Backend is waking up. Please wait ~30 seconds and retry.</span>
              <button onClick={loadPendingReview} style={{ padding: '0.3rem 0.8rem', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>Retry</button>
            </div>
          )}

          {!pendingLoading && !pendingError && pendingTotal === 0 && (
            <div style={{ ...card, padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
              <CheckCircle size={32} style={{ opacity: 0.3, display: 'block', margin: '0 auto 0.75rem' }} />
              <p style={{ fontSize: '0.875rem' }}>All caught up! No items pending review.</p>
            </div>
          )}

          {[
            { key: 'exams',    type: 'exam',    label: 'Exams',          items: pendingReview.exams,    getTitle: e => e.name,  getSub: e => `slug: ${e.slug}` },
            { key: 'subjects', type: 'subject', label: 'Subjects',        items: pendingReview.subjects, getTitle: s => s.name,  getSub: s => `${s.exam_id} · slug: ${s.slug}` },
            { key: 'chapters', type: 'chapter', label: 'Chapters',        items: pendingReview.chapters, getTitle: c => c.title, getSub: c => `by ${c.author_name}` },
            { key: 'articles', type: 'article', label: 'Current Affairs', items: pendingReview.articles, getTitle: a => a.title, getSub: a => `${a.date || ''} · ${a.category || ''}` },
            { key: 'pyq',      type: 'pyq',     label: 'PYQ Papers',      items: pendingReview.pyq || [], getTitle: p => p.name,  getSub: p => `${p.exam_id?.toUpperCase()} · ${p.stage} · ${p.year}` },
          ].filter(s => s.items.length > 0).map(section => (
            <div key={section.key} style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{section.label}</h3>
              <div style={card}>
                {section.items.map((item, i) => {
                  const isActioning = actioningPending?.type === section.type && actioningPending?.id === item.id
                  const isPendingDelete = item.status === 'pending_delete'
                  return (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1.1rem', borderBottom: i < section.items.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{section.getTitle(item)}</div>
                        <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '1px' }}>
                          {section.getSub(item)} · {new Date(item.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                      <StatusChip status={item.status} />
                      {isPendingDelete ? (
                        <>
                          <button onClick={() => handlePendingAction(section.type, item.id, 'confirm_delete')} disabled={isActioning}
                            style={{ padding: '0.4rem 0.75rem', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '7px', cursor: isActioning ? 'not-allowed' : 'pointer', fontSize: '0.78rem', color: '#dc2626', fontWeight: 600, whiteSpace: 'nowrap' }}>
                            {isActioning ? '…' : 'Confirm Delete'}
                          </button>
                          <button onClick={() => handlePendingAction(section.type, item.id, 'cancel_delete')} disabled={isActioning}
                            style={{ padding: '0.4rem 0.75rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '7px', cursor: isActioning ? 'not-allowed' : 'pointer', fontSize: '0.78rem', color: '#64748b', fontWeight: 600, whiteSpace: 'nowrap' }}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => handlePendingAction(section.type, item.id, 'publish')} disabled={isActioning}
                            style={{ padding: '0.4rem 0.75rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '7px', cursor: isActioning ? 'not-allowed' : 'pointer', fontSize: '0.78rem', color: '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <CheckCircle size={12} /> {isActioning ? '…' : 'Publish'}
                          </button>
                          <button onClick={() => handlePendingAction(section.type, item.id, 'reject')} disabled={isActioning}
                            style={{ padding: '0.4rem 0.75rem', background: 'white', border: '1px solid #fca5a5', borderRadius: '7px', cursor: isActioning ? 'not-allowed' : 'pointer', fontSize: '0.78rem', color: '#dc2626', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <XCircle size={12} /> {isActioning ? '…' : 'Reject'}
                          </button>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─────────────── EXAMS ─────────────── */}
      {activeTab === 'exams' && (
        <div>
          {examsOffline && (
            <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '10px', padding: '0.75rem 1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.84rem', color: '#92400e' }}>Backend is waking up (Render free tier sleeps after 15 min of inactivity). Please wait ~30 seconds…</span>
              <button onClick={loadDynExams} style={{ padding: '0.35rem 0.8rem', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '7px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>Retry</button>
            </div>
          )}
          <div style={{ ...card, padding: '1.25rem', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem' }}>Add New Exam</h3>
            <form onSubmit={handleExamCreate} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={labelStyle}>Exam Name *</label>
                <input value={examForm.name} onChange={e => setExamForm({ name: e.target.value })}
                  placeholder="e.g. Banking, SSC, Railway" required style={inputStyle} />
                {examForm.name && <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.3rem' }}>Slug: <strong>{toSlug(examForm.name)}</strong></p>}
              </div>
              <button type="submit" disabled={savingExam} style={btnPrimary(savingExam)}>
                <Plus size={14} /> {savingExam ? 'Saving…' : 'Create Exam'}
              </button>
            </form>
          </div>

          <div style={card}>
            <div style={{ padding: '0.75rem 1.1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569' }}>All Exams ({dynExams.length})</span>
              <button onClick={loadDynExams} disabled={examsLoading} style={{ ...btnSecondary, padding: '0.3rem 0.6rem' }}>
                <RefreshCw size={12} style={{ animation: examsLoading ? 'spin 1s linear infinite' : 'none' }} />
              </button>
            </div>
            {examsLoading && <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>Loading…</div>}
            {!examsLoading && dynExams.length === 0 && <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No exams added yet.</div>}
            {dynExams.map((ex, i) => (
              <div key={ex.id} style={{ borderBottom: i < dynExams.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                {editingExam === ex.id ? (
                  <div style={{ padding: '0.75rem 1.1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', background: '#fafbff', flexWrap: 'wrap' }}>
                    <input value={editExamVal.name} onChange={e => setEditExamVal(v => ({ ...v, name: e.target.value }))}
                      style={{ flex: 1, minWidth: '120px', border: '1.5px solid #6366f1', borderRadius: '7px', padding: '0.4rem 0.6rem', fontSize: '0.875rem', outline: 'none' }} />
                    <input value={editExamVal.slug} onChange={e => setEditExamVal(v => ({ ...v, slug: e.target.value }))}
                      placeholder="slug" style={{ width: '130px', border: '1.5px solid #e2e8f0', borderRadius: '7px', padding: '0.4rem 0.6rem', fontSize: '0.78rem', outline: 'none' }} />
                    <button onClick={() => saveEditExam(ex.id)} disabled={savingExam}
                      style={{ padding: '0.4rem 0.8rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '7px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                      {savingExam ? '…' : 'Save'}
                    </button>
                    <button onClick={() => setEditingExam(null)}
                      style={{ padding: '0.4rem 0.6rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '7px', fontSize: '0.8rem', cursor: 'pointer', color: '#64748b' }}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.1rem' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>{ex.name}</div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>slug: {ex.slug} · {dynSubs.filter(s => s.exam_id === ex.slug).length} subject(s)</div>
                    </div>
                    <StatusChip status={ex.status} />
                    <button onClick={() => startEditExam(ex.id)}
                      style={{ padding: '0.35rem 0.65rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '7px', cursor: 'pointer', fontSize: '0.78rem', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Pencil size={12} /> Edit
                    </button>
                    <button onClick={() => handleExamDelete(ex.id)} disabled={deletingExam === ex.id}
                      style={{ padding: '0.35rem 0.65rem', background: 'white', border: `1px solid ${ex.status === 'published' ? '#e2e8f0' : '#fca5a5'}`, borderRadius: '7px', color: ex.status === 'published' ? '#64748b' : '#dc2626', cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                      <Trash2 size={12} /> {deletingExam === ex.id ? '…' : ex.status === 'published' ? 'Request Delete' : 'Delete'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─────────────── SUBJECTS ─────────────── */}
      {activeTab === 'subjects' && (
        <div>
          <div style={{ ...card, padding: '1.25rem', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem' }}>Add Subject / Category</h3>
            <form onSubmit={handleSubCreate}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>Exam *</label>
                  <select value={subForm.exam_id} onChange={e => setSubForm(p => ({ ...p, exam_id: e.target.value }))}
                    style={{ ...inputStyle, padding: '0.5rem 0.6rem' }}>
                    <optgroup label="Built-in exams">
                      <option value="kas">KAS (Karnataka)</option>
                      <option value="ias">IAS / UPSC</option>
                    </optgroup>
                    {dynExams.filter(e => e.status === 'published').length > 0 && (
                      <optgroup label="Custom exams">
                        {dynExams.filter(e => e.status === 'published').map(ex => <option key={ex.id} value={ex.slug}>{ex.name}</option>)}
                      </optgroup>
                    )}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Subject / Category Name *</label>
                  <input value={subForm.name} onChange={e => setSubForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. General Awareness, Quantitative Aptitude" required style={inputStyle} />
                  {subForm.name && <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.3rem' }}>Slug: <strong>{toSlug(subForm.name)}</strong></p>}
                </div>
              </div>
              <button type="submit" disabled={savingSub} style={btnPrimary(savingSub)}>
                <Plus size={14} /> {savingSub ? 'Saving…' : 'Add Subject'}
              </button>
            </form>
          </div>

          <div style={card}>
            <div style={{ padding: '0.75rem 1.1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', flex: 1 }}>All Subjects ({filteredSubs.length})</span>
              <select value={subExamFilter} onChange={e => setSubExamFilter(e.target.value)}
                style={{ border: '1px solid #e2e8f0', borderRadius: '7px', padding: '0.3rem 0.5rem', fontSize: '0.78rem', outline: 'none' }}>
                <option value="all">All exams</option>
                <option value="kas">KAS</option>
                <option value="ias">IAS</option>
                {dynExams.map(ex => <option key={ex.id} value={ex.slug}>{ex.name}</option>)}
              </select>
              <button onClick={loadDynSubs} disabled={subsLoading} style={{ ...btnSecondary, padding: '0.3rem 0.6rem' }}>
                <RefreshCw size={12} style={{ animation: subsLoading ? 'spin 1s linear infinite' : 'none' }} />
              </button>
            </div>
            {subsLoading && <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>Loading…</div>}
            {!subsLoading && filteredSubs.length === 0 && <div style={{ padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No subjects added yet.</div>}
            {filteredSubs.map((sub, i) => {
              const examLabel = ['kas', 'ias'].includes(sub.exam_id) ? sub.exam_id.toUpperCase() : (dynExams.find(e => e.slug === sub.exam_id)?.name || sub.exam_id)
              return (
                <div key={sub.id} style={{ borderBottom: i < filteredSubs.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  {editingSub === sub.id ? (
                    <div style={{ padding: '0.75rem 1.1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', background: '#fafbff', flexWrap: 'wrap' }}>
                      <input value={editSubVal.name} onChange={e => setEditSubVal(v => ({ ...v, name: e.target.value }))}
                        style={{ flex: 1, minWidth: '120px', border: '1.5px solid #6366f1', borderRadius: '7px', padding: '0.4rem 0.6rem', fontSize: '0.875rem', outline: 'none' }} />
                      <input value={editSubVal.slug} onChange={e => setEditSubVal(v => ({ ...v, slug: e.target.value }))}
                        placeholder="slug" style={{ width: '120px', border: '1.5px solid #e2e8f0', borderRadius: '7px', padding: '0.4rem 0.6rem', fontSize: '0.78rem', outline: 'none' }} />
                      <button onClick={() => saveEditSub(sub.id)} disabled={savingSub}
                        style={{ padding: '0.4rem 0.8rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '7px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                        {savingSub ? '…' : 'Save'}
                      </button>
                      <button onClick={() => setEditingSub(null)}
                        style={{ padding: '0.4rem 0.6rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '7px', fontSize: '0.8rem', cursor: 'pointer', color: '#64748b' }}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.1rem' }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>{sub.name}</div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{examLabel} · slug: {sub.slug}</div>
                      </div>
                      <StatusChip status={sub.status} />
                      <button onClick={() => startEditSub(sub.id)}
                        style={{ padding: '0.35rem 0.65rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '7px', cursor: 'pointer', fontSize: '0.78rem', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Pencil size={12} /> Edit
                      </button>
                      <button onClick={() => handleSubDelete(sub.id)} disabled={deletingSub === sub.id}
                        style={{ padding: '0.35rem 0.65rem', background: 'white', border: `1px solid ${sub.status === 'published' ? '#e2e8f0' : '#fca5a5'}`, borderRadius: '7px', color: sub.status === 'published' ? '#64748b' : '#dc2626', cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                        <Trash2 size={12} /> {deletingSub === sub.id ? '…' : sub.status === 'published' ? 'Request Delete' : 'Delete'}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ─────────────── CHAPTERS ─────────────── */}
      {activeTab === 'chapters' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
              {allChapters.length} total · {allChapters.filter(c => c.status === 'published').length} published · {allChapters.filter(c => c.status === 'draft').length} drafts
            </span>
            <button onClick={() => navigate('/admin/chapters/new')} style={btnPrimary(false)}>
              <Plus size={14} /> Create Chapter
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input value={chapSearch} onChange={e => setChapSearch(e.target.value)} placeholder="Search chapters…"
                style={{ ...inputStyle, paddingLeft: '2rem', paddingRight: '0.75rem' }} />
            </div>
            <select value={chapStatusFilter} onChange={e => setChapStatusFilter(e.target.value)}
              style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.5rem 0.75rem', fontSize: '0.85rem', outline: 'none' }}>
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="published">Published</option>
              <option value="pending_delete">Pending Delete</option>
              <option value="rejected">Rejected</option>
            </select>
            <button onClick={loadAllChapters} disabled={chaptersLoading} style={btnSecondary}>
              <RefreshCw size={14} style={{ animation: chaptersLoading ? 'spin 1s linear infinite' : 'none' }} />
            </button>
          </div>

          <div style={card}>
            {chaptersLoading && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>}
            {!chaptersLoading && filteredChapters.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>No chapters found.</div>
            )}
            {filteredChapters.map((ch, i) => (
              <div key={ch.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1.1rem', borderBottom: i < filteredChapters.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.title}</div>
                  <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '1px' }}>
                    by {ch.author_name} · {new Date(ch.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                </div>
                <StatusChip status={ch.status} />
                <button onClick={() => navigate(`/admin/chapters/${ch.id}/edit`, { state: { chapter: ch } })}
                  style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', color: '#6366f1', padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                  <Pencil size={12} /> Edit
                </button>
                <button onClick={() => handleChapterDelete(ch.id)} disabled={deletingChapter === ch.id}
                  style={{ background: 'none', border: `1px solid ${ch.status === 'published' ? '#e2e8f0' : '#fca5a5'}`, borderRadius: '6px', cursor: 'pointer', color: ch.status === 'published' ? '#64748b' : '#dc2626', padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                  <Trash2 size={12} /> {deletingChapter === ch.id ? '…' : ch.status === 'published' ? 'Request Delete' : 'Delete'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─────────────── CURRENT AFFAIRS ─────────────── */}
      {activeTab === 'articles' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
              {allArticles.length} total · {allArticles.filter(a => a.status === 'published').length} published · {allArticles.filter(a => a.status === 'draft').length} drafts
            </span>
            <button onClick={() => navigate('/admin/current-affairs/new')} style={btnPrimary(false)}>
              <Plus size={14} /> New Article
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input value={caSearch} onChange={e => { setCaSearch(e.target.value); caReset() }} placeholder="Search articles…"
                style={{ ...inputStyle, paddingLeft: '2rem', paddingRight: '0.75rem' }} />
            </div>
            {[{ val: 'all', label: 'All' }, { val: 'draft', label: 'Draft' }, { val: 'published', label: 'Published' }, { val: 'pending_delete', label: 'Pending Delete' }].map(opt => (
              <button key={opt.val} onClick={() => { setCaStatus(opt.val); caReset() }}
                style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', border: `1.5px solid ${caStatus === opt.val ? '#6366f1' : '#e2e8f0'}`, background: caStatus === opt.val ? '#6366f1' : 'white', color: caStatus === opt.val ? 'white' : '#475569', fontSize: '0.78rem', cursor: 'pointer', outline: 'none' }}>
                {opt.label}
              </button>
            ))}
            <button onClick={loadAllArticles} disabled={articlesLoading} style={{ ...btnSecondary, padding: '0.3rem 0.6rem' }}>
              <RefreshCw size={12} style={{ animation: articlesLoading ? 'spin 1s linear infinite' : 'none' }} />
            </button>
          </div>

          <div style={card}>
            {articlesLoading && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>}
            {!articlesLoading && allArticles.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                <TrendingUp size={32} style={{ opacity: 0.3, display: 'block', margin: '0 auto 0.75rem' }} />
                <p style={{ fontSize: '0.875rem' }}>No articles yet. Click "New Article" to create one.</p>
              </div>
            )}
            {!articlesLoading && allArticles.length > 0 && caFiltered.length === 0 && (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>No articles match these filters.</div>
            )}
            {caPageSlice.map((article, i) => (
              <div key={article.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1.1rem', borderBottom: i < caPageSlice.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{article.title}</div>
                  <div style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '1px', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span>{article.date}</span>
                    <span style={{ color: '#e2e8f0' }}>·</span>
                    <span>{article.category}</span>
                    <span style={{ color: '#e2e8f0' }}>·</span>
                    <span>{article.exam_type}</span>
                  </div>
                </div>
                <StatusChip status={article.status} />
                <button onClick={() => navigate(`/admin/current-affairs/${article.id}`)}
                  style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', color: '#6366f1', padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                  <Pencil size={12} /> Edit
                </button>
                <button onClick={() => handleArticleDelete(article.id)} disabled={deletingArticle === article.id}
                  style={{ background: 'none', border: `1px solid ${article.status === 'published' ? '#e2e8f0' : '#fca5a5'}`, borderRadius: '6px', cursor: 'pointer', color: article.status === 'published' ? '#64748b' : '#dc2626', padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                  <Trash2 size={12} /> {deletingArticle === article.id ? '…' : article.status === 'published' ? 'Request Delete' : 'Delete'}
                </button>
              </div>
            ))}
          </div>

          {caTotalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
              <button onClick={() => setCaPage(p => Math.max(1, p - 1))} disabled={caSafePage === 1}
                style={{ minWidth: '32px', height: '32px', border: '1.5px solid #e2e8f0', borderRadius: '7px', background: 'white', cursor: caSafePage === 1 ? 'default' : 'pointer', color: caSafePage === 1 ? '#cbd5e1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: caTotalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === caTotalPages || Math.abs(p - caSafePage) <= 2)
                .reduce((acc, p, idx, arr) => { if (idx > 0 && p - arr[idx - 1] > 1) acc.push('…'); acc.push(p); return acc }, [])
                .map((p, i) => p === '…'
                  ? <span key={`e${i}`} style={{ padding: '0 4px', color: '#94a3b8', fontSize: '0.82rem' }}>…</span>
                  : <button key={p} onClick={() => setCaPage(p)} style={{ minWidth: '32px', height: '32px', border: `1.5px solid ${p === caSafePage ? '#6366f1' : '#e2e8f0'}`, borderRadius: '7px', background: p === caSafePage ? '#6366f1' : 'white', color: p === caSafePage ? 'white' : '#475569', cursor: 'pointer', fontSize: '0.82rem', fontWeight: p === caSafePage ? 700 : 400, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{p}</button>
                )}
              <button onClick={() => setCaPage(p => Math.min(caTotalPages, p + 1))} disabled={caSafePage === caTotalPages}
                style={{ minWidth: '32px', height: '32px', border: '1.5px solid #e2e8f0', borderRadius: '7px', background: 'white', cursor: caSafePage === caTotalPages ? 'default' : 'pointer', color: caSafePage === caTotalPages ? '#cbd5e1' : '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ─────────────── PYQ PAPERS ─────────────── */}
      {activeTab === 'pyq' && (
        <div>
          <div style={{ ...card, padding: '1.25rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem' }}>Add Question Paper</h3>
            <form onSubmit={handlePYQCreate}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>Exam</label>
                  <select value={pyqForm.exam_id} onChange={e => setPyqForm(p => ({ ...p, exam_id: e.target.value }))}
                    style={{ ...inputStyle, padding: '0.5rem 0.6rem' }}>
                    <option value="kas">KAS</option>
                    <option value="ias">IAS / UPSC</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Stage</label>
                  <select value={pyqForm.stage} onChange={e => setPyqForm(p => ({ ...p, stage: e.target.value }))}
                    style={{ ...inputStyle, padding: '0.5rem 0.6rem' }}>
                    <option value="prelims">Prelims</option>
                    <option value="mains">Mains</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Year *</label>
                  <input value={pyqForm.year} onChange={e => setPyqForm(p => ({ ...p, year: e.target.value }))}
                    placeholder="e.g. 2024" required style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Source</label>
                  <select value={pyqForm.source} onChange={e => setPyqForm(p => ({ ...p, source: e.target.value }))}
                    style={{ ...inputStyle, padding: '0.5rem 0.6rem' }}>
                    <option value="kpsc">KPSC Official</option>
                    <option value="archive">Archive (KPSC)</option>
                    <option value="pyqsathi">PYQSathi</option>
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>Paper Name *</label>
                <input value={pyqForm.name} onChange={e => setPyqForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Paper I – General Studies" required style={inputStyle} />
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>PDF / Page URL *</label>
                <input value={pyqForm.url} onChange={e => setPyqForm(p => ({ ...p, url: e.target.value }))}
                  placeholder="https://…" required type="url" style={inputStyle} />
              </div>
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, marginRight: '0.5rem' }}>Languages:</span>
                  {['EN', 'KN'].map(l => (
                    <label key={l} style={{ marginRight: '0.75rem', fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <input type="checkbox" checked={pyqForm.lang.includes(l)}
                        onChange={e => setPyqForm(p => ({ ...p, lang: e.target.checked ? [...p.lang, l] : p.lang.filter(x => x !== l) }))} />
                      {l}
                    </label>
                  ))}
                </div>
                <label style={{ fontSize: '0.85rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input type="checkbox" checked={pyqForm.download}
                    onChange={e => setPyqForm(p => ({ ...p, download: e.target.checked }))} />
                  Direct PDF download (via proxy)
                </label>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}>Note (optional)</label>
                <input value={pyqForm.note} onChange={e => setPyqForm(p => ({ ...p, note: e.target.value }))}
                  placeholder="e.g. Official PDF not yet uploaded" style={inputStyle} />
              </div>
              <button type="submit" disabled={savingPyq} style={btnPrimary(savingPyq)}>
                <Plus size={15} /> {savingPyq ? 'Saving…' : 'Add Paper'}
              </button>
            </form>
          </div>
          <div style={card}>
            {pyqLoading && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>}
            {!pyqLoading && pyqPapers.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>No papers added yet.</div>
            )}
            {pyqPapers.map((p, i) => (
              <div key={p.id} style={{ borderBottom: i < pyqPapers.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                {editingPyq === p.id ? (
                  <div style={{ padding: '0.85rem 1.1rem', background: '#fafbff' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.6rem', marginBottom: '0.6rem' }}>
                      <div>
                        <label style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Exam</label>
                        <select value={editPyqForm.exam_id} onChange={e => setEditPyqForm(f => ({ ...f, exam_id: e.target.value }))}
                          style={{ width: '100%', border: '1.5px solid #6366f1', borderRadius: '7px', padding: '0.4rem 0.5rem', fontSize: '0.82rem', outline: 'none' }}>
                          <option value="kas">KAS</option>
                          <option value="ias">IAS / UPSC</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Stage</label>
                        <select value={editPyqForm.stage} onChange={e => setEditPyqForm(f => ({ ...f, stage: e.target.value }))}
                          style={{ width: '100%', border: '1.5px solid #6366f1', borderRadius: '7px', padding: '0.4rem 0.5rem', fontSize: '0.82rem', outline: 'none' }}>
                          <option value="prelims">Prelims</option>
                          <option value="mains">Mains</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Year</label>
                        <input value={editPyqForm.year} onChange={e => setEditPyqForm(f => ({ ...f, year: e.target.value }))}
                          style={{ width: '100%', border: '1.5px solid #6366f1', borderRadius: '7px', padding: '0.4rem 0.5rem', fontSize: '0.82rem', outline: 'none', boxSizing: 'border-box' }} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Source</label>
                        <select value={editPyqForm.source} onChange={e => setEditPyqForm(f => ({ ...f, source: e.target.value }))}
                          style={{ width: '100%', border: '1.5px solid #6366f1', borderRadius: '7px', padding: '0.4rem 0.5rem', fontSize: '0.82rem', outline: 'none' }}>
                          <option value="kpsc">KPSC Official</option>
                          <option value="archive">Archive (KPSC)</option>
                          <option value="pyqsathi">PYQSathi</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <label style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Paper Name</label>
                      <input value={editPyqForm.name} onChange={e => setEditPyqForm(f => ({ ...f, name: e.target.value }))}
                        style={{ width: '100%', border: '1.5px solid #6366f1', borderRadius: '7px', padding: '0.4rem 0.5rem', fontSize: '0.82rem', outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <label style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>URL</label>
                      <input value={editPyqForm.url} onChange={e => setEditPyqForm(f => ({ ...f, url: e.target.value }))}
                        style={{ width: '100%', border: '1.5px solid #6366f1', borderRadius: '7px', padding: '0.4rem 0.5rem', fontSize: '0.82rem', outline: 'none', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: '0.75rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      <div>
                        {['EN', 'KN'].map(l => (
                          <label key={l} style={{ marginRight: '0.75rem', fontSize: '0.82rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <input type="checkbox" checked={editPyqForm.lang?.includes(l)}
                              onChange={e => setEditPyqForm(f => ({ ...f, lang: e.target.checked ? [...(f.lang || []), l] : (f.lang || []).filter(x => x !== l) }))} />
                            {l}
                          </label>
                        ))}
                      </div>
                      <label style={{ fontSize: '0.82rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <input type="checkbox" checked={editPyqForm.download}
                          onChange={e => setEditPyqForm(f => ({ ...f, download: e.target.checked }))} />
                        Direct PDF download
                      </label>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handlePYQSaveEdit(p.id)}
                        style={{ padding: '0.4rem 0.9rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '7px', cursor: 'pointer', fontSize: '0.8rem', color: '#16a34a', fontWeight: 600 }}>
                        Save
                      </button>
                      <button onClick={() => setEditingPyq(null)}
                        style={{ padding: '0.4rem 0.75rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '7px', cursor: 'pointer', fontSize: '0.8rem', color: '#64748b' }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.85rem 1.1rem' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {p.name} <StatusChip status={p.status} />
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ background: '#ede9fe', color: '#6d28d9', padding: '1px 6px', borderRadius: '999px', fontWeight: 600, fontSize: '0.68rem' }}>{p.exam_id.toUpperCase()}</span>
                        <span style={{ background: '#f0fdf4', color: '#15803d', padding: '1px 6px', borderRadius: '999px', fontWeight: 600, fontSize: '0.68rem' }}>{p.stage}</span>
                        <span>{p.year}</span>
                        <span>·</span>
                        <span>{p.source}</span>
                        {p.lang?.length > 0 && <><span>·</span><span>{p.lang.join('/')}</span></>}
                        {p.download && <span style={{ color: '#10b981' }}>· Direct DL</span>}
                      </div>
                    </div>
                    <button onClick={() => handlePYQEditStart(p)}
                      style={{ padding: '0.35rem 0.65rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#6366f1', cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                      <Pencil size={12} /> Edit
                    </button>
                    <button onClick={() => handlePYQDelete(p.id)} disabled={deletingPyq === p.id}
                      style={{ padding: '0.4rem 0.75rem', background: 'white', border: '1px solid #fca5a5', borderRadius: '7px', color: '#dc2626', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                      <Trash2 size={13} /> {deletingPyq === p.id ? '…' : 'Delete'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─────────────── USERS ─────────────── */}
      {activeTab === 'users' && (() => {
        const currentUserId = user?.id || null
        const q = userSearch.trim().toLowerCase()
        const filtered = allUsers.filter(u =>
          !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
        )
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                {allUsers.length} total · {allUsers.filter(u => u.role === 'admin').length} admin · {allUsers.filter(u => u.role !== 'admin').length} users
              </span>
              <button onClick={loadUsers} disabled={usersLoading} style={{ padding: '0.5rem 0.9rem', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#475569' }}>
                <RefreshCw size={14} style={{ animation: usersLoading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
              </button>
            </div>

            <div style={{ position: 'relative', marginBottom: '1rem' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
              <input
                value={userSearch}
                onChange={e => setUserSearch(e.target.value)}
                placeholder="Search by name or email…"
                style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '0.55rem 2rem 0.55rem 2.2rem', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
              {usersLoading && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>}
              {!usersLoading && filtered.length === 0 && (
                <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                  <Users size={32} style={{ opacity: 0.3, display: 'block', margin: '0 auto 0.75rem' }} />
                  <p style={{ fontSize: '0.875rem' }}>No users found.</p>
                </div>
              )}
              {filtered.map((u, i) => {
                const isSelf  = u.id === currentUserId
                const isAdmin = u.role === 'admin'
                return (
                  <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1.1rem', borderBottom: i < filtered.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: isAdmin ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: isAdmin ? 'white' : '#64748b' }}>
                        {u.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {u.name}
                        {isAdmin && (
                          <span style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: '999px', padding: '1px 7px', fontSize: '0.68rem', fontWeight: 700 }}>ADMIN</span>
                        )}
                        {isSelf && (
                          <span style={{ background: '#f0fdf4', color: '#16a34a', borderRadius: '999px', padding: '1px 7px', fontSize: '0.68rem', fontWeight: 700 }}>YOU</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '1px' }}>
                        {u.email} · joined {new Date(u.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                    {!isAdmin && !isSelf && (
                      <button
                        onClick={() => handleUserDelete(u.id, u.name)}
                        disabled={deletingUser === u.id}
                        style={{ padding: '0.4rem 0.75rem', background: 'white', border: '1px solid #fca5a5', borderRadius: '7px', color: '#dc2626', cursor: deletingUser === u.id ? 'not-allowed' : 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}
                      >
                        <Trash2 size={13} /> {deletingUser === u.id ? '…' : 'Delete'}
                      </button>
                    )}
                    {(isAdmin || isSelf) && (
                      <span style={{ fontSize: '0.72rem', color: '#cbd5e1', flexShrink: 0, padding: '0 0.25rem' }}>protected</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })()}

      {/* ─────────────── FEEDBACK ─────────────── */}
      {activeTab === 'feedback' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
              {feedbackItems.filter(f => f.status === 'open').length} open · {feedbackItems.filter(f => f.status === 'resolved').length} resolved
            </span>
            <button onClick={loadFeedback} disabled={feedbackLoading} style={btnSecondary}>
              <RefreshCw size={14} style={{ animation: feedbackLoading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
            </button>
          </div>
          <div style={card}>
            {feedbackLoading && <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading…</div>}
            {!feedbackLoading && feedbackItems.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                <Flag size={32} style={{ opacity: 0.3, display: 'block', margin: '0 auto 0.75rem' }} />
                <p style={{ fontSize: '0.875rem' }}>No feedback submitted yet.</p>
              </div>
            )}
            {feedbackItems.map((fb, i) => {
              const isOpen = fb.status === 'open'
              const issueLabels = {
                incorrect_info: 'Incorrect information', outdated_content: 'Outdated content',
                missing_information: 'Missing information', typo_grammar: 'Typo / grammar',
                broken_formatting: 'Broken formatting', other: 'Other',
              }
              return (
                <div key={fb.id} style={{ borderBottom: i < feedbackItems.length - 1 ? '1px solid #f1f5f9' : 'none', padding: '1rem 1.1rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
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
                    <button onClick={() => handleFeedbackResolve(fb.id, fb.status)} disabled={resolvingFeedback === fb.id}
                      style={{ padding: '0.4rem 0.75rem', background: isOpen ? '#f0fdf4' : '#f8fafc', border: `1px solid ${isOpen ? '#bbf7d0' : '#e2e8f0'}`, borderRadius: '7px', cursor: 'pointer', fontSize: '0.78rem', color: isOpen ? '#16a34a' : '#64748b', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {resolvingFeedback === fb.id ? '…' : isOpen ? '✓ Mark Resolved' : '↩ Reopen'}
                    </button>
                    <button onClick={() => handleFeedbackDelete(fb.id)}
                      style={{ padding: '0.4rem 0.5rem', background: 'white', border: '1px solid #fca5a5', borderRadius: '7px', cursor: 'pointer', color: '#dc2626', display: 'flex', alignItems: 'center' }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ─────────────── ANALYTICS ─────────────── */}
      {activeTab === 'analytics' && (
        <div>
          {!GA_ID ? (
            <div style={{ ...card, padding: '2rem' }}>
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
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {[
                  { label: 'Realtime Users',   desc: 'Who is on the site right now',    url: `https://analytics.google.com/analytics/web/#/p${GA_ID}/realtime/overview`,    color: '#10b981' },
                  { label: 'User Acquisition', desc: 'Where visitors come from',         url: `https://analytics.google.com/analytics/web/#/p${GA_ID}/acquisition/overview`,  color: '#6366f1' },
                  { label: 'Engagement',       desc: 'Pages visited, session duration',  url: `https://analytics.google.com/analytics/web/#/p${GA_ID}/engagement/overview`,   color: '#f59e0b' },
                  { label: 'Retention',        desc: 'How many users come back',         url: `https://analytics.google.com/analytics/web/#/p${GA_ID}/retention/overview`,    color: '#0ea5e9' },
                ].map(c => (
                  <a key={c.label} href={c.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                    <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.1rem', cursor: 'pointer', transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = c.color; e.currentTarget.style.boxShadow = `0 2px 12px ${c.color}20` }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>{c.label}</span>
                        <ExternalLink size={13} color="#94a3b8" />
                      </div>
                      <p style={{ fontSize: '0.78rem', color: '#64748b' }}>{c.desc}</p>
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
              <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
