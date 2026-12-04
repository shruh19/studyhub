import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Save, BookOpen } from 'lucide-react'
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
