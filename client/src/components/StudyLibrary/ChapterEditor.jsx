import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Save, BookOpen, ChevronDown, ChevronUp, GripVertical } from 'lucide-react'
import { useCustomChapters } from '../../hooks/useCustomChapters'
import { useAuth } from '../../context/AuthContext'
import { API_BASE } from '../../config'
import { EXAMS } from '../../data/kasContent'

export default function ChapterEditor() {
  const { examId, subjectId, chapterId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addChapter, updateChapter, deleteChapter, getChapter } = useCustomChapters(user?.id)

  const isEditing = Boolean(chapterId)
  const existing = isEditing ? getChapter(chapterId) : null

  const exam = EXAMS.find(e => e.id === (examId || existing?.examId))
  const subject = exam?.data.subjects.find(s => s.id === (subjectId || existing?.subjectId))

  const [title, setTitle] = useState(existing?.title || '')
  const [content, setContent] = useState(existing?.content || '')
  const [keyPoints, setKeyPoints] = useState(existing?.keyPoints || [''])
  const [prevYearQs, setPrevYearQs] = useState(existing?.previousYearQs || [''])
  const [subsections, setSubsections] = useState(existing?.subsections || [])
  const [expandedSubs, setExpandedSubs] = useState({})
  const [saved, setSaved] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const effectiveExamId = examId || existing?.examId
  const effectiveSubjectId = subjectId || existing?.subjectId

  const handleSave = async () => {
    if (!title.trim()) return
    const cleanKP = keyPoints.filter(k => k.trim())
    const cleanQs = prevYearQs.filter(q => q.trim())
    const cleanSubs = subsections.filter(s => s.title.trim())

    let chId = chapterId
    if (isEditing) {
      updateChapter(chapterId, { title, content, keyPoints: cleanKP, previousYearQs: cleanQs, subsections: cleanSubs })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } else {
      const ch = addChapter({ examId: effectiveExamId, subjectId: effectiveSubjectId, title, content, keyPoints: cleanKP, previousYearQs: cleanQs, subsections: cleanSubs })
      chId = ch.id
      navigate(`/library/${effectiveExamId}/${effectiveSubjectId}/${ch.id}`)
    }

    fetch(`${API_BASE}/api/admin/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: isEditing ? 'updated' : 'created', userId: user?.id, userName: user?.name, examId: effectiveExamId, subjectId: effectiveSubjectId, chapterId: chId, title, keyPoints: cleanKP, previousYearQs: cleanQs, content }),
    }).catch(() => {})
  }

  const handleDelete = () => { deleteChapter(chapterId); navigate('/library') }

  const updateKP = (i, val) => setKeyPoints(kp => { const n = [...kp]; n[i] = val; return n })
  const addKP = () => setKeyPoints(kp => [...kp, ''])
  const removeKP = (i) => setKeyPoints(kp => kp.length > 1 ? kp.filter((_, idx) => idx !== i) : kp)

  const updateQ = (i, val) => setPrevYearQs(qs => { const n = [...qs]; n[i] = val; return n })
  const addQ = () => setPrevYearQs(qs => [...qs, ''])
  const removeQ = (i) => setPrevYearQs(qs => qs.length > 1 ? qs.filter((_, idx) => idx !== i) : qs)

  const addSubsection = () => {
    const id = `sub-${Date.now()}`
    setSubsections(ss => [...ss, { id, title: '', content: '' }])
    setExpandedSubs(e => ({ ...e, [id]: true }))
  }
  const updateSub = (id, field, val) => setSubsections(ss => ss.map(s => s.id === id ? { ...s, [field]: val } : s))
  const removeSub = (id) => setSubsections(ss => ss.filter(s => s.id !== id))
  const toggleSub = (id) => setExpandedSubs(e => ({ ...e, [id]: !e[id] }))

  const inputStyle = {
    width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px',
    padding: '0.65rem 0.75rem', fontSize: '0.9rem', outline: 'none',
    boxSizing: 'border-box', background: 'white', color: '#1e293b',
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button onClick={() => navigate('/library')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#6366f1', fontSize: '0.875rem' }}>
            <ArrowLeft size={16} /> Library
          </button>
          <span style={{ color: '#cbd5e1' }}>›</span>
          {subject && <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{subject.name}</span>}
          <span style={{ color: '#cbd5e1' }}>›</span>
          <span style={{ fontSize: '0.875rem', color: '#1e293b', fontWeight: 500 }}>{isEditing ? 'Edit Chapter' : 'New Chapter'}</span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isEditing && (
            <button onClick={() => setShowDelete(true)} style={{ padding: '0.5rem 0.9rem', border: '1px solid #fca5a5', borderRadius: '8px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#dc2626' }}>
              <Trash2 size={14} /> Delete
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!title.trim()}
            style={{ padding: '0.5rem 1.1rem', border: 'none', borderRadius: '8px', background: saved ? '#d1fae5' : !title.trim() ? '#e2e8f0' : '#6366f1', cursor: title.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: saved ? '#059669' : !title.trim() ? '#94a3b8' : 'white', fontWeight: 600 }}
          >
            <Save size={14} /> {saved ? 'Saved!' : isEditing ? 'Save Changes' : 'Create Chapter'}
          </button>
        </div>
      </div>

      {/* Subject badge */}
      {subject && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '999px', padding: '0.3rem 0.9rem', marginBottom: '1.5rem', fontSize: '0.8rem', color: '#0369a1' }}>
          <BookOpen size={13} /> {exam?.name} · {subject.icon} {subject.name}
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
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '0.15rem 0 0' }}>Break long chapters into named sections — a table of contents will appear automatically</p>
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
                  {/* Subsection header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 0.85rem', background: '#f8fafc', borderBottom: isOpen ? '1px solid #e2e8f0' : 'none' }}>
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, minWidth: '20px' }}>#{idx + 1}</span>
                    <input
                      value={sub.title}
                      onChange={e => updateSub(sub.id, 'title', e.target.value)}
                      placeholder="Subsection title…"
                      style={{ flex: 1, border: 'none', background: 'transparent', fontSize: '0.875rem', fontWeight: 600, color: '#1e293b', outline: 'none', padding: 0 }}
                    />
                    <button onClick={() => toggleSub(sub.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '2px', display: 'flex' }}>
                      {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    <button onClick={() => removeSub(sub.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', padding: '2px', display: 'flex' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {/* Subsection content */}
                  {isOpen && (
                    <div style={{ padding: '0.75rem' }}>
                      <textarea
                        value={sub.content}
                        onChange={e => updateSub(sub.id, 'content', e.target.value)}
                        placeholder={`Content for "${sub.title || 'this subsection'}"…\n\nSupports **bold**, ## headings, - lists, | tables |`}
                        rows={8}
                        style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.65 }}
                        onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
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
import { useCustomChapters } from '../../hooks/useCustomChapters'
import { useAuth } from '../../context/AuthContext'
import { API_BASE } from '../../config'
import { EXAMS } from '../../data/kasContent'

export default function ChapterEditor() {
  const { examId, subjectId, chapterId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addChapter, updateChapter, deleteChapter, getChapter } = useCustomChapters(user?.id)

  const isEditing = Boolean(chapterId)
  const existing = isEditing ? getChapter(chapterId) : null

  const exam = EXAMS.find(e => e.id === (examId || existing?.examId))
  const subject = exam?.data.subjects.find(s => s.id === (subjectId || existing?.subjectId))

  const [title, setTitle] = useState(existing?.title || '')
  const [content, setContent] = useState(existing?.content || '')
  const [keyPoints, setKeyPoints] = useState(existing?.keyPoints || [''])
  const [prevYearQs, setPrevYearQs] = useState(existing?.previousYearQs || [''])
  const [saved, setSaved] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const effectiveExamId = examId || existing?.examId
  const effectiveSubjectId = subjectId || existing?.subjectId

  const handleSave = async () => {
    if (!title.trim()) return
    const cleanKP = keyPoints.filter(k => k.trim())
    const cleanQs = prevYearQs.filter(q => q.trim())

    let chId = chapterId
    if (isEditing) {
      updateChapter(chapterId, { title, content, keyPoints: cleanKP, previousYearQs: cleanQs })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } else {
      const ch = addChapter({ examId: effectiveExamId, subjectId: effectiveSubjectId, title, content, keyPoints: cleanKP, previousYearQs: cleanQs })
      chId = ch.id
      navigate(`/library/${effectiveExamId}/${effectiveSubjectId}/${ch.id}`)
    }

    // Log activity to admin
    fetch(`${API_BASE}/api/admin/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: isEditing ? 'updated' : 'created',
        userId: user?.id,
        userName: user?.name,
        examId: effectiveExamId,
        subjectId: effectiveSubjectId,
        chapterId: chId,
        title,
        keyPoints: cleanKP,
        previousYearQs: cleanQs,
        content,
      }),
    }).catch(() => { /* non-fatal */ })
  }

  const handleDelete = () => {
    deleteChapter(chapterId)
    navigate('/library')
  }

  const updateKP = (i, val) => setKeyPoints(kp => { const n = [...kp]; n[i] = val; return n })
  const addKP = () => setKeyPoints(kp => [...kp, ''])
  const removeKP = (i) => setKeyPoints(kp => kp.length > 1 ? kp.filter((_, idx) => idx !== i) : kp)

  const updateQ = (i, val) => setPrevYearQs(qs => { const n = [...qs]; n[i] = val; return n })
  const addQ = () => setPrevYearQs(qs => [...qs, ''])
  const removeQ = (i) => setPrevYearQs(qs => qs.length > 1 ? qs.filter((_, idx) => idx !== i) : qs)

  const inputStyle = {
    width: '100%', border: '1.5px solid #e2e8f0', borderRadius: '8px',
    padding: '0.65rem 0.75rem', fontSize: '0.9rem', outline: 'none',
    boxSizing: 'border-box', background: 'white', color: '#1e293b',
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '860px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={() => navigate('/library')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#6366f1', fontSize: '0.875rem' }}
          >
            <ArrowLeft size={16} /> Library
          </button>
          <span style={{ color: '#cbd5e1' }}>›</span>
          {subject && <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{subject.name}</span>}
          <span style={{ color: '#cbd5e1' }}>›</span>
          <span style={{ fontSize: '0.875rem', color: '#1e293b', fontWeight: 500 }}>
            {isEditing ? 'Edit Chapter' : 'New Chapter'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isEditing && (
            <button
              onClick={() => setShowDelete(true)}
              style={{ padding: '0.5rem 0.9rem', border: '1px solid #fca5a5', borderRadius: '8px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#dc2626' }}
            >
              <Trash2 size={14} /> Delete
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!title.trim()}
            style={{ padding: '0.5rem 1.1rem', border: 'none', borderRadius: '8px', background: saved ? '#d1fae5' : !title.trim() ? '#e2e8f0' : '#6366f1', cursor: title.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: saved ? '#059669' : !title.trim() ? '#94a3b8' : 'white', fontWeight: 600 }}
          >
            <Save size={14} /> {saved ? 'Saved!' : isEditing ? 'Save Changes' : 'Create Chapter'}
          </button>
        </div>
      </div>

      {/* Subject badge */}
      {subject && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '999px', padding: '0.3rem 0.9rem', marginBottom: '1.5rem', fontSize: '0.8rem', color: '#0369a1' }}>
          <BookOpen size={13} />
          {exam?.name} · {subject.icon} {subject.name}
        </div>
      )}

      <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* Title */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem' }}>
            Chapter Title <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Indian Constitution — 73rd Amendment"
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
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
                <input
                  value={kp}
                  onChange={e => updateKP(i, e.target.value)}
                  placeholder={`Key point ${i + 1}…`}
                  style={{ ...inputStyle, flex: 1 }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
                <button onClick={() => removeKP(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '0.3rem', flexShrink: 0 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.4rem' }}>
            Content
            <span style={{ fontWeight: 400, color: '#94a3b8', marginLeft: '0.4rem' }}>Supports **bold**, *italic*, ## headings, - lists, | tables |</span>
          </label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={`## Overview\n\nWrite your chapter content here.\n\n### Key Concepts\n\n- Point one\n- Point two\n\n### Summary\n\nYour summary...`}
            rows={18}
            style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.875rem', lineHeight: 1.65 }}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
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
                <input
                  value={q}
                  onChange={e => updateQ(i, e.target.value)}
                  placeholder={`Question ${i + 1}…`}
                  style={{ ...inputStyle, flex: 1 }}
                  onFocus={e => e.target.style.borderColor = '#6366f1'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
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
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
              "<strong>{title}</strong>" will be permanently deleted.
            </p>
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
