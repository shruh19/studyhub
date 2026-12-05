import { useEffect, useCallback, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import { Bold, Italic, Underline as UnderlineIcon, Highlighter, Download, Save, Share2 } from 'lucide-react'
import { useNotes } from '../../hooks/useNotes'
import { useAuth } from '../../context/AuthContext'
import { useShareCount } from '../../hooks/useShareCount'
import PricingModal from '../Premium/PricingModal'

export default function EditorPane({ noteId, notesHook }) {
  const { user, isPremium } = useAuth()
  const ownHook = useNotes(user?.id)
  const { getNote, updateNote, totalWordCount, FREE_WORD_LIMIT, countWords } = notesHook || ownHook
  const { shareCount, increment: incrementShare, FREE_SHARE_LIMIT } = useShareCount(user?.id)
  const [title, setTitle] = useState('')
  const [saved, setSaved] = useState(false)
  const [shared, setShared] = useState(false)
  const [showPricing, setShowPricing] = useState(false)
  const prevContentRef = useRef('')
  const note = getNote(noteId)
  const otherNotesWords = totalWordCount - countWords(note?.content || '')

  const editor = useEditor({
    extensions: [StarterKit, Highlight, Underline, Link.configure({ openOnClick: false })],
    content: note?.content || '',
    onUpdate: ({ editor }) => {
      setSaved(false)
      if (!isPremium) {
        const thisNoteWords = countWords(editor.getHTML())
        if (otherNotesWords + thisNoteWords > FREE_WORD_LIMIT) {
          editor.commands.setContent(prevContentRef.current)
          setShowPricing(true)
          return
        }
      }
      prevContentRef.current = editor.getHTML()
    },
  })

  useEffect(() => {
    if (note && editor) {
      setTitle(note.title || '')
      editor.commands.setContent(note.content || '')
      prevContentRef.current = note.content || ''
    }
  }, [noteId])

  const handleSave = useCallback(() => {
    if (!editor) return
    updateNote(noteId, { title, content: editor.getHTML() })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [editor, noteId, title, updateNote])

  useEffect(() => {
    const timer = setInterval(handleSave, 10000)
    return () => clearInterval(timer)
  }, [handleSave])

  const handleShare = async () => {
    if (!isPremium && shareCount >= FREE_SHARE_LIMIT) { setShowPricing(true); return }
    const plainText = editor?.getText() || ''
    const shareText = `📝 ${title || 'Note'}\n\n${plainText.slice(0, 1000)}${plainText.length > 1000 ? '…' : ''}\n\nShared from StudyHub`
    if (navigator.share) {
      try { await navigator.share({ title: title || 'Note', text: shareText }) } catch { }
    } else {
      await navigator.clipboard.writeText(shareText)
      setShared(true)
      setTimeout(() => setShared(false), 2000)
    }
    incrementShare()
  }

  const exportPDF = async () => {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text(title || 'Note', 20, 20)
    doc.setFontSize(11)
    doc.text(doc.splitTextToSize(editor?.getText() || '', 170), 20, 35)
    doc.save(`${title || 'note'}.pdf`)
  }

  if (!note) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fafafa', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ fontSize: '3rem' }}>📄</div>
        <p style={{ color: '#94a3b8', fontWeight: 500 }}>Select a page to start editing</p>
      </div>
    )
  }

  const thisNoteWords = editor ? countWords(editor.getHTML()) : 0
  const totalUsed = otherNotesWords + thisNoteWords

  const toolbarBtns = [
    { label: <Bold size={14} />, action: () => editor.chain().focus().toggleBold().run(), active: editor?.isActive('bold') },
    { label: <Italic size={14} />, action: () => editor.chain().focus().toggleItalic().run(), active: editor?.isActive('italic') },
    { label: <UnderlineIcon size={14} />, action: () => editor.chain().focus().toggleUnderline().run(), active: editor?.isActive('underline') },
    { label: <Highlighter size={14} />, action: () => editor.chain().focus().toggleHighlight().run(), active: editor?.isActive('highlight') },
    { label: 'H2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor?.isActive('heading', { level: 2 }) },
    { label: 'H3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor?.isActive('heading', { level: 3 }) },
    { label: '• List', action: () => editor.chain().focus().toggleBulletList().run(), active: editor?.isActive('bulletList') },
    { label: '1. List', action: () => editor.chain().focus().toggleOrderedList().run(), active: editor?.isActive('orderedList') },
  ]

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'white' }}>
      {/* Title + actions */}
      <div style={{ padding: '0.75rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <input
          type="text" value={title}
          onChange={e => { setTitle(e.target.value); setSaved(false) }}
          onBlur={handleSave}
          placeholder="Page title..."
          style={{ flex: 1, border: 'none', outline: 'none', fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', background: 'transparent' }}
        />
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button onClick={handleShare} style={{ padding: '0.35rem 0.65rem', border: '1px solid #e2e8f0', borderRadius: '5px', background: shared ? '#d1fae5' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: shared ? '#059669' : '#475569' }}>
            <Share2 size={13} /> {shared ? 'Copied!' : 'Share'}
          </button>
          <button onClick={exportPDF} style={{ padding: '0.35rem 0.65rem', border: '1px solid #e2e8f0', borderRadius: '5px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: '#475569' }}>
            <Download size={13} /> PDF
          </button>
          <button onClick={handleSave} style={{ padding: '0.35rem 0.65rem', border: 'none', borderRadius: '5px', background: saved ? '#d1fae5' : '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: saved ? '#059669' : 'white', fontWeight: 500 }}>
            <Save size={13} /> {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Formatting toolbar */}
      {editor && (
        <div style={{ padding: '0.4rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '0.2rem', flexWrap: 'wrap', alignItems: 'center', background: '#fafafa' }}>
          {toolbarBtns.map((btn, i) => (
            <button key={i} onClick={btn.action} style={{ padding: '0.25rem 0.45rem', border: '1px solid #e2e8f0', borderRadius: '4px', background: btn.active ? '#6366f1' : 'white', color: btn.active ? 'white' : '#475569', cursor: 'pointer', fontSize: '0.78rem', display: 'flex', alignItems: 'center' }}>
              {btn.label}
            </button>
          ))}
          {false && isPremium && <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#7c3aed', fontWeight: 600 }}>✨ Unlimited</span>}
          {false && !isPremium && FREE_WORD_LIMIT < Infinity && (
            <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#64748b' }}>{totalUsed.toLocaleString()} words</span>
          )}
        </div>
      )}

      {/* Editor content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 2rem' }}>
        <EditorContent editor={editor} />
      </div>

      {showPricing && <PricingModal wordsUsed={totalUsed} onClose={() => setShowPricing(false)} />}
    </div>
  )
}
