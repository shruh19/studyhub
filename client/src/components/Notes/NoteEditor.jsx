import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState, useCallback, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import { ArrowLeft, Bold, Italic, Underline as UnderlineIcon, Highlighter, Download, Save, Lock, Share2 } from 'lucide-react'
import { useNotes } from '../../hooks/useNotes'
import { useAuth } from '../../context/AuthContext'
import { useShareCount } from '../../hooks/useShareCount'
import PricingModal from '../Premium/PricingModal'
import { usePageSEO } from '../../hooks/usePageSEO'

export default function NoteEditor() {
  const { noteId } = useParams()
  const navigate = useNavigate()
  const { user, isPremium } = useAuth()
  const { getNote, updateNote, totalWordCount, FREE_WORD_LIMIT, countWords } = useNotes(user?.id)
  const { shareCount, increment: incrementShare, FREE_SHARE_LIMIT } = useShareCount(user?.id)
  const [title, setTitle] = useState('')

  usePageSEO({
    title: title ? `${title} — Study Note` : 'Edit Note',
    description: title ? `Study note: ${title}. Created on StudyHubKAS for KAS and IAS exam preparation.` : 'Edit your study note on StudyHubKAS.',
  })
  const [saved, setSaved] = useState(false)
  const [shared, setShared] = useState(false)
  const [showPricing, setShowPricing] = useState(false)
  const prevContentRef = useRef('')
  const note = getNote(noteId)

  // Words in ALL notes except this one (so we can track this note's contribution)
  const otherNotesWords = totalWordCount - countWords(note?.content || '')

  const editor = useEditor({
    extensions: [
      StarterKit,
      Highlight,
      Underline,
      Link.configure({ openOnClick: false }),
    ],
    content: note?.content || '',
    onUpdate: ({ editor }) => {
      setSaved(false)
      if (!isPremium) {
        const thisNoteWords = countWords(editor.getHTML())
        if (otherNotesWords + thisNoteWords > FREE_WORD_LIMIT) {
          // Revert to previous content
          editor.commands.setContent(prevContentRef.current)
          setShowPricing(true)
          return
        }
      }
      prevContentRef.current = editor.getHTML()
    },
  })

  useEffect(() => {
    if (note) {
      setTitle(note.title)
      const html = note.content || ''
      editor?.commands.setContent(html)
      prevContentRef.current = html
    }
  }, [noteId])

  const handleSave = useCallback(() => {
    if (!editor) return
    updateNote(noteId, { title, content: editor.getHTML() })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [editor, noteId, title])

  useEffect(() => {
    const timer = setInterval(handleSave, 10000)
    return () => clearInterval(timer)
  }, [handleSave])

  const handleShare = async () => {
    if (!isPremium && shareCount >= FREE_SHARE_LIMIT) {
      setShowPricing(true)
      return
    }
    const plainText = editor?.getText() || ''
    const shareText = `📝 ${title || 'Note'}\n\n${plainText.slice(0, 1000)}${plainText.length > 1000 ? '…' : ''}\n\nShared from StudyHubKAS`
    if (navigator.share) {
      try { await navigator.share({ title: title || 'Note', text: shareText }) } catch { /* cancelled */ }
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
    const lines = doc.splitTextToSize(editor?.getText() || '', 170)
    doc.text(lines, 20, 35)
    doc.save(`${title || 'note'}.pdf`)
  }

  if (!note) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Note not found.</p>
        <button onClick={() => navigate('/notes')} style={{ marginTop: '1rem', padding: '0.5rem 1rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
          Back to Notes
        </button>
      </div>
    )
  }

  const thisNoteWords = editor ? countWords(editor.getHTML()) : 0
  const totalUsed = otherNotesWords + thisNoteWords
  const pct = Math.min(100, Math.round((totalUsed / FREE_WORD_LIMIT) * 100))
  const barColor = pct >= 100 ? '#dc2626' : pct >= 90 ? '#f59e0b' : '#22c55e'
  const isLocked = !isPremium && totalUsed >= FREE_WORD_LIMIT

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Top bar */}
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <button
          onClick={() => { handleSave(); navigate('/notes') }}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#6366f1', fontSize: '0.875rem' }}
        >
          <ArrowLeft size={16} /> Notes
        </button>
        <div style={{ flex: 1, borderLeft: '1px solid #e2e8f0', paddingLeft: '0.75rem' }}>
          <input
            type="text"
            value={title}
            onChange={e => { setTitle(e.target.value); setSaved(false) }}
            placeholder="Note title..."
            style={{ border: 'none', outline: 'none', fontSize: '1rem', fontWeight: 600, color: '#1e293b', width: '100%', background: 'transparent' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleShare}
            style={{ padding: '0.4rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '6px', background: shared ? '#d1fae5' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: shared ? '#059669' : '#475569' }}
          >
            <Share2 size={14} />
            {shared ? 'Copied!' : (
              <>
                Share
                {!isPremium && shareCount < FREE_SHARE_LIMIT && (
                  <span style={{ background: '#e0e7ff', color: '#3730a3', borderRadius: '999px', padding: '1px 5px', fontSize: '0.68rem', fontWeight: 700, marginLeft: '2px' }}>
                    {FREE_SHARE_LIMIT - shareCount} left
                  </span>
                )}
                {!isPremium && shareCount >= FREE_SHARE_LIMIT && (
                  <span style={{ background: '#fbbf24', color: '#78350f', borderRadius: '999px', padding: '1px 5px', fontSize: '0.68rem', fontWeight: 700, marginLeft: '2px' }}>PRO</span>
                )}
              </>
            )}
          </button>
          <button
            onClick={exportPDF}
            style={{ padding: '0.4rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: '#475569' }}
          >
            <Download size={14} /> PDF
          </button>
          <button
            onClick={handleSave}
            style={{ padding: '0.4rem 0.75rem', border: 'none', borderRadius: '6px', background: saved ? '#d1fae5' : '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: saved ? '#059669' : 'white', fontWeight: 500 }}
          >
            <Save size={14} /> {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Formatting toolbar */}
      {editor && (
        <div style={{ background: 'white', borderBottom: '1px solid #f1f5f9', padding: '0.5rem 1.5rem', display: 'flex', gap: '0.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {[
            { label: <Bold size={15} />, action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold') },
            { label: <Italic size={15} />, action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic') },
            { label: <UnderlineIcon size={15} />, action: () => editor.chain().focus().toggleUnderline().run(), active: editor.isActive('underline') },
            { label: <Highlighter size={15} />, action: () => editor.chain().focus().toggleHighlight().run(), active: editor.isActive('highlight') },
            { label: 'H2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }) },
            { label: 'H3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }) },
            { label: '• List', action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList') },
            { label: '1. List', action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList') },
          ].map((btn, i) => (
            <button
              key={i}
              onClick={btn.action}
              style={{ padding: '0.3rem 0.5rem', border: '1px solid #e2e8f0', borderRadius: '5px', background: btn.active ? '#6366f1' : 'white', color: btn.active ? 'white' : '#475569', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center' }}
            >
              {btn.label}
            </button>
          ))}

          {/* Word count pill */}
          {!isPremium && (
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '80px', background: '#f1f5f9', borderRadius: '999px', height: '5px' }}>
                <div style={{ background: barColor, borderRadius: '999px', height: '5px', width: `${pct}%`, transition: 'width 0.3s' }} />
              </div>
              <span style={{ fontSize: '0.75rem', color: isLocked ? '#dc2626' : '#64748b', fontWeight: isLocked ? 600 : 400 }}>
                {totalUsed.toLocaleString()} / {FREE_WORD_LIMIT.toLocaleString()} words
              </span>
            </div>
          )}
          {isPremium && (
            <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#7c3aed', fontWeight: 600 }}>✨ Premium — Unlimited</span>
          )}
        </div>
      )}

      {/* Locked overlay */}
      {isLocked && (
        <div
          onClick={() => setShowPricing(true)}
          style={{
            position: 'sticky', top: 0, zIndex: 10,
            background: '#fef2f2', borderBottom: '2px solid #fca5a5',
            padding: '0.65rem 1.5rem',
            display: 'flex', alignItems: 'center', gap: '0.6rem',
            cursor: 'pointer',
          }}
        >
          <Lock size={15} color="#dc2626" />
          <span style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: 500 }}>
            You've written 10,000+ words — this note is now read-only. Go unlimited!
          </span>
          <button style={{ marginLeft: 'auto', padding: '0.3rem 0.9rem', background: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
            Upgrade ₹49/mo →
          </button>
        </div>
      )}

      {/* Editor */}
      <div style={{ flex: 1, overflowY: 'auto', background: 'white', position: 'relative' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', padding: '1.5rem' }}>
          <EditorContent editor={editor} />
        </div>
        {/* Invisible click-trap when locked */}
        {isLocked && (
          <div
            onClick={() => setShowPricing(true)}
            style={{ position: 'absolute', inset: 0, cursor: 'not-allowed', zIndex: 5 }}
          />
        )}
      </div>

      {showPricing && (
        <PricingModal wordsUsed={totalUsed} onClose={() => setShowPricing(false)} />
      )}
    </div>
  )
}
