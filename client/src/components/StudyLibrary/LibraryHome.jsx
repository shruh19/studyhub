import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EXAMS } from '../../data/kasContent'
import { ChevronRight, BookOpen, Plus, Pencil, Users, Search, X } from 'lucide-react'
import { useCustomChapters } from '../../hooks/useCustomChapters'
import { useAuth } from '../../context/AuthContext'
import { usePageSEO } from '../../hooks/usePageSEO'
import { api } from '../../api/studyhubApi'

function rankChapters(items, query) {
  if (!query.trim()) return items
  const q = query.trim().toLowerCase()
  return items
    .map(item => {
      const title = (item.title || '').toLowerCase()
      const sub = (item.subjectName || '').toLowerCase()
      const content = (item.keyPoints || []).join(' ').toLowerCase()
      let sc = 0
      if (title === q) sc += 100
      else if (title.startsWith(q)) sc += 80
      else if (title.split(/\s+/).some(w => w.startsWith(q))) sc += 60
      else if (title.includes(q)) sc += 50
      if (sub.includes(q)) sc += 25
      if (content.includes(q)) sc += 15
      return { ...item, sc }
    })
    .filter(x => x.sc > 0)
    .sort((a, b) => b.sc - a.sc)
}

export default function LibraryHome() {
  const [selectedExam, setSelectedExam] = useState(EXAMS[0])
  const { user } = useAuth()
  const { chapters: customChapters } = useCustomChapters(user?.id)
  const navigate = useNavigate()
  const [communityChapters, setCommunityChapters] = useState([])
  const [query, setQuery] = useState('')
  const [expandedSubjects, setExpandedSubjects] = useState({})
  const [dynExams, setDynExams] = useState([])
  const [dynSubs,  setDynSubs]  = useState([])

  const SHOW_LIMIT = 5

  usePageSEO({
    title: `${selectedExam.name} Study Library — Chapters & Notes`,
    description: `Browse ${selectedExam.name} syllabus chapters and study notes. Indian History, Polity, Geography, Economy, Environment and more — free online.`,
  })

  useEffect(() => {
    const load = () => api.getDynamicExams()
      .then(data => setDynExams(Array.isArray(data) ? data : []))
      .catch(() => setTimeout(load, 8000))
    load()
  }, [])

  useEffect(() => {
    if (!selectedExam) return
    api.getDynamicSubjects(selectedExam.id)
      .then(data => setDynSubs(Array.isArray(data) ? data : []))
      .catch(() => setDynSubs([]))
  }, [selectedExam?.id])

  useEffect(() => {
    api.getPublishedChapters(selectedExam.id)
      .then(data => {
        // Normalize snake_case API fields to camelCase for the UI
        const normalized = (Array.isArray(data) ? data : []).map(c => ({
          ...c,
          examId:     c.exam_id,
          subjectId:  c.subject_id,
          keyPoints:  c.key_points,
          authorName: c.author_name,
        }))
        setCommunityChapters(normalized)
      })
      .catch(() => setCommunityChapters([]))
  }, [selectedExam.id])

  // Merge hardcoded exams with dynamic exams
  const allExams = useMemo(() => [
    ...EXAMS,
    ...dynExams.map(e => ({
      id: e.slug,
      name: e.name,
      data: { subjects: [] },   // built-in subjects are empty; dynSubs provides them
    })),
  ], [dynExams])

  // For the selected exam, combine built-in subjects with dynamic subjects
  const effectiveSubjects = useMemo(() => {
    const builtin = selectedExam?.data?.subjects || []
    const dynamic = dynSubs.map(s => ({ id: s.slug, name: s.name, chapters: [] }))
    return [...builtin, ...dynamic]
  }, [selectedExam, dynSubs])

  // Flat list of all chapters for search
  const allChapters = useMemo(() => {
    const items = []
    for (const subject of effectiveSubjects) {
      for (const ch of (subject.chapters || [])) {
        items.push({ id: ch.id, title: ch.title, subjectName: subject.name, subjectId: subject.id, examId: selectedExam.id, type: 'builtin', keyPoints: ch.keyPoints || [] })
      }
      for (const ch of customChapters.filter(c => c.examId === selectedExam.id && c.subjectId === subject.id)) {
        items.push({ id: ch.id, title: ch.title, subjectName: subject.name, subjectId: subject.id, examId: selectedExam.id, type: 'custom', keyPoints: ch.keyPoints || [] })
      }
      for (const ch of communityChapters.filter(c => c.subjectId === subject.id)) {
        items.push({ id: ch.id, title: ch.title, subjectName: subject.name, subjectId: subject.id, examId: selectedExam.id, type: 'community', authorName: ch.authorName, keyPoints: ch.keyPoints || [] })
      }
    }
    return items
  }, [selectedExam, effectiveSubjects, customChapters, communityChapters])

  const searchResults = useMemo(() => rankChapters(allChapters, query), [allChapters, query])
  const isSearching = query.trim().length > 0

  const typeStyle = { builtin: { bg: 'transparent', icon: <BookOpen size={14} color="#6366f1" />, color: '#475569' }, custom: { bg: '#fdf4ff', icon: <Pencil size={13} color="#7c3aed" />, color: '#6d28d9' }, community: { bg: '#f0fdf4', icon: <Users size={13} color="#16a34a" />, color: '#15803d' } }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>
        Study Library
      </h1>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Select an exam and browse subjects and chapters
      </p>

      {/* Exam Selector */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {allExams.map(exam => (
          <button
            key={exam.id}
            onClick={() => { setSelectedExam(exam); setQuery('') }}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: '999px', border: '1.5px solid',
              borderColor: selectedExam.id === exam.id ? '#6366f1' : '#e2e8f0',
              background: selectedExam.id === exam.id ? '#6366f1' : 'white',
              color: selectedExam.id === exam.id ? 'white' : '#475569',
              fontWeight: 500, cursor: 'pointer', fontSize: '0.875rem',
            }}
          >
            {exam.name}
          </button>
        ))}
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', marginBottom: '1.5rem', maxWidth: '460px' }}>
        <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={`Search chapters in ${selectedExam.name}…`}
          style={{ width: '100%', paddingLeft: '2.1rem', paddingRight: query ? '2.1rem' : '1rem', paddingTop: '0.55rem', paddingBottom: '0.55rem', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.875rem', outline: 'none', background: 'white', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
          onFocus={e => e.target.style.borderColor = '#a5b4fc'}
          onBlur={e => e.target.style.borderColor = '#e2e8f0'}
        />
        {query && (
          <button onClick={() => setQuery('')} style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: '2px' }}>
            <X size={14} />
          </button>
        )}
      </div>

      {/* Search results view */}
      {isSearching ? (
        <div>
          <div style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500 }}>
              {searchResults.length > 0 ? `${searchResults.length} result${searchResults.length !== 1 ? 's' : ''} ranked by relevance` : 'No chapters match your search'}
            </span>
            {searchResults.length > 0 && (
              <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>— best match first</span>
            )}
          </div>
          <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
            {searchResults.map((ch, i) => {
              const ts = typeStyle[ch.type]
              return (
                <Link
                  key={ch.id}
                  to={`/library/${ch.examId}/${ch.subjectId}/${ch.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.85rem 1.25rem', borderBottom: i < searchResults.length - 1 ? '1px solid #f8fafc' : 'none', background: ts.bg, transition: 'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = ts.bg}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{ts.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: ts.color }}>{ch.title}</span>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '1px' }}>
                        {ch.subjectName}
                        {ch.type === 'community' && ch.authorName && ` · by ${ch.authorName}`}
                      </div>
                    </div>
                    {i === 0 && (
                      <span style={{ fontSize: '0.68rem', background: '#6366f1', color: 'white', borderRadius: '999px', padding: '1px 7px', fontWeight: 700, flexShrink: 0 }}>Top</span>
                    )}
                    <ChevronRight size={14} color="#cbd5e1" style={{ flexShrink: 0 }} />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      ) : (
        /* Normal subjects grid */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
          {effectiveSubjects.map(subject => {
            const userChapters = customChapters.filter(c => c.examId === selectedExam.id && c.subjectId === subject.id)
            const sharedChapters = communityChapters.filter(c => c.subjectId === subject.id)
            const totalChapters = subject.chapters.length + userChapters.length + sharedChapters.length

            return (
              <div
                key={subject.id}
                style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}
              >
                {/* Subject header */}
                <div style={{ padding: '1.25rem', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{subject.icon}</div>
                  <h3 style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>{subject.name}</h3>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{totalChapters} chapter{totalChapters !== 1 ? 's' : ''}</span>
                    {userChapters.length > 0 && (
                      <span style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: '999px', padding: '1px 7px', fontSize: '0.72rem', fontWeight: 600 }}>
                        {userChapters.length} yours
                      </span>
                    )}
                    {sharedChapters.length > 0 && (
                      <span style={{ background: '#f0fdf4', color: '#15803d', borderRadius: '999px', padding: '1px 7px', fontSize: '0.72rem', fontWeight: 600 }}>
                        {sharedChapters.length} community
                      </span>
                    )}
                  </div>
                </div>

                {/* Chapter list */}
                <div>
                  {(() => {
                    const all = [
                      ...subject.chapters.map(ch => ({ ...ch, _type: 'builtin' })),
                      ...userChapters.map(ch => ({ ...ch, _type: 'custom' })),
                      ...sharedChapters.map(ch => ({ ...ch, _type: 'community' })),
                    ]
                    const isExpanded = expandedSubjects[subject.id]
                    const visible = isExpanded ? all : all.slice(0, SHOW_LIMIT)
                    const hiddenCount = all.length - SHOW_LIMIT

                    return (
                      <>
                        {visible.map(chapter => {
                          if (chapter._type === 'builtin') return (
                            <Link key={chapter.id} to={`/library/${selectedExam.id}/${subject.id}/${chapter.id}`} style={{ textDecoration: 'none' }}>
                              <div
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem', borderBottom: '1px solid #f8fafc', transition: 'background 0.1s' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <BookOpen size={14} color="#6366f1" />
                                  <span style={{ fontSize: '0.85rem', color: '#475569' }}>{chapter.title}</span>
                                </div>
                                <ChevronRight size={14} color="#cbd5e1" />
                              </div>
                            </Link>
                          )
                          if (chapter._type === 'custom') return (
                            <div key={chapter.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem', borderBottom: '1px solid #f8fafc', background: '#fdf4ff', transition: 'background 0.1s' }}
                              onMouseEnter={e => e.currentTarget.style.background = '#f5f0ff'}
                              onMouseLeave={e => e.currentTarget.style.background = '#fdf4ff'}
                            >
                              <Link to={`/library/${selectedExam.id}/${subject.id}/${chapter.id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                                <Pencil size={13} color="#7c3aed" />
                                <span style={{ fontSize: '0.85rem', color: '#6d28d9', fontWeight: 500 }}>{chapter.title}</span>
                              </Link>
                              <button onClick={() => navigate(`/library/edit-chapter/${chapter.id}`)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#a78bfa', padding: '2px', marginLeft: '0.4rem', display: 'flex' }}>
                                <Pencil size={13} />
                              </button>
                            </div>
                          )
                          return (
                            <Link key={chapter.id} to={`/library/${selectedExam.id}/${subject.id}/${chapter.id}`} style={{ textDecoration: 'none' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem', borderBottom: '1px solid #f8fafc', background: '#f0fdf4', transition: 'background 0.1s' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#dcfce7'}
                                onMouseLeave={e => e.currentTarget.style.background = '#f0fdf4'}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                                  <Users size={13} color="#16a34a" />
                                  <div>
                                    <span style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: 500, display: 'block' }}>{chapter.title}</span>
                                    <span style={{ fontSize: '0.72rem', color: '#86efac' }}>by {chapter.authorName}</span>
                                  </div>
                                </div>
                                <ChevronRight size={14} color="#86efac" />
                              </div>
                            </Link>
                          )
                        })}

                        {/* Show more / less */}
                        {hiddenCount > 0 && (
                          <button
                            onClick={() => setExpandedSubjects(e => ({ ...e, [subject.id]: !isExpanded }))}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', width: '100%', padding: '0.6rem 1.25rem', background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', fontSize: '0.8rem', fontWeight: 600, borderBottom: '1px solid #f8fafc' }}
                            onMouseEnter={e => e.currentTarget.style.background = '#f0f9ff'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            {isExpanded
                              ? '↑ Show less'
                              : `↓ Show ${hiddenCount} more chapter${hiddenCount !== 1 ? 's' : ''}`}
                          </button>
                        )}

                        {/* Add Chapter button */}
                        <button
                          onClick={() => navigate(`/library/new-chapter/${selectedExam.id}/${subject.id}`)}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', padding: '0.7rem 1.25rem', background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', fontSize: '0.82rem', fontWeight: 600, borderTop: '1px dashed #e0e7ff' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#f0f9ff'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <Plus size={14} /> Add your chapter
                        </button>
                      </>
                    )
                  })()}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
