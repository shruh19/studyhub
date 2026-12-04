import { useState, useMemo } from 'react'
import { useNotes } from '../../hooks/useNotes'
import { useAuth } from '../../context/AuthContext'
import { usePageSEO } from '../../hooks/usePageSEO'
import EditorPane from './EditorPane'
import PricingModal from '../Premium/PricingModal'
import { FileText } from 'lucide-react'

// OneNote-style section tab colors
const TAB_COLORS = [
  '#2e7d32', '#c2185b', '#6a1b9a', '#1565c0', '#546e7a',
  '#0277bd', '#f9a825', '#78909c', '#1976d2', '#ad1457',
  '#e65100', '#00838f', '#37474f', '#827717', '#b71c1c',
  '#4e342e', '#558b2f', '#4527a0',
]

function colorFor(sections, sec) {
  const i = sections.indexOf(sec)
  return TAB_COLORS[i >= 0 ? i % TAB_COLORS.length : 0]
}

function formatPageDate(iso) {
  const d = new Date(iso)
  const now = new Date()
  const diff = now - d
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default function NotesHome() {
  const { user, isPremium } = useAuth()
  const { notes, sections, addNote, deleteNote, addSection, deleteSection, totalWordCount, FREE_WORD_LIMIT } = useNotes(user?.id)
  const [activeSection, setActiveSection] = useState('all')
  const [selectedNoteId, setSelectedNoteId] = useState(null)
  const [addingSection, setAddingSection] = useState(false)
  const [newSectionName, setNewSectionName] = useState('')
  const [showPricing, setShowPricing] = useState(false)

  usePageSEO({
    title: 'My Study Notes',
    description: 'Your personal KAS and IAS study notes — organised by sections like Microsoft OneNote.',
  })

  const pages = useMemo(() => {
    const base = activeSection === 'all' ? notes : notes.filter(n => n.subject === activeSection)
    return [...base].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  }, [notes, activeSection])

  const handleNewPage = () => {
    if (!isPremium && totalWordCount >= FREE_WORD_LIMIT) { setShowPricing(true); return }
    const id = addNote({ title: 'Untitled Page', content: '', subject: activeSection === 'all' ? '' : activeSection })
    setSelectedNoteId(id)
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
    if (selectedNoteId && notes.find(n => n.id === selectedNoteId)?.subject === sec) setSelectedNoteId(null)
  }

  const sectionStyle = (isActive) => ({
    display: 'flex', alignItems: 'center', padding: '7px 12px 7px 0',
    cursor: 'pointer', background: isActive ? '#e8e8e8' : 'transparent',
    borderRadius: '0 4px 4px 0', marginBottom: '1px',
    position: 'relative',
  })

  const pageStyle = (isActive) => ({
    padding: '8px 12px', cursor: 'pointer',
    background: isActive ? '#e8e8e8' : 'transparent',
    borderBottom: '1px solid #f0f0f0',
  })

  return (
    <div style={{ display: 'flex', height: '100%' }}>

      {/* ── Column 1: Sections ── */}
      <div style={{ width: '200px', minWidth: '200px', background: 'white', borderRight: '1px solid #d4d4d4', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <div style={{ flex: 1, overflowY: 'auto', paddingTop: '8px' }}>

          {/* All Notes */}
          <div
            onClick={() => { setActiveSection('all'); setSelectedNoteId(null) }}
            style={sectionStyle(activeSection === 'all')}
          >
            <div style={{ width: '6px', height: '28px', background: '#5b5b5b', borderRadius: '0 2px 2px 0', marginRight: '10px', flexShrink: 0 }} />
            <span style={{ fontSize: '0.875rem', color: '#1a1a1a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, fontWeight: activeSection === 'all' ? 600 : 400 }}>All Notes</span>
          </div>

          {/* Named sections */}
          {sections.map(sec => (
            <div
              key={sec}
              onClick={() => { setActiveSection(sec); setSelectedNoteId(null) }}
              style={sectionStyle(activeSection === sec)}
              onMouseEnter={e => { if (activeSection !== sec) e.currentTarget.style.background = '#f5f5f5' }}
              onMouseLeave={e => { if (activeSection !== sec) e.currentTarget.style.background = 'transparent' }}
            >
              <div style={{ width: '6px', height: '28px', background: colorFor(sections, sec), borderRadius: '0 2px 2px 0', marginRight: '10px', flexShrink: 0 }} />
              <span style={{ fontSize: '0.875rem', color: '#1a1a1a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, fontWeight: activeSection === sec ? 600 : 400 }}>{sec}</span>
              <button
                onClick={(e) => handleDeleteSection(e, sec)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d0d0d0', padding: '2px 8px 2px 2px', fontSize: '0.75rem', display: 'none', flexShrink: 0 }}
                className="del-btn"
              >×</button>
            </div>
          ))}
        </div>

        {/* Add section */}
        <div style={{ borderTop: '1px solid #e8e8e8', padding: '8px 12px' }}>
          {addingSection ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <input
                autoFocus value={newSectionName}
                onChange={e => setNewSectionName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleAddSection(); if (e.key === 'Escape') setAddingSection(false) }}
                placeholder="Section name…"
                style={{ width: '100%', padding: '4px 7px', border: '1px solid #6366f1', borderRadius: '4px', fontSize: '0.82rem', outline: 'none', boxSizing: 'border-box' }}
              />
              <div style={{ display: 'flex', gap: '4px' }}>
                <button onClick={handleAddSection} style={{ flex: 1, padding: '3px', background: '#6366f1', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem' }}>OK</button>
                <button onClick={() => setAddingSection(false)} style={{ flex: 1, padding: '3px', background: '#f1f1f1', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '0.75rem' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => { setAddingSection(true); setNewSectionName('') }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7c3aed', fontSize: '0.82rem', fontWeight: 500, padding: 0, textAlign: 'left' }}
            >
              + Add section
            </button>
          )}
        </div>
      </div>

      {/* ── Column 2: Pages ── */}
      <div style={{ width: '210px', minWidth: '210px', background: '#fafafa', borderRight: '1px solid #d4d4d4', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        {/* Section header */}
        <div style={{ padding: '10px 12px 8px', borderBottom: '1px solid #e8e8e8', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {activeSection !== 'all' && (
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: colorFor(sections, activeSection), flexShrink: 0 }} />
          )}
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#555', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {activeSection === 'all' ? 'All Notes' : activeSection}
          </span>
        </div>

        {/* Pages list */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {pages.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#aaa' }}>
              <FileText size={28} style={{ opacity: 0.3, margin: '0 auto 0.5rem', display: 'block' }} />
              <p style={{ fontSize: '0.78rem' }}>No pages yet</p>
            </div>
          ) : (
            pages.map(note => (
              <div
                key={note.id}
                onClick={() => setSelectedNoteId(note.id)}
                style={pageStyle(selectedNoteId === note.id)}
                onMouseEnter={e => { if (selectedNoteId !== note.id) e.currentTarget.style.background = '#f0f0f0' }}
                onMouseLeave={e => { if (selectedNoteId !== note.id) e.currentTarget.style.background = 'transparent' }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: selectedNoteId === note.id ? 600 : 400, color: '#1a1a1a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {note.title || 'Untitled Page'}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#999', marginTop: '2px' }}>
                  {formatPageDate(note.updatedAt)}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add page */}
        <div style={{ borderTop: '1px solid #e8e8e8', padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            onClick={handleNewPage}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7c3aed', fontSize: '0.82rem', fontWeight: 500, padding: 0 }}
          >
            + Add page
          </button>
          {selectedNoteId && (
            <button
              onClick={e => { e.stopPropagation(); if (window.confirm('Delete this page?')) { deleteNote(selectedNoteId); setSelectedNoteId(null) } }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', fontSize: '0.75rem', padding: 0 }}
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {/* ── Column 3: Editor ── */}
      <EditorPane noteId={selectedNoteId} />

      {showPricing && <PricingModal wordsUsed={totalWordCount} onClose={() => setShowPricing(false)} />}
    </div>
  )
}
