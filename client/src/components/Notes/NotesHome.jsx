import { useState, useMemo } from 'react'
import { useNotes } from '../../hooks/useNotes'
import { useAuth } from '../../context/AuthContext'
import { usePageSEO } from '../../hooks/usePageSEO'
import EditorPane from './EditorPane'
import PricingModal from '../Premium/PricingModal'
import { FolderOpen, Folder, FileText, Plus, Trash2, ChevronDown, ChevronRight, Edit2, Check, X } from 'lucide-react'

const FOLDER_COLORS = [
  '#1565c0','#2e7d32','#c62828','#6a1b9a','#e65100',
  '#00695c','#4527a0','#ad1457','#558b2f','#4e342e',
]

function colorFor(sections, name) {
  const i = sections.indexOf(name)
  return FOLDER_COLORS[i >= 0 ? i % FOLDER_COLORS.length : 0]
}

export default function NotesHome() {
  const { user, isPremium } = useAuth()
  const notesHook = useNotes(user?.id)
  const { notes, sections, addNote, deleteNote, addSection, deleteSection, updateNote, totalWordCount, FREE_WORD_LIMIT } = notesHook
  const [selectedNoteId, setSelectedNoteId] = useState(null)
  const [hoveredNoteId, setHoveredNoteId] = useState(null)
  const [expandedFolders, setExpandedFolders] = useState({ __all__: true })
  const [showPricing, setShowPricing] = useState(false)
  const [addingFolder, setAddingFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [renamingFolder, setRenamingFolder] = useState(null)
  const [renameName, setRenameName] = useState('')

  usePageSEO({ title: 'My Study Notes', description: 'Your personal KAS and IAS study notes.' })

  const unsorted = useMemo(() => notes.filter(n => !n.subject), [notes])
  const notesInFolder = (folder) => notes.filter(n => n.subject === folder)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))

  const toggleFolder = (key) => setExpandedFolders(e => ({ ...e, [key]: !e[key] }))

  const handleNewNote = (folder = '') => {
    if (false && !isPremium && totalWordCount >= FREE_WORD_LIMIT) { setShowPricing(true); return }
    const id = addNote({ title: 'Untitled Note', content: '', subject: folder })
    setSelectedNoteId(id)
    setExpandedFolders(e => ({ ...e, [folder || '__all__']: true }))
  }

  const handleAddFolder = () => {
    if (!newFolderName.trim()) return
    addSection(newFolderName.trim())
    setExpandedFolders(e => ({ ...e, [newFolderName.trim()]: true }))
    setNewFolderName('')
    setAddingFolder(false)
  }

  const handleDeleteFolder = (folder) => {
    if (!window.confirm(`Delete folder "${folder}"? Notes inside will move to Unsorted.`)) return
    deleteSection(folder)
    if (notes.find(n => n.id === selectedNoteId)?.subject === folder) setSelectedNoteId(null)
  }

  const handleRenameFolder = (folder) => {
    if (!renameName.trim() || renameName === folder) { setRenamingFolder(null); return }
    // move all notes to new folder name
    notes.filter(n => n.subject === folder).forEach(n => updateNote(n.id, { subject: renameName.trim() }))
    addSection(renameName.trim())
    deleteSection(folder)
    setRenamingFolder(null)
  }

  const handleDeleteNote = (e, id) => {
    e.stopPropagation()
    if (!window.confirm('Delete this note?')) return
    deleteNote(id)
    if (selectedNoteId === id) setSelectedNoteId(null)
  }

  const isExpanded = (key) => expandedFolders[key] !== false

  const noteItem = (note) => (
    <div
      key={note.id}
      onClick={() => setSelectedNoteId(note.id)}
      onMouseEnter={e => { setHoveredNoteId(note.id); if (selectedNoteId !== note.id) e.currentTarget.style.background = '#f1f3f4' }}
      onMouseLeave={e => { setHoveredNoteId(null); if (selectedNoteId !== note.id) e.currentTarget.style.background = 'transparent' }}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.4rem',
        padding: '5px 8px 5px 28px', cursor: 'pointer', borderRadius: '5px',
        background: selectedNoteId === note.id ? '#e8f0fe' : 'transparent',
        marginBottom: '1px',
      }}
    >
      <FileText size={13} color={selectedNoteId === note.id ? '#1a73e8' : '#5f6368'} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, fontSize: '0.82rem', color: selectedNoteId === note.id ? '#1a73e8' : '#3c4043', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: selectedNoteId === note.id ? 600 : 400 }}>
        {note.title || 'Untitled Note'}
      </span>
      <button
        onClick={(e) => handleDeleteNote(e, note.id)}
        title="Delete note"
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: '#ea4335', padding: '2px', display: 'flex', flexShrink: 0,
          opacity: hoveredNoteId === note.id ? 1 : 0,
          transition: 'opacity 0.15s',
        }}
      >
        <Trash2 size={11} />
      </button>
    </div>
  )

  return (
    <div style={{ display: 'flex', height: '100%' }}>

      {/* ── Folder tree sidebar ── */}
      <div style={{ width: '260px', minWidth: '260px', background: '#f8f9fa', borderRight: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ padding: '12px 12px 8px', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#5f6368', textTransform: 'uppercase', letterSpacing: '0.05em' }}>My Notes</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              onClick={() => handleNewNote('')}
              title="New note"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1a73e8', padding: '3px', display: 'flex', borderRadius: '4px' }}
              onMouseEnter={e => e.currentTarget.style.background = '#e8f0fe'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <FileText size={15} />
            </button>
            <button
              onClick={() => { setAddingFolder(true); setNewFolderName('') }}
              title="New folder"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1a73e8', padding: '3px', display: 'flex', borderRadius: '4px' }}
              onMouseEnter={e => e.currentTarget.style.background = '#e8f0fe'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <FolderOpen size={15} />
            </button>
          </div>
        </div>

        {/* New folder input */}
        {addingFolder && (
          <div style={{ padding: '6px 10px', borderBottom: '1px solid #e0e0e0', display: 'flex', gap: '4px' }}>
            <input
              autoFocus value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddFolder(); if (e.key === 'Escape') setAddingFolder(false) }}
              placeholder="Folder name…"
              style={{ flex: 1, padding: '4px 7px', border: '1px solid #1a73e8', borderRadius: '4px', fontSize: '0.8rem', outline: 'none', background: 'white' }}
            />
            <button onClick={handleAddFolder} style={{ background: '#1a73e8', border: 'none', borderRadius: '4px', cursor: 'pointer', color: 'white', padding: '0 7px', display: 'flex', alignItems: 'center' }}>
              <Check size={13} />
            </button>
            <button onClick={() => setAddingFolder(false)} style={{ background: '#f1f3f4', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#5f6368', padding: '0 7px', display: 'flex', alignItems: 'center' }}>
              <X size={13} />
            </button>
          </div>
        )}

        {/* Tree */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px' }}>

          {/* All Notes */}
          <div>
            <div
              onClick={() => toggleFolder('__all__')}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 6px', borderRadius: '5px', cursor: 'pointer', marginBottom: '2px' }}
              onMouseEnter={e => e.currentTarget.style.background = '#e8eaed'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {isExpanded('__all__') ? <ChevronDown size={13} color="#5f6368" /> : <ChevronRight size={13} color="#5f6368" />}
              <FileText size={14} color="#5f6368" />
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#3c4043', flex: 1 }}>All Notes</span>
              <span style={{ fontSize: '0.7rem', color: '#9aa0a6', background: '#e8eaed', borderRadius: '999px', padding: '1px 6px' }}>{notes.length}</span>
            </div>
            {isExpanded('__all__') && (
              <div style={{ marginBottom: '4px' }}>
                {[...notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).map(noteItem)}
                <div
                  onClick={() => handleNewNote('')}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '4px 8px 4px 28px', cursor: 'pointer', color: '#1a73e8', fontSize: '0.78rem', borderRadius: '5px' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#e8f0fe'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <Plus size={12} /> New note
                </div>
              </div>
            )}
          </div>

          {/* Divider */}
          {sections.length > 0 && <div style={{ height: '1px', background: '#e0e0e0', margin: '4px 0' }} />}

          {/* Folders */}
          {sections.map(folder => {
            const folderNotes = notesInFolder(folder)
            const expanded = isExpanded(folder)
            const color = colorFor(sections, folder)
            const isRenaming = renamingFolder === folder

            return (
              <div key={folder} style={{ marginBottom: '2px' }}>
                {/* Folder row */}
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 6px', borderRadius: '5px', cursor: 'pointer' }}
                  onClick={() => !isRenaming && toggleFolder(folder)}
                  onMouseEnter={e => e.currentTarget.style.background = '#e8eaed'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {expanded ? <ChevronDown size={13} color="#5f6368" /> : <ChevronRight size={13} color="#5f6368" />}
                  {expanded
                    ? <FolderOpen size={14} color={color} />
                    : <Folder size={14} color={color} />
                  }

                  {isRenaming ? (
                    <input
                      autoFocus value={renameName}
                      onChange={e => setRenameName(e.target.value)}
                      onClick={e => e.stopPropagation()}
                      onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') handleRenameFolder(folder); if (e.key === 'Escape') setRenamingFolder(null) }}
                      style={{ flex: 1, border: '1px solid #1a73e8', borderRadius: '3px', padding: '1px 5px', fontSize: '0.82rem', outline: 'none' }}
                    />
                  ) : (
                    <span style={{ flex: 1, fontSize: '0.84rem', fontWeight: 600, color: '#3c4043', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{folder}</span>
                  )}

                  {!isRenaming && (
                    <>
                      <span style={{ fontSize: '0.7rem', color: '#9aa0a6', background: '#e8eaed', borderRadius: '999px', padding: '1px 6px', flexShrink: 0 }}>{folderNotes.length}</span>
                      <button onClick={e => { e.stopPropagation(); setRenamingFolder(folder); setRenameName(folder) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dadce0', padding: '2px', display: 'flex' }}
                        onMouseEnter={e => { e.stopPropagation(); e.currentTarget.style.color = '#5f6368' }}
                        onMouseLeave={e => { e.currentTarget.style.color = '#dadce0' }}>
                        <Edit2 size={11} />
                      </button>
                      <button onClick={e => { e.stopPropagation(); handleDeleteFolder(folder) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dadce0', padding: '2px', display: 'flex' }}
                        onMouseEnter={e => { e.stopPropagation(); e.currentTarget.style.color = '#ea4335' }}
                        onMouseLeave={e => { e.currentTarget.style.color = '#dadce0' }}>
                        <Trash2 size={11} />
                      </button>
                    </>
                  )}
                </div>

                {/* Notes inside folder */}
                {expanded && (
                  <div>
                    {folderNotes.map(noteItem)}
                    <div
                      onClick={() => handleNewNote(folder)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '4px 8px 4px 28px', cursor: 'pointer', color: '#1a73e8', fontSize: '0.78rem', borderRadius: '5px' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#e8f0fe'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <Plus size={12} /> New note
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Editor panel ── */}
      <EditorPane noteId={selectedNoteId} notesHook={notesHook} />

      {showPricing && <PricingModal wordsUsed={totalWordCount} onClose={() => setShowPricing(false)} />}
    </div>
  )
}
