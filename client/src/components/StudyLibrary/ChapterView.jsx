import { useParams, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, ChevronLeft, Bookmark, FileText, Sparkles, CheckCircle, Share2, Home, X, Pencil, Users, Trash2, PlayCircle, Flag } from 'lucide-react'
import { EXAMS } from '../../data/kasContent'
import AIPanel from '../AIAssistant/AssistantPanel'
import { useNotes } from '../../hooks/useNotes'
import { useBookmarks } from '../../hooks/useBookmarks'
import { useHighlights } from '../../hooks/useHighlights'
import { useCustomChapters } from '../../hooks/useCustomChapters'
import { useShareCount } from '../../hooks/useShareCount'
import { useAuth } from '../../context/AuthContext'
import PricingModal from '../Premium/PricingModal'
import { usePageSEO } from '../../hooks/usePageSEO'
import { api } from '../../api/studyhubApi'
import { API_BASE } from '../../config'

const BASE = `${API_BASE}/api/community`

export default function ChapterView() {
  const { examId, subjectId, chapterId } = useParams()
  const navigate = useNavigate()
  const { user, isPremium } = useAuth()
  const { addNote } = useNotes(user?.id)
  const { addBookmark, isBookmarked } = useBookmarks()
  const { getChapter: getCustomChapter, chapters: allCustomChapters, updateChapter } = useCustomChapters(user?.id)
  const { shareCount, increment: incrementShare, FREE_SHARE_LIMIT } = useShareCount(user?.id)
  const [aiPanel, setAiPanel] = useState(null)
  const [saved, setSaved] = useState(false)
  const [shared, setShared] = useState(false)
  const [popup, setPopup] = useState(null)
  const [noteModal, setNoteModal] = useState({ open: false, text: '', value: '' })
  const [communityChapter, setCommunityChapter] = useState(null)
  const [sharingState, setSharingState] = useState('idle') // 'idle' | 'sharing' | 'done' | 'error'
  const [showPricing, setShowPricing] = useState(false)
  const [removingShare, setRemovingShare] = useState(false)
  const [feedbackModal, setFeedbackModal] = useState(false)
  const [feedbackForm, setFeedbackForm] = useState({ issueType: '', description: '' })
  const [feedbackState, setFeedbackState] = useState('idle') // 'idle' | 'submitting' | 'done' | 'error'
  const [ytVideos, setYtVideos] = useState([])
  const [ytPlaying, setYtPlaying] = useState(null) // videoId currently expanded
  const ytFetched = useRef(false)

  const exam = EXAMS.find(e => e.id === examId)
  const subject = exam?.data.subjects.find(s => s.id === subjectId)
  const builtinChapter = subject?.chapters.find(c => c.id === chapterId)
  const customChapter = !builtinChapter ? getCustomChapter(chapterId) : null
  const [dynExamName, setDynExamName] = useState('')
  const [dynSubjectName, setDynSubjectName] = useState('')

  // Resolve names for dynamic (non-hardcoded) exams/subjects
  useEffect(() => {
    if (exam) return
    api.getDynamicExams()
      .then(list => { const e = list.find(x => x.slug === examId); if (e) setDynExamName(e.name) })
      .catch(() => {})
    api.getDynamicSubjects(examId)
      .then(list => { const s = list.find(x => x.slug === subjectId); if (s) setDynSubjectName(s.name) })
      .catch(() => {})
  }, [examId, subjectId, exam])

  // Load community chapter if not found locally
  useEffect(() => {
    if (builtinChapter || customChapter) { setCommunityChapter(null); return }
    fetch(`${BASE}/chapters/${chapterId}`)
      .then(r => r.ok ? r.json() : null)
      .then(setCommunityChapter)
      .catch(() => setCommunityChapter(null))
  }, [chapterId, builtinChapter, customChapter])

  const chapter = builtinChapter || customChapter || communityChapter

  const effectiveSubject = subject || exam?.data.subjects.find(s =>
    s.id === customChapter?.subjectId || s.id === communityChapter?.subjectId
  )

  usePageSEO({
    title: chapter ? `${chapter.title} — ${effectiveSubject?.name || dynSubjectName || ''} ${exam?.name || dynExamName || ''} Notes` : 'Study Chapter',
    description: chapter
      ? `${chapter.title} study notes for ${exam?.name || dynExamName || 'KAS/IAS'} exam. ${(chapter.keyPoints || []).slice(0, 2).join('. ')}`
      : `Chapter study notes for KAS and IAS exam preparation.`,
  })

  // Build flat chapter list including community chapters for this exam
  const [allCommunityChapters, setAllCommunityChapters] = useState([])
  useEffect(() => {
    if (!examId) return
    fetch(`${BASE}/chapters?examId=${examId}`)
      .then(r => r.ok ? r.json() : [])
      .then(setAllCommunityChapters)
      .catch(() => [])
  }, [examId])

  // Fetch YouTube videos once per chapter
  useEffect(() => {
    if (!chapter || ytFetched.current) return
    ytFetched.current = true
    const query = `${chapter.title} ${exam?.name || dynExamName || 'KAS'} exam preparation`
    api.searchYoutube(query, 2)
      .then(vids => setYtVideos(Array.isArray(vids) ? vids : []))
      .catch(() => {})
  }, [chapter, exam])

  const allChapters = exam?.data.subjects.flatMap(s => {
    const builtin = s.chapters.map(c => ({ examId, subjectId: s.id, chapterId: c.id, title: c.title }))
    const custom = allCustomChapters
      .filter(c => c.examId === examId && c.subjectId === s.id)
      .map(c => ({ examId, subjectId: s.id, chapterId: c.id, title: c.title }))
    const community = allCommunityChapters
      .filter(c => c.subjectId === s.id)
      .map(c => ({ examId, subjectId: s.id, chapterId: c.id, title: c.title }))
    return [...builtin, ...custom, ...community]
  }) || []
  const currentIdx = allChapters.findIndex(c => c.subjectId === subjectId && c.chapterId === chapterId)
  const prevCh = currentIdx > 0 ? allChapters[currentIdx - 1] : null
  const nextCh = currentIdx < allChapters.length - 1 ? allChapters[currentIdx + 1] : null

  const { highlights, addHighlight, addNoteToHighlight, removeHighlight } = useHighlights(
    user?.id, examId, subjectId, chapterId
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setPopup(null); setNoteModal({ open: false, text: '', value: '' }) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!chapter && !communityChapter) {
    // Still loading community chapter
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
        Loading chapter…
      </div>
    )
  }

  if (!chapter) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Chapter not found.</p>
        <Link to="/library">Back to Library</Link>
      </div>
    )
  }

  const handleTextSelect = () => {
    const sel = window.getSelection()
    const text = sel?.toString().trim()
    if (!text || text.length < 5) return
    try {
      const range = sel.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      setPopup({ x: rect.left + rect.width / 2, y: rect.top + window.scrollY, text })
    } catch { /* ignore */ }
  }

  const handleHighlight = () => {
    if (!popup) return
    addHighlight(popup.text)
    setPopup(null)
    window.getSelection()?.removeAllRanges()
  }

  const handleOpenNoteModal = () => {
    if (!popup) return
    setNoteModal({ open: true, text: popup.text, value: '' })
    setPopup(null)
    window.getSelection()?.removeAllRanges()
  }

  const handleSaveNote = () => {
    addNoteToHighlight(noteModal.text, noteModal.value)
    setNoteModal({ open: false, text: '', value: '' })
  }

  const handleSaveAsNote = () => {
    addNote({ title: chapter.title, content: chapter.content, subject: effectiveSubject?.name, chapter: chapter.title, isPersonalCopy: true, sourceChapterId: chapterId })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleNativeShare = async () => {
    const text = `📚 ${chapter.title}\n\n${chapter.keyPoints.map(p => '• ' + p).join('\n')}\n\nShared from StudyHub`
    if (navigator.share) {
      try { await navigator.share({ title: chapter.title, text }) } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(text)
      setShared(true)
      setTimeout(() => setShared(false), 2000)
    }
  }

  const handleShareToCommunity = async () => {
    if (!isPremium && shareCount >= FREE_SHARE_LIMIT) {
      setShowPricing(true)
      return
    }
    setSharingState('sharing')
    try {
      const res = await fetch(`${BASE}/chapters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examId: customChapter.examId,
          subjectId: customChapter.subjectId,
          title: customChapter.title,
          keyPoints: customChapter.keyPoints,
          previousYearQs: customChapter.previousYearQs,
          content: customChapter.content,
          authorId: user.id,
          authorName: user.name || 'Anonymous',
        }),
      })
      if (!res.ok) throw new Error()
      const created = await res.json()
      updateChapter(customChapter.id, { communityId: created.id })
      incrementShare()
      setSharingState('done')
    } catch {
      setSharingState('error')
      setTimeout(() => setSharingState('idle'), 3000)
    }
  }

  const handleRemoveFromCommunity = async () => {
    if (!customChapter?.communityId) return
    setRemovingShare(true)
    try {
      await fetch(`${BASE}/chapters/${customChapter.communityId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorId: user.id }),
      })
      updateChapter(customChapter.id, { communityId: null })
      setSharingState('idle')
    } catch { /* ignore */ }
    setRemovingShare(false)
  }

  const handleSubmitFeedback = async () => {
    if (!feedbackForm.issueType || !feedbackForm.description.trim()) return
    setFeedbackState('submitting')
    const token = localStorage.getItem('studyhub_token')
    try {
      await api.submitFeedback(token, {
        chapter_id:    chapterId,
        chapter_title: chapter.title,
        exam_id:       examId || chapter.examId || chapter.exam_id || '',
        exam_name:     exam?.name || exam?.fullName || dynExamName || examId || '',
        subject_id:    subjectId || chapter.subjectId || chapter.subject_id || '',
        subject_name:  effectiveSubject?.name || dynSubjectName || subjectId || '',
        issue_type:    feedbackForm.issueType,
        description:   feedbackForm.description.trim(),
      })
      setFeedbackState('done')
      setTimeout(() => { setFeedbackModal(false); setFeedbackState('idle'); setFeedbackForm({ issueType: '', description: '' }) }, 2000)
    } catch {
      setFeedbackState('error')
      setTimeout(() => setFeedbackState('idle'), 3000)
    }
  }

  const goTo = (ch) => navigate(`/library/${ch.examId}/${ch.subjectId}/${ch.chapterId}`)
  const bookmarkKey = `${examId}/${subjectId}/${chapterId}`
  const isAlreadyShared = Boolean(customChapter?.communityId) || sharingState === 'done'
  const isOwnCommunityChapter = communityChapter?.authorId === user?.id

  const btnStyle = (active, activeColor = '#d1fae5', activeText = '#059669') => ({
    padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0',
    background: active ? activeColor : 'white', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    fontSize: '0.8rem', color: active ? activeText : '#475569',
  })

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      {/* ── TOC Sidebar (only when subsections exist) ── */}
      {chapter.subsections?.length > 0 && (
        <div style={{ width: '210px', minWidth: '210px', overflowY: 'auto', borderRight: '1px solid #e2e8f0', background: '#fafafa', padding: '1.5rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', paddingLeft: '0.5rem', marginBottom: '0.25rem' }}>On this page</span>
          <TocLink label="Overview" targetId="section-main" />
          {chapter.subsections.map(sub => (
            <TocLink key={sub.id} label={sub.type === 'youtube' ? `▶ ${sub.videoTitle || sub.title || 'Video'}` : sub.title} targetId={`section-${sub.id}`} />
          ))}
        </div>
      )}

      {/* ── Main scrollable content ── */}
      <div
        style={{ flex: 1, overflowY: 'auto', padding: '2rem', maxWidth: chapter.subsections?.length > 0 ? '100%' : '860px', margin: chapter.subsections?.length > 0 ? 0 : '0 auto', width: '100%' }}
        onClick={() => setPopup(null)}
      >
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: '#64748b' }}>
          <button onClick={() => navigate('/library')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#6366f1', fontSize: '0.85rem' }}>
            <ArrowLeft size={14} /> Library
          </button>
          <span>›</span><span>{effectiveSubject?.name || dynSubjectName || subjectId}</span><span>›</span>
          <span style={{ color: '#1e293b', fontWeight: 500 }}>{chapter.title}</span>
        </div>

        {/* Community chapter author badge */}
        {communityChapter && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '999px', padding: '0.3rem 0.9rem', marginBottom: '1rem', fontSize: '0.8rem', color: '#15803d' }}>
            <Users size={13} />
            Shared by <strong style={{ marginLeft: '0.2rem' }}>{communityChapter.authorName}</strong>
            {isOwnCommunityChapter && (
              <button
                onClick={() => handleRemoveFromCommunity()}
                disabled={removingShare}
                style={{ marginLeft: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', padding: 0 }}
              >
                <Trash2 size={11} /> Remove
              </button>
            )}
          </div>
        )}

        {/* Title & action buttons */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', lineHeight: 1.3 }}>{chapter.title}</h1>
          <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0, flexWrap: 'wrap' }}>
            {/* Edit button for own custom chapters */}
            {customChapter && (
              <button onClick={() => navigate(`/library/edit-chapter/${chapterId}`)} style={btnStyle(false, '#ede9fe', '#6d28d9')}>
                <Pencil size={14} /> Edit
              </button>
            )}
            {/* Share to community (own custom chapters only) */}
            {customChapter && (
              isAlreadyShared ? (
                <button
                  onClick={handleRemoveFromCommunity}
                  disabled={removingShare}
                  style={btnStyle(true, '#f0fdf4', '#15803d')}
                >
                  <Users size={14} /> {removingShare ? 'Removing…' : 'Shared ✓'}
                </button>
              ) : (
                <button
                  onClick={handleShareToCommunity}
                  disabled={sharingState === 'sharing'}
                  style={btnStyle(sharingState === 'error', '#fef2f2', '#dc2626')}
                >
                  <Users size={14} />
                  {sharingState === 'sharing' ? 'Sharing…' : sharingState === 'error' ? 'Failed' : (
                    <>
                      Share
                      {!isPremium && shareCount >= FREE_SHARE_LIMIT && (
                        <span style={{ background: '#fbbf24', color: '#78350f', borderRadius: '999px', padding: '1px 5px', fontSize: '0.68rem', fontWeight: 700 }}>PRO</span>
                      )}
                      {!isPremium && shareCount < FREE_SHARE_LIMIT && (
                        <span style={{ background: '#e0e7ff', color: '#3730a3', borderRadius: '999px', padding: '1px 5px', fontSize: '0.68rem', fontWeight: 700 }}>{FREE_SHARE_LIMIT - shareCount} left</span>
                      )}
                    </>
                  )}
                </button>
              )
            )}
            <button onClick={() => addBookmark({ id: bookmarkKey, title: chapter.title, subject: effectiveSubject?.name, examId, subjectId, chapterId })} style={btnStyle(isBookmarked(bookmarkKey), '#fef3c7', '#d97706')}>
              <Bookmark size={14} color={isBookmarked(bookmarkKey) ? '#d97706' : '#94a3b8'} />
              {isBookmarked(bookmarkKey) ? 'Saved' : 'Bookmark'}
            </button>
            <button onClick={handleSaveAsNote} style={btnStyle(saved)}>
              {saved ? <CheckCircle size={14} /> : <FileText size={14} />}
              {saved ? 'Copied!' : 'My Copy'}
            </button>
            <button onClick={handleNativeShare} style={btnStyle(shared)}>
              <Share2 size={14} />
              {shared ? 'Copied!' : 'Share'}
            </button>
            <button onClick={() => setFeedbackModal(true)} style={{ ...btnStyle(false), color: '#94a3b8', fontSize: '0.78rem' }} title="Report incorrect information">
              <Flag size={13} /> Report
            </button>
          </div>
        </div>

        {/* Key Points */}
        {chapter.keyPoints?.length > 0 && (
          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '10px', padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0369a1', marginBottom: '0.6rem' }}>⭐ Key Points</h3>
            <ul style={{ paddingLeft: '1.25rem' }}>
              {chapter.keyPoints.map((pt, i) => <li key={i} style={{ fontSize: '0.875rem', color: '#0c4a6e', marginBottom: '0.3rem' }}>{pt}</li>)}
            </ul>
          </div>
        )}

        {/* My Highlights panel */}
        {highlights.length > 0 && (
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '0.75rem 1rem', marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#92400e', marginBottom: '0.5rem' }}>🌟 My Highlights ({highlights.length})</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {highlights.map(h => (
                <div key={h.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <span style={{ flex: 1, fontSize: '0.8rem', background: h.color, padding: '2px 6px', borderRadius: '4px', color: '#78350f', lineHeight: 1.5 }}>
                    "{h.text.length > 80 ? h.text.slice(0, 80) + '…' : h.text}"
                    {h.note && <span style={{ color: '#6366f1', fontStyle: 'italic' }}> — {h.note}</span>}
                  </span>
                  <button onClick={() => removeHighlight(h.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '2px', flexShrink: 0 }}>
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chapter content */}
        <div
          id="section-main"
          onMouseUp={handleTextSelect}
          style={{ lineHeight: 1.75, color: '#374151', fontSize: '0.95rem', userSelect: 'text' }}
        >
          <MarkdownContent content={chapter.content} highlights={highlights} />
        </div>

        {/* Subsections */}
        {chapter.subsections?.length > 0 && chapter.subsections.map((sub, si) => {
          if (sub.type === 'youtube') {
            const videoId = (() => {
              try {
                const u = new URL(sub.url || '')
                if (u.hostname.includes('youtu.be')) return u.pathname.slice(1)
                return u.searchParams.get('v') || null
              } catch { return null }
            })()
            if (!videoId) return null
            return (
              <div key={sub.id} id={`section-${sub.id}`} style={{ marginTop: '2.5rem', paddingTop: '1.75rem', borderTop: '2px solid #f1f5f9' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <PlayCircle size={18} color="#dc2626" />
                  {sub.videoTitle || 'Video Resource'}
                </h2>
                <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, borderRadius: '12px', overflow: 'hidden', background: '#000', marginBottom: '0.6rem' }}>
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title={sub.videoTitle || 'Video'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#64748b', flexWrap: 'wrap' }}>
                  {sub.channelName && (
                    <span>Channel: <strong style={{ color: '#475569' }}>{sub.channelName}</strong></span>
                  )}
                  <span>·</span>
                  <a
                    href={sub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#6366f1', textDecoration: 'none' }}
                    onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                    onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
                  >
                    View on YouTube ↗
                  </a>
                  <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>· All rights belong to the original creator</span>
                </div>
              </div>
            )
          }
          return (
            <div key={sub.id} id={`section-${sub.id}`} style={{ marginTop: '2.5rem', paddingTop: '1.75rem', borderTop: '2px solid #f1f5f9' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 }}>{si + 1}</span>
                {sub.title}
              </h2>
              <div onMouseUp={handleTextSelect} style={{ lineHeight: 1.75, color: '#374151', fontSize: '0.95rem', userSelect: 'text' }}>
                <MarkdownContent content={sub.content} highlights={highlights} />
              </div>
            </div>
          )
        })}

        {/* Selection hint */}
        <div style={{ marginTop: '1.5rem', padding: '0.75rem 1rem', background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={16} color="#7c3aed" />
          <span style={{ fontSize: '0.8rem', color: '#6b21a8' }}>
            Select any text to highlight it, add a note, or ask AI
          </span>
        </div>

        {/* Related YouTube Videos */}
        {ytVideos.length > 0 && (
          <div style={{ marginTop: '2.5rem', paddingTop: '1.75rem', borderTop: '2px solid #f1f5f9' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlayCircle size={17} color="#dc2626" /> Related Videos
              <span style={{ fontSize: '0.72rem', fontWeight: 400, color: '#94a3b8', marginLeft: '0.25rem' }}>from YouTube</span>
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.9rem' }}>
              {ytVideos.map(v => (
                <div key={v.videoId} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', background: 'white' }}>
                  {ytPlaying === v.videoId ? (
                    <div style={{ position: 'relative', paddingBottom: '56.25%', background: '#000' }}>
                      <iframe
                        src={`https://www.youtube.com/embed/${v.videoId}?autoplay=1`}
                        title={v.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                      />
                    </div>
                  ) : (
                    <div
                      onClick={() => setYtPlaying(v.videoId)}
                      style={{ position: 'relative', paddingBottom: '56.25%', background: '#000', cursor: 'pointer', overflow: 'hidden' }}
                    >
                      <img
                        src={v.thumbnail}
                        alt={v.title}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
                      />
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(220,38,38,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{ width: 0, height: 0, borderTop: '9px solid transparent', borderBottom: '9px solid transparent', borderLeft: '15px solid white', marginLeft: '3px' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  <div style={{ padding: '0.65rem 0.85rem' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1e293b', lineHeight: 1.4, marginBottom: '0.25rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {v.title}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{v.channelName}</span>
                      <a
                        href={`https://www.youtube.com/watch?v=${v.videoId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={{ fontSize: '0.72rem', color: '#6366f1', textDecoration: 'none' }}
                      >
                        YouTube ↗
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.6rem' }}>
              Videos sourced from YouTube · All rights belong to their respective creators
            </p>
          </div>
        )}

        {/* Previous Year Questions */}
        {chapter.previousYearQs?.length > 0 && (
          <div style={{ marginTop: '2rem', background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '10px', padding: '1rem 1.25rem' }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#c2410c', marginBottom: '0.6rem' }}>📋 Previous Year Questions</h3>
            {chapter.previousYearQs.map((q, i) => (
              <p key={i} style={{ fontSize: '0.875rem', color: '#7c2d12', marginBottom: '0.4rem' }}>{i + 1}. {q}</p>
            ))}
          </div>
        )}

        {/* Prev / Next navigation */}
        <div style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          {prevCh ? (
            <button onClick={() => goTo(prevCh)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem', color: '#475569', textAlign: 'left', maxWidth: '45%' }}>
              <ChevronLeft size={16} style={{ flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Previous</div>
                <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>{prevCh.title}</div>
              </div>
            </button>
          ) : (
            <button onClick={() => navigate('/library')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem', color: '#6366f1' }}>
              <Home size={15} /> Main Menu
            </button>
          )}
          {nextCh ? (
            <button onClick={() => goTo(nextCh)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1rem', background: '#6366f1', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem', color: 'white', textAlign: 'right', maxWidth: '45%', marginLeft: 'auto' }}>
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Next</div>
                <div style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>{nextCh.title}</div>
              </div>
              <ArrowRight size={16} style={{ flexShrink: 0 }} />
            </button>
          ) : (
            <button onClick={() => navigate('/library')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1rem', background: '#6366f1', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem', color: 'white', marginLeft: 'auto' }}>
              <Home size={15} /> Back to Main Menu
            </button>
          )}
        </div>
      </div>

      {/* Floating selection toolbar */}
      {popup && (
        <div
          style={{ position: 'fixed', left: `${Math.min(Math.max(popup.x - 100, 8), window.innerWidth - 215)}px`, top: `${popup.y - 52}px`, zIndex: 999, background: '#1e293b', borderRadius: '8px', padding: '0.35rem 0.4rem', display: 'flex', gap: '0.3rem', boxShadow: '0 4px 20px rgba(0,0,0,0.35)' }}
          onMouseDown={e => e.stopPropagation()}
          onClick={e => e.stopPropagation()}
        >
          <button onClick={handleHighlight} style={{ padding: '0.3rem 0.6rem', background: '#fef08a', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, color: '#78350f' }}>
            🌟 Highlight
          </button>
          <button onClick={handleOpenNoteModal} style={{ padding: '0.3rem 0.6rem', background: '#6366f1', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, color: 'white' }}>
            📝 Note
          </button>
          <button onClick={() => { setAiPanel({ text: popup.text }); setPopup(null) }} style={{ padding: '0.3rem 0.6rem', background: '#8b5cf6', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, color: 'white' }}>
            ✨ AI
          </button>
          <button onClick={() => { setPopup(null); window.getSelection()?.removeAllRanges() }} style={{ padding: '0.3rem 0.5rem', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '5px', cursor: 'pointer', color: '#94a3b8' }}>
            <X size={12} />
          </button>
        </div>
      )}

      {/* Note input modal */}
      {noteModal.open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', width: '100%', maxWidth: '420px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <h3 style={{ fontWeight: 700, color: '#1e293b', marginBottom: '0.6rem', fontSize: '1rem' }}>📝 Add Note</h3>
            <div style={{ background: '#fefce8', border: '1px solid #fde68a', borderRadius: '6px', padding: '0.5rem 0.75rem', marginBottom: '1rem', fontSize: '0.8rem', color: '#78350f', fontStyle: 'italic' }}>
              "{noteModal.text.length > 100 ? noteModal.text.slice(0, 100) + '…' : noteModal.text}"
            </div>
            <textarea
              autoFocus
              value={noteModal.value}
              onChange={e => setNoteModal(n => ({ ...n, value: e.target.value }))}
              placeholder="Your annotation or note..."
              rows={3}
              style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '0.65rem', fontSize: '0.875rem', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#6366f1'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={() => setNoteModal({ open: false, text: '', value: '' })} style={{ flex: 1, padding: '0.6rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', color: '#475569' }}>Cancel</button>
              <button onClick={handleSaveNote} style={{ flex: 2, padding: '0.6rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', color: 'white', fontWeight: 600 }}>Save Note</button>
            </div>
          </div>
        </div>
      )}

      {/* Pricing modal */}
      {showPricing && <PricingModal wordsUsed={0} onClose={() => setShowPricing(false)} />}

      {/* Feedback modal */}
      {feedbackModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', width: '100%', maxWidth: '460px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontWeight: 700, color: '#1e293b', fontSize: '1rem', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Flag size={15} color="#dc2626" /> Report an Issue
                </h3>
                <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>Help us improve — tell us what's wrong</p>
              </div>
              <button onClick={() => { setFeedbackModal(false); setFeedbackState('idle'); setFeedbackForm({ issueType: '', description: '' }) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: '2px' }}>
                <X size={18} />
              </button>
            </div>

            {/* Pre-filled chapter context */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.65rem 0.85rem', marginBottom: '1rem', fontSize: '0.78rem', color: '#475569' }}>
              <div><strong>Chapter:</strong> {chapter.title}</div>
              {exam && <div style={{ marginTop: '0.2rem' }}><strong>Exam:</strong> {exam.name} · <strong>Subject:</strong> {effectiveSubject?.name || subjectId}</div>}
            </div>

            {feedbackState === 'done' ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0', color: '#059669' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>✅</div>
                <div style={{ fontWeight: 600 }}>Feedback submitted!</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>Admin will review and fix this shortly.</div>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: '0.9rem' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.35rem' }}>
                    Issue Type <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <select
                    value={feedbackForm.issueType}
                    onChange={e => setFeedbackForm(f => ({ ...f, issueType: e.target.value }))}
                    style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.875rem', outline: 'none', background: 'white', color: feedbackForm.issueType ? '#1e293b' : '#94a3b8', cursor: 'pointer' }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                  >
                    <option value="">Select issue type…</option>
                    <option value="incorrect_info">Incorrect information</option>
                    <option value="outdated_content">Outdated content</option>
                    <option value="missing_information">Missing important information</option>
                    <option value="typo_grammar">Typo or grammar error</option>
                    <option value="broken_formatting">Broken formatting</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div style={{ marginBottom: '1.1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.35rem' }}>
                    Description <span style={{ color: '#dc2626' }}>*</span>
                    <span style={{ fontWeight: 400, color: '#94a3b8', marginLeft: '0.3rem' }}>What is incorrect and what should it say?</span>
                  </label>
                  <textarea
                    value={feedbackForm.description}
                    onChange={e => setFeedbackForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="e.g. The 73rd Amendment date is listed as 1990, but it was enacted in 1992…"
                    rows={4}
                    style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '0.65rem', fontSize: '0.875rem', outline: 'none', resize: 'vertical', boxSizing: 'border-box', lineHeight: 1.6 }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>

                {feedbackState === 'error' && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '7px', padding: '0.5rem 0.75rem', marginBottom: '0.75rem', fontSize: '0.8rem', color: '#dc2626' }}>
                    Failed to submit. Please try again.
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => { setFeedbackModal(false); setFeedbackForm({ issueType: '', description: '' }) }} style={{ flex: 1, padding: '0.65rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', color: '#475569' }}>
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitFeedback}
                    disabled={!feedbackForm.issueType || !feedbackForm.description.trim() || feedbackState === 'submitting'}
                    style={{ flex: 2, padding: '0.65rem', background: feedbackForm.issueType && feedbackForm.description.trim() ? '#6366f1' : '#e2e8f0', border: 'none', borderRadius: '8px', cursor: feedbackForm.issueType && feedbackForm.description.trim() ? 'pointer' : 'not-allowed', fontSize: '0.875rem', color: feedbackForm.issueType && feedbackForm.description.trim() ? 'white' : '#94a3b8', fontWeight: 600 }}
                  >
                    {feedbackState === 'submitting' ? 'Submitting…' : 'Submit Feedback'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* AI Panel */}
      {aiPanel && <AIPanel selectedText={aiPanel.text} onClose={() => setAiPanel(null)} />}
    </div>
  )
}

function TocLink({ label, targetId }) {
  const [active, setActive] = useState(false)
  const handleClick = () => {
    const el = document.getElementById(targetId)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      style={{ width: '100%', textAlign: 'left', background: active ? '#eff6ff' : 'none', border: 'none', borderRadius: '6px', cursor: 'pointer', padding: '0.4rem 0.5rem', fontSize: '0.8rem', color: active ? '#4f46e5' : '#475569', fontWeight: 400, lineHeight: 1.4, transition: 'all 0.1s' }}
    >
      {label}
    </button>
  )
}

function MarkdownContent({ content, highlights = [] }) {
  const lines = content.split('\n')
  const elements = []
  let i = 0
  let tableRows = []
  let inTable = false

  const flushTable = () => {
    if (!tableRows.length) return
    elements.push(
      <div key={`table-${i}`} style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.875rem' }}>
          <tbody>
            {tableRows.map((row, ri) => {
              const cells = row.split('|').filter((_, ci) => ci > 0 && ci < row.split('|').length - 1)
              const isHeader = ri === 0
              const Tag = isHeader ? 'th' : 'td'
              return (
                <tr key={ri} style={{ background: ri % 2 === 0 ? '#f8fafc' : 'white' }}>
                  {cells.map((cell, ci) => (
                    <Tag key={ci} style={{ border: '1px solid #e2e8f0', padding: '0.5rem 0.75rem', textAlign: 'left', fontWeight: isHeader ? 600 : 400, color: '#374151' }}
                      dangerouslySetInnerHTML={{ __html: formatInline(cell.trim(), highlights) }}
                    />
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )
    tableRows = []
    inTable = false
  }

  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith('|')) {
      if (!line.includes('---')) { tableRows.push(line); inTable = true }
      i++; continue
    }
    if (inTable) flushTable()

    if (line.startsWith('## ')) {
      elements.push(<h2 key={i} style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e293b', margin: '1.5rem 0 0.75rem' }} dangerouslySetInnerHTML={{ __html: formatInline(line.slice(3), highlights) }} />)
    } else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} style={{ fontSize: '1.05rem', fontWeight: 600, color: '#334155', margin: '1.25rem 0 0.5rem' }} dangerouslySetInnerHTML={{ __html: formatInline(line.slice(4), highlights) }} />)
    } else if (line.startsWith('#### ')) {
      elements.push(<h4 key={i} style={{ fontSize: '0.95rem', fontWeight: 600, color: '#475569', margin: '1rem 0 0.4rem' }} dangerouslySetInnerHTML={{ __html: formatInline(line.slice(5), highlights) }} />)
    } else if (line.startsWith('> ')) {
      elements.push(
        <blockquote key={i} style={{ borderLeft: '3px solid #6366f1', paddingLeft: '1rem', margin: '1rem 0', color: '#475569', fontStyle: 'italic', fontSize: '0.9rem' }}
          dangerouslySetInnerHTML={{ __html: formatInline(line.slice(2), highlights) }} />
      )
    } else if (line.startsWith('- ')) {
      const items = []
      while (i < lines.length && lines[i].startsWith('- ')) { items.push(lines[i].slice(2)); i++ }
      elements.push(
        <ul key={`ul-${i}`} style={{ paddingLeft: '1.5rem', marginBottom: '0.75rem' }}>
          {items.map((item, li) => (
            <li key={li} style={{ marginBottom: '0.25rem', color: '#374151' }} dangerouslySetInnerHTML={{ __html: formatInline(item, highlights) }} />
          ))}
        </ul>
      )
      continue
    } else if (/^\d+\. /.test(line)) {
      const items = []
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(lines[i].replace(/^\d+\. /, '')); i++ }
      elements.push(
        <ol key={`ol-${i}`} style={{ paddingLeft: '1.5rem', marginBottom: '0.75rem' }}>
          {items.map((item, li) => (
            <li key={li} style={{ marginBottom: '0.25rem', color: '#374151' }} dangerouslySetInnerHTML={{ __html: formatInline(item, highlights) }} />
          ))}
        </ol>
      )
      continue
    } else if (line.trim() && !line.startsWith('---')) {
      elements.push(<p key={i} style={{ marginBottom: '0.75rem', color: '#374151' }} dangerouslySetInnerHTML={{ __html: formatInline(line, highlights) }} />)
    }
    i++
  }
  if (inTable) flushTable()
  return <>{elements}</>
}

function formatInline(text, highlights = []) {
  let result = text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code style="background:#f1f5f9;padding:1px 5px;border-radius:4px;font-family:monospace;font-size:0.85em">$1</code>')
  for (const h of highlights) {
    if (!h.text || h.text.length < 3) continue
    const esc = h.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const noteAttr = h.note ? ` title="${h.note.replace(/"/g, '&quot;')}"` : ''
    result = result.replace(
      new RegExp(esc, 'g'),
      `<mark style="background:${h.color || '#fef08a'};border-radius:2px;padding:0 1px;"${noteAttr}>${h.text}</mark>`
    )
  }
  return result
}
