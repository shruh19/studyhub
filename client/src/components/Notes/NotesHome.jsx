import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Search, Trash2, FileText, ChevronRight, BookOpen, Check, X } from 'lucide-react'
import { useNotes } from '../../hooks/useNotes'
import { useAuth } from '../../context/AuthContext'
import PricingModal from '../Premium/PricingModal'
import { usePageSEO } from '../../hooks/usePageSEO'

function rankNotes(notes, query) {
  if (!query.trim()) return notes
  const q = query.trim().toLowerCase()
  return notes
    .map(n => {
      const title = (n.title || '').toLowerCase()
      const content = (n.content || '').replace(/<[^>]*>/g, ' ').toLowerCase()
      const subject = (n.subject || '').toLowerCase()
      let sc = 0
      if (title === q) sc += 100
      else if (title.startsWith(q)) sc += 80
      else if (title.split(/\s+/).some(w => w.startsWith(q))) sc += 60
      else if (title.includes(q)) sc += 50
      if (subject.includes(q)) sc += 20
      if (content.includes(q)) sc += Math.min((content.split(q).length - 1) * 4, 20)
      return { note: n, sc }
    })
    .filter(x => x.sc > 0)
    .sort((a, b) => b.sc - a.sc)
    .map(x => x.note)
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export default function NotesHome() {
  const { user, isPremium } = useAuth()
  const { notes, sections, addNote, deleteNote, addSection, deleteSection, totalWordCount, FREE_WORD_LIMIT } = useNotes(user?.id)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [showPricing, setShowPricing] = useState(false)
  const [activeSection, setActiveSection] = useState('all')
  const [addingSection, setAddingSection] = useState(false)
  const [newSectionName, setNewSectionName] = useState('')

  usePageSEO({
    title: 'My Study Notes',
    description: 'Your personal KAS and IAS study notes. Create, edit and organise rich-text notes with highlights, PDF export and sharing.',
  })

  const filtered = useMemo(() => {
    let base = activeSection === 'all' ? notes : notes.filter(n => n.subject === activeSection)
    return rankNotes(base, query)
  }, [notes, query, activeSection])

  const countForSection = (sec) => sec === 'all' ? notes.length : notes.filter(n => n.subject === sec).length

  const handleNewPage = () => {
    if (!isPremium && totalWordCount >= FREE_WORD_LIMIT) { setShowPricing(true); return }
    const id = addNote({ title: 'Untitled Note', content: '', subject: activeSection === 'all' ? '' : activeSection })
    navigate(`/notes/${id}`)
  }

  const handleAddSection = () => {
    if (!newSectionName.trim()) return
    addSection(newSectionName.trim())
    setActiveSection(newSectionName.trim())
    setNewSectionName('')
    setAddingSection(false)
  }

  const handleDeleteSection = (e, sec) => {
    e.stopPropagation()
    if (!window.confirm(`Delete section "${sec}"? Notes inside will move to All Notes.`)) return
    deleteSection(sec)
    if (activeSection === sec) setActiveSection('all')
  }

  const sectionColors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
  const colorFor = (sec) => sectionColors[sections.indexOf(sec) % sectionColors.length]

  return (
    <div style={{ display: 'flex', height: '100%', background: '#f8fafc' }}>

      {/* Left sidebar — Sections (OneNote style) */}
      <div style={{ width: '220px', minWidth: '220px', background: 'white', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', height: '100%' }}>

        {/* Sections header + Add button */}
        <div style={{ padding: '1rem 0.75rem 0.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Sections</span>
          <button
            onClick={() => { setAddingSection(true); setNewSectionName('') }}
            title="Add new section"
            style={{ background: '#eff6ff', border: 'none', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', color: '#6366f1' }}
          >
            <Plus size={14} />
          </button>
        </div>

        {/* New section input — appears at top when adding */}
        {addingSection && (
          <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '0.3rem' }}>
            <input
              autoFocus
              value={newSectionName}
              onChange={e => setNewSectionName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddSection(); if (e.key === 'Escape') setAddingSection(false) }}
              placeholder="Section name…"
              style={{ flex: 1, padding: '0.35rem 0.5rem', border: '1.5px solid #6366f1', borderRadius: '5px', fontSize: '0.8rem', outline: 'none', minWidth: 0 }}
            />
            <button onClick={handleAddSection} style={{ background: '#6366f1', border: 'none', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0 6px', color: 'white' }}>
              <Check size={13} />
            </button>
            <button onClick={() => setAddingSection(false)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0 6px', color: '#64748b' }}>
              <X size={13} />
            </button>
          </div>
        )}

        {/* Section list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.4rem 0.5rem' }}>
          {/* All Notes */}
          <button
            onClick={() => setActiveSection('all')}
            style={{ width: '100%', textAlign: 'left', padding: '0.55rem 0.75rem', borderRadius: '7px', border: 'none', background: activeSection === 'all' ? '#eff6ff' : 'transparent', color: activeSection === 'all' ? '#4f46e5' : '#374151', fontWeight: activeSection === 'all' ? 700 : 400, fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={15} /> All Notes
            </span>
            <span style={{ fontSize: '0.72rem', background: activeSection === 'all' ? '#6366f1' : '#e2e8f0', color: activeSection === 'all' ? 'white' : '#64748b', borderRadius: '999px', padding: '1px 7px', fontWeight: 600 }}>{notes.length}</span>
          </button>

          {/* Named sections */}
          {sections.map(sec => (
            <div
              key={sec}
              onClick={() => setActiveSection(sec)}
              style={{ display: 'flex', alignItems: 'center', padding: '0.55rem 0.75rem', borderRadius: '7px', background: activeSection === sec ? '#eff6ff' : 'transparent', marginBottom: '2px', cursor: 'pointer' }}
              onMouseEnter={e => { if (activeSection !== sec) e.currentTarget.style.background = '#f8fafc' }}
              onMouseLeave={e => { if (activeSection !== sec) e.currentTarget.style.background = 'transparent' }}
            >
              {/* Color tab (like OneNote section tabs) */}
              <div style={{ width: '4px', height: '18px', borderRadius: '2px', background: colorFor(sec), marginRight: '0.6rem', flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: activeSection === sec ? 700 : 400, color: activeSection === sec ? '#4f46e5' : '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sec}</span>
              <span style={{ fontSize: '0.72rem', background: activeSection === sec ? '#6366f1' : '#e2e8f0', color: activeSection === sec ? 'white' : '#64748b', borderRadius: '999px', padding: '1px 7px', fontWeight: 600, flexShrink: 0, marginLeft: '0.3rem' }}>{countForSection(sec)}</span>
              <button
                onClick={(e) => handleDeleteSection(e, sec)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#cbd5e1', padding: '2px 2px 2px 4px', display: 'flex', flexShrink: 0 }}
                onMouseEnter={e => { e.stopPropagation(); e.currentTarget.style.color = '#dc2626' }}
                onMouseLeave={e => { e.stopPropagation(); e.currentTarget.style.color = '#cbd5e1' }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          {sections.length === 0 && (
            <div style={{ padding: '1rem 0.5rem', textAlign: 'center', color: '#cbd5e1', fontSize: '0.75rem' }}>
              Click <strong style={{ color: '#6366f1' }}>+</strong> to add a section
            </div>
          )}
        </div>
      </div>

      {/* Right panel — Pages list */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top bar */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #e2e8f0', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
            {activeSection !== 'all' && (
              <div style={{ width: '5px', height: '22px', borderRadius: '3px', background: colorFor(activeSection), flexShrink: 0 }} />
            )}
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', whiteSpace: 'nowrap' }}>
              {activeSection === 'all' ? 'All Notes' : activeSection}
            </h2>
            <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
              <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text" value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search notes..."
                style={{ width: '100%', paddingLeft: '2rem', paddingRight: '0.75rem', paddingTop: '0.45rem', paddingBottom: '0.45rem', border: '1px solid #e2e8f0', borderRadius: '7px', fontSize: '0.82rem', outline: 'none', background: '#f8fafc', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <button
            onClick={handleNewPage}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap' }}
          >
            <Plus size={15} /> Add Page
          </button>
        </div>

        {/* Pages list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 1rem' }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#94a3b8' }}>
              <BookOpen size={40} style={{ margin: '0 auto 1rem', display: 'block', opacity: 0.3 }} />
              <p style={{ fontWeight: 500, fontSize: '0.9rem' }}>{query ? 'No notes match your search' : 'No pages in this section yet'}</p>
              {!query && (
                <button onClick={handleNewPage} style={{ marginTop: '0.75rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', padding: '0.5rem 1.25rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}>
                  + Add first page
                </button>
              )}
            </div>
          ) : (
            filtered.map(note => (
              <div
                key={note.id}
                onClick={() => navigate(`/notes/${note.id}`)}
                style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1rem 1.1rem', marginBottom: '0.5rem', cursor: 'pointer', transition: 'all 0.1s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#a5b4fc'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(99,102,241,0.08)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>{formatDate(note.updatedAt)}</span>
                      <span style={{ color: '#cbd5e1' }}>·</span>
                      <span>{formatTime(note.updatedAt)}</span>
                      {note.subject && activeSection === 'all' && (
                        <><span style={{ color: '#cbd5e1' }}>·</span>
                        <span style={{ background: '#eff6ff', color: '#4f46e5', borderRadius: '4px', padding: '1px 6px', fontWeight: 600 }}>{note.subject}</span></>
                      )}
                    </div>
                    <h3 style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem', marginBottom: '0.3rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {note.title || 'Untitled Note'}
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {stripHtml(note.content).slice(0, 120) || 'Empty note'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.3rem', flexShrink: 0 }}>
                    <button
                      onClick={e => { e.stopPropagation(); navigate(`/notes/${note.id}`) }}
                      style={{ padding: '0.35rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', color: '#6366f1', display: 'flex' }}
                    >
                      <ChevronRight size={14} />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); if (window.confirm('Delete this note?')) deleteNote(note.id) }}
                      style={{ padding: '0.35rem', background: 'none', border: '1px solid #fee2e2', borderRadius: '6px', cursor: 'pointer', color: '#dc2626', display: 'flex' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showPricing && <PricingModal wordsUsed={totalWordCount} onClose={() => setShowPricing(false)} />}
    </div>
  )
}
