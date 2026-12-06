import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Save, BookOpen, ChevronDown, ChevronUp, PlayCircle } from 'lucide-react'
import { useCustomChapters } from '../../hooks/useCustomChapters'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../api/studyhubApi'
import { API_BASE } from '../../config'
import { EXAMS } from '../../data/kasContent'

function extractYouTubeId(url) {
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1)
    return u.searchParams.get('v') || null
  } catch { return null }
}

export default function ChapterEditor({ adminMode = false }) {
  const { examId, subjectId, chapterId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { addChapter, updateChapter, deleteChapter, getChapter } = useCustomChapters(user?.id)

  // Admin editing a pending chapter — data passed via navigation state
  const pendingChapter = location.state?.chapter || null

  const isEditing = Boolean(chapterId)
  const existing = isEditing && !adminMode ? getChapter(chapterId) : null

  // Admin mode: use pending chapter data or fresh defaults
  const initExamId   = examId   || pendingChapter?.exam_id    || existing?.examId    || EXAMS[0].id
  const initSubjId   = subjectId|| pendingChapter?.subject_id || existing?.subjectId || EXAMS[0].data.subjects[0].id
  const initTitle    = pendingChapter?.title    || existing?.title    || ''
  const initContent  = pendingChapter?.content  || existing?.content  || ''
  const initKP       = pendingChapter?.key_points      || existing?.keyPoints      || ['']
  const initQs       = pendingChapter?.previous_year_qs|| existing?.previousYearQs || ['']
  const initSubs     = (pendingChapter?.subsections     || existing?.subsections    || []).filter(s => s.type !== 'youtube')
  const initVideos   = (pendingChapter?.subsections     || existing?.subsections    || []).filter(s => s.type === 'youtube')
  const initAuthor   = pendingChapter?.author_name || user?.name || ''

  const [selExamId,   setSelExamId]   = useState(initExamId)
  const [selSubjId,   setSelSubjId]   = useState(initSubjId)
  const [title,       setTitle]       = useState(initTitle)
  const [content,     setContent]     = useState(initContent)
  const [keyPoints,   setKeyPoints]   = useState(initKP.length ? initKP : [''])
  const [prevYearQs,  setPrevYearQs]  = useState(initQs.length ? initQs : [''])
  const [subsections, setSubsections] = useState(initSubs)
  const [videos,      setVideos]      = useState(initVideos.length ? initVideos : [])
  const [authorName,  setAuthorName]  = useState(initAuthor)
  const [expandedSubs, setExpandedSubs] = useState({})
  const [saved,     setSaved]     = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [dynExams, setDynExams] = useState([])
  const [dynSubs,  setDynSubs]  = useState([])

  // Load dynamic exams+subjects for admin mode exam/subject picker
  useEffect(() => {
    if (!adminMode) return
    api.getDynamicExams().then(d => setDynExams(Array.isArray(d) ? d : [])).catch(() => {})
  }, [adminMode])

  useEffect(() => {
    if (!adminMode) return
    api.getDynamicSubjects(selExamId).then(d => setDynSubs(Array.isArray(d) ? d : [])).catch(() => {})
  }, [adminMode, selExamId])

  const selExam           = EXAMS.find(e => e.id === selExamId) || dynExams.find(e => e.slug === selExamId) || null
  const builtinSubjects   = selExam?.data?.subjects || []
  const dynamicSubjects   = dynSubs.map(s => ({ id: s.slug, name: s.name }))
  const allSubjects       = [...builtinSubjects, ...dynamicSubjects]
  const selSubject        = allSubjects.find(s => s.id === selSubjId) || allSubjects[0] || null

  const effectiveExamId    = adminMode ? selExamId    : (examId    || existing?.examId)
  const effectiveSubjectId = adminMode ? selSubjId    : (subjectId || existing?.subjectId)

  const handleSave = async () => {
    if (!title.trim()) return
    setSaving(true)
    const cleanKP   = keyPoints.filter(k => k.trim())
    const cleanQs   = prevYearQs.filter(q => q.trim())
    const cleanSubs = subsections.filter(s => s.title?.trim())
    const cleanVids = videos.filter(v => v.url?.trim() && extractYouTubeId(v.url))
    const allSubs   = [...cleanSubs, ...cleanVids]

    const token = localStorage.getItem('studyhub_token')

    if (adminMode) {
      // Admin: create or update + publish immediately
      try {
        let chId = pendingChapter?.id || null
        if (chId) {
          // Update existing pending chapter content
          await api.updateChapterContent(token, chId, {
            exam_id: effectiveExamId, subject_id: effectiveSubjectId,
            title, content, key_points: cleanKP, previous_year_qs: cleanQs,
            subsections: allSubs, author_name: authorName || user?.name,
          })
          // Then publish
          await api.updateChapterStatus(token, chId, 'published')
        } else {
          // Create new chapter
          const ch = await api.submitChapter(token, {
            exam_id: effectiveExamId, subject_id: effectiveSubjectId,
            title, content, key_points: cleanKP, previous_year_qs: cleanQs,
            subsections: allSubs, author_name: authorName || user?.name,
          })
          chId = ch.id
          await api.updateChapterStatus(token, chId, 'published')
        }
        setSaved(true)
        setTimeout(() => navigate('/admin'), 1500)
      } catch (e) {
        alert('Save failed: ' + (e.message || 'Unknown error'))
      }
      setSaving(false)
      return
    }

    // Regular user mode
    let chId = chapterId
    if (isEditing) {
      updateChapter(chapterId, { title, content, keyPoints: cleanKP, previousYearQs: cleanQs, subsections: allSubs })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } else {
      const ch = addChapter({ examId: effectiveExamId, subjectId: effectiveSubjectId, title, content, keyPoints: cleanKP, previousYearQs: cleanQs, subsections: allSubs })
      chId = ch.id
      if (token) {
        api.submitChapter(token, {
          exam_id: effectiveExamId, subject_id: effectiveSubjectId,
          title, content, key_points: cleanKP, previous_year_qs: cleanQs, subsections: allSubs,
        }).then(() => { setSubmitted(true); setTimeout(() => setSubmitted(false), 5000) }).catch(() => {})
      }
      navigate(`/library/${effectiveExamId}/${effectiveSubjectId}/${ch.id}`)
    }

    fetch(`${API_BASE}/api/admin/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: isEditing ? 'updated' : 'created', userId: user?.id, userName: user?.name, examId: effectiveExamId, subjectId: effectiveSubjectId, chapterId: chId, title, keyPoints: cleanKP, previousYearQs: cleanQs, content }),
    }).catch(() => {})
    setSaving(false)
  }

  const handleDelete = () => { deleteChapter(chapterId); navigate('/library') }

  const updateKP = (i, val) => setKeyPoints(kp => { const n = [...kp]; n[i] = val; return n })
  const addKP    = () => setKeyPoints(kp => [...kp, ''])
  const removeKP = (i) => setKeyPoints(kp => kp.length > 1 ? kp.filter((_, idx) => idx !== i) : kp)

  const updateQ  = (i, val) => setPrevYearQs(qs => { const n = [...qs]; n[i] = val; return n })
  const addQ     = () => setPrevYearQs(qs => [...qs, ''])
  const removeQ  = (i) => setPrevYearQs(qs => qs.length > 1 ? qs.filter((_, idx) => idx !== i) : qs)

  const addSubsection = () => {
    const id = `sub-${Date.now()}`
    setSubsections(ss => [...ss, { id, title: '', content: '' }])
    setExpandedSubs(e => ({ ...e, [id]: true }))
  }
  const updateSub = (id, field, val) => setSubsections(ss => ss.map(s => s.id === id ? { ...s, [field]: val } : s))
  const removeSub = (id) => setSubsections(ss => ss.filter(s => s.id !== id))
  const toggleSub = (id) => setExpandedSubs(e => ({ ...e, [id]: !e[id] }))

  const addVideo    = () => setVideos(vs => [...vs, { type: 'youtube', id: `yt-${Date.now()}`, url: '', channelName: '', videoTitle: '' }])
  const updateVideo = (id, field, val) => setVideos(vs => vs.map(v => v.id === id ? { ...v, [field]: val } : v))
  const removeVideo = (id) => setVideos(vs => vs.filter(v => v.id !== id))

  const inputStyle = {
    width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px',
    padding: '0.65rem 0.75rem', fontSize: '0.9rem', outline: 'none',
    boxSizing: 'border-box', background: 'white', color: '#1e293b',
  }

  const backPath = adminMode ? '/admin' : '/library'
  const backLabel = adminMode ? 'Admin Panel' : 'Library'

  return (
    <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button onClick={() => navigate(backPath)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#6366f1', fontSize: '0.875rem' }}>
            <ArrowLeft size={16} /> {backLabel}
          </button>
          <span style={{ color: '#cbd5e1' }}>›</span>
          <span style={{ fontSize: '0.875rem', color: '#1e293b', fontWeight: 500 }}>
            {adminMode ? (pendingChapter ? 'Edit Chapter (Admin)' : 'Create Chapter (Admin)') : (isEditing ? 'Edit Chapter' : 'New Chapter')}
          </span>
          {adminMode && (
            <span style={{ background: '#ede9fe', color: '#6d28d9', fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>ADMIN</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isEditing && !adminMode && (
            <button onClick={() => setShowDelete(true)} style={{ padding: '0.5rem 0.9rem', border: '1px solid #fca5a5', borderRadius: '8px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#dc2626' }}>
              <Trash2 size={14} /> Delete
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!title.trim() || saving}
            style={{ padding: '0.5rem 1.1rem', border: 'none', borderRadius: '8px', background: saved ? '#d1fae5' : !title.trim() ? '#e2e8f0' : '#6366f1', cursor: title.trim() && !saving ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: saved ? '#059669' : !title.trim() ? '#94a3b8' : 'white', fontWeight: 600 }}
          >
            <Save size={14} /> {saving ? 'Saving…' : saved ? 'Saved!' : adminMode ? 'Save & Publish' : isEditing ? 'Save Changes' : 'Create Chapter'}
          </button>
        </div>
      </div>

      {/* Admin mode: exam + subject pickers */}
      {adminMode && (
        <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '12px', padding: '1.1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#7e22ce', marginBottom: '0.3rem' }}>Exam</label>
            <select
              value={selExamId}
              onChange={e => { setSelExamId(e.target.value); setSelSubjId('') }}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <optgroup label="Built-in exams">
                {EXAMS.map(ex => <option key={ex.id} value={ex.id}>{ex.fullName || ex.name}</option>)}
              </optgroup>
              {dynExams.length > 0 && (
                <optgroup label="Custom exams">
                  {dynExams.map(ex => <option key={ex.slug} value={ex.slug}>{ex.name}</option>)}
                </optgroup>
              )}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#7e22ce', marginBottom: '0.3rem' }}>Subject</label>
            <select
              value={selSubjId}
              onChange={e => setSelSubjId(e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              {builtinSubjects.length > 0 && (
                <optgroup label="Built-in subjects">
                  {builtinSubjects.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
                </optgroup>
              )}
              {dynamicSubjects.length > 0 && (
                <optgroup label="Custom subjects">
                  {dynamicSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </optgroup>
              )}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#7e22ce', marginBottom: '0.3rem' }}>Author Name</label>
            <input
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
              placeholder={user?.name || 'Author name…'}
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#7e22ce'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
          </div>
        </div>
      )}

      {/* Subject badge (non-admin) */}
      {!adminMode && selSubject && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '999px', padding: '0.3rem 0.9rem', marginBottom: '1.5rem', fontSize: '0.8rem', color: '#0369a1' }}>
          <BookOpen size={13} /> {selExam?.name} · {selSubject.icon} {selSubject.name}
        </div>
      )}

      {submitted && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '0.85rem 1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.875rem', color: '#065f46' }}>
          <span style={{ fontSize: '1.1rem' }}>✅</span>
          <strong>Chapter submitted for review!</strong> Admin will verify and publish it to the Study Library.
        </div>
      )}

      {saved && adminMode && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '0.85rem 1.1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.875rem', color: '#065f46' }}>
          <span style={{ fontSize: '1.1rem' }}>✅</span>
          <strong>Chapter published!</strong> Redirecting to Admin Panel…
        </div>
      )}

      <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* Title */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem' }}>
            Chapter Title <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Indian Constitution — 73rd Amendment" style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
        </div>

        {/* Key Points */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>⭐ Key Points</label>
            <button onClick={addKP} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', color: '#6366f1', fontSize: '0.78rem', fontWeight: 600 }}>
              <Plus size={13} /> Add
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {keyPoints.map((kp, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <input value={kp} onChange={e => updateKP(i, e.target.value)} placeholder={`Key point ${i + 1}…`} style={{ ...inputStyle, flex: 1 }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
                <button onClick={() => removeKP(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '0.3rem', flexShrink: 0 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem' }}>
            Main Content
            <span style={{ fontWeight: 400, color: '#94a3b8', marginLeft: '0.4rem' }}>Supports **bold**, *italic*, ## headings, - lists, | tables |</span>
          </label>
          <textarea
            value={content} onChange={e => setContent(e.target.value)}
            placeholder={`## Overview\n\nWrite your chapter content here.\n\n### Key Concepts\n\n- Point one\n- Point two`}
            rows={14}
            style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.875rem', lineHeight: 1.65 }}
            onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
        </div>

        {/* Subsections */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>📑 Subsections <span style={{ fontWeight: 400, color: '#94a3b8' }}>(optional)</span></label>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '0.15rem 0 0' }}>Break long chapters into named sections — a table of contents appears automatically</p>
            </div>
            <button onClick={addSubsection} style={{ background: '#6366f1', border: 'none', borderRadius: '7px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'white', fontSize: '0.78rem', fontWeight: 600, padding: '0.4rem 0.75rem', flexShrink: 0 }}>
              <Plus size={13} /> Add Subsection
            </button>
          </div>
          {subsections.length === 0 && (
            <div style={{ border: '1.5px dashed #e2e8f0', borderRadius: '10px', padding: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.82rem' }}>
              No subsections yet — click "Add Subsection" to break this chapter into sections
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {subsections.map((sub, idx) => {
              const isOpen = expandedSubs[sub.id] !== false
              return (
                <div key={sub.id} style={{ border: '1.5px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 0.85rem', background: '#f8fafc', borderBottom: isOpen ? '1px solid #e2e8f0' : 'none' }}>
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, minWidth: '20px' }}>#{idx + 1}</span>
                    <input value={sub.title} onChange={e => updateSub(sub.id, 'title', e.target.value)} placeholder="Subsection title…"
                      style={{ flex: 1, border: 'none', background: 'transparent', fontSize: '0.875rem', fontWeight: 600, color: '#1e293b', outline: 'none', padding: 0 }} />
                    <button onClick={() => toggleSub(sub.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '2px', display: 'flex' }}>
                      {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    <button onClick={() => removeSub(sub.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', padding: '2px', display: 'flex' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {isOpen && (
                    <div style={{ padding: '0.75rem' }}>
                      <textarea value={sub.content} onChange={e => updateSub(sub.id, 'content', e.target.value)}
                        placeholder={`Content for "${sub.title || 'this subsection'}"…\n\nSupports **bold**, ## headings, - lists, | tables |`}
                        rows={8}
                        style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.65 }}
                        onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* YouTube Videos */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <PlayCircle size={14} color="#dc2626" /> YouTube Videos <span style={{ fontWeight: 400, color: '#94a3b8' }}>(supplementary — optional)</span>
              </label>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '0.15rem 0 0' }}>Only public YouTube URLs. Channel name and link to original are always shown.</p>
            </div>
            <button onClick={addVideo} style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '7px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#dc2626', fontSize: '0.78rem', fontWeight: 600, padding: '0.4rem 0.75rem', flexShrink: 0 }}>
              <Plus size={13} /> Add Video
            </button>
          </div>
          {videos.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {videos.map((v) => {
                const videoId = extractYouTubeId(v.url)
                return (
                  <div key={v.id} style={{ border: '1.5px solid #fca5a5', borderRadius: '10px', padding: '0.85rem', background: '#fff5f5' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      <input value={v.url} onChange={e => updateVideo(v.id, 'url', e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                        style={{ ...inputStyle, flex: 2, minWidth: '200px' }}
                        onFocus={e => e.target.style.borderColor = '#dc2626'} onBlur={e => e.target.style.borderColor = '#fca5a5'} />
                      <button onClick={() => removeVideo(v.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', padding: '4px', display: 'flex', alignSelf: 'center' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <input value={v.videoTitle} onChange={e => updateVideo(v.id, 'videoTitle', e.target.value)}
                        placeholder="Video title…"
                        style={{ ...inputStyle, flex: 1, minWidth: '140px', fontSize: '0.82rem' }}
                        onFocus={e => e.target.style.borderColor = '#dc2626'} onBlur={e => e.target.style.borderColor = '#fca5a5'} />
                      <input value={v.channelName} onChange={e => updateVideo(v.id, 'channelName', e.target.value)}
                        placeholder="Channel name (e.g. BYJU's IAS)…"
                        style={{ ...inputStyle, flex: 1, minWidth: '140px', fontSize: '0.82rem' }}
                        onFocus={e => e.target.style.borderColor = '#dc2626'} onBlur={e => e.target.style.borderColor = '#fca5a5'} />
                    </div>
                    {videoId && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#16a34a' }}>
                        ✓ Valid YouTube ID: {videoId}
                      </div>
                    )}
                    {v.url && !videoId && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#dc2626' }}>
                        ✗ Could not extract YouTube video ID from this URL
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Previous Year Questions */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>📋 Previous Year Questions <span style={{ fontWeight: 400, color: '#94a3b8' }}>(optional)</span></label>
            <button onClick={addQ} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', color: '#6366f1', fontSize: '0.78rem', fontWeight: 600 }}>
              <Plus size={13} /> Add
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {prevYearQs.map((q, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <input value={q} onChange={e => updateQ(i, e.target.value)} placeholder={`Question ${i + 1}…`} style={{ ...inputStyle, flex: 1 }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
                <button onClick={() => removeQ(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '0.3rem', flexShrink: 0 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Delete confirmation */}
      {showDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', width: '100%', maxWidth: '380px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <h3 style={{ fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>Delete Chapter?</h3>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.25rem' }}>"<strong>{title}</strong>" will be permanently deleted.</p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => setShowDelete(false)} style={{ flex: 1, padding: '0.65rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', color: '#475569' }}>Cancel</button>
              <button onClick={handleDelete} style={{ flex: 1, padding: '0.65rem', background: '#dc2626', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', color: 'white', fontWeight: 600 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
