import { useState } from 'react'
import { Sparkles, X, Copy, FileText, Rocket } from 'lucide-react'
import { useAI } from '../../hooks/useAI'
import { useNotes } from '../../hooks/useNotes'
import { Link } from 'react-router-dom'

const ACTIONS = [
  { id: 'explain_english', label: '📖 Explain (English)', short: 'Explain' },
  { id: 'explain_kannada', label: '🇮🇳 Explain (Kannada)', short: 'Kannada' },
  { id: 'give_example', label: '💡 Give Example', short: 'Example' },
  { id: 'summarise_points', label: '📋 5 Key Points', short: '5 Points' },
  { id: 'short_notes', label: '📝 Short Notes', short: 'Notes' },
  { id: 'kas_relevance', label: '🎯 KAS Relevance', short: 'Relevance' },
]

const hasApiKey = () => !!localStorage.getItem('claude_api_key')

export default function AssistantPanel({ selectedText, onClose }) {
  const { ask, loading, result, error } = useAI()
  const { addNote } = useNotes()
  const [savedResult, setSavedResult] = useState(false)
  const aiEnabled = hasApiKey()

  const handleAction = (actionId) => {
    ask(selectedText, actionId)
  }

  const handleSaveAsNote = () => {
    addNote({
      title: `AI Note — ${new Date().toLocaleDateString()}`,
      content: `**Selected text:**\n${selectedText}\n\n**AI Response:**\n${result}`,
    })
    setSavedResult(true)
    setTimeout(() => setSavedResult(false), 2000)
  }

  return (
    <div
      style={{
        width: '340px',
        borderLeft: '1px solid #e2e8f0',
        background: 'white',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        flexShrink: 0,
      }}
    >
      {/* Header */}
      <div style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={16} color="#7c3aed" />
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>AI Assistant</span>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
          <X size={16} />
        </button>
      </div>

      {/* Selected text */}
      <div style={{ padding: '0.75rem 1rem', background: '#faf5ff', borderBottom: '1px solid #f1f5f9' }}>
        <p style={{ fontSize: '0.75rem', color: '#7c3aed', fontWeight: 600, marginBottom: '0.25rem' }}>Selected text:</p>
        <p style={{ fontSize: '0.8rem', color: '#374151', lineHeight: 1.5, maxHeight: '80px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' }}>
          "{selectedText}"
        </p>
      </div>

      {/* Action buttons */}
      <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #f1f5f9' }}>
        <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem', fontWeight: 500 }}>What would you like?</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
          {ACTIONS.map(action => (
            <button
              key={action.id}
              onClick={() => aiEnabled && handleAction(action.id)}
              disabled={!aiEnabled || loading}
              style={{
                padding: '0.4rem 0.5rem',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                background: !aiEnabled ? '#f8fafc' : loading ? '#f8fafc' : 'white',
                cursor: !aiEnabled || loading ? 'not-allowed' : 'pointer',
                fontSize: '0.75rem',
                color: !aiEnabled ? '#c4c4c4' : '#475569',
                textAlign: 'left',
                transition: 'all 0.1s',
                opacity: !aiEnabled ? 0.6 : 1,
              }}
              onMouseEnter={e => { if (aiEnabled && !loading) e.currentTarget.style.background = '#f8fafc' }}
              onMouseLeave={e => { e.currentTarget.style.background = (!aiEnabled || loading) ? '#f8fafc' : 'white' }}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Result / Coming Soon */}
      <div style={{ flex: 1, padding: '0.75rem 1rem', overflowY: 'auto' }}>
        {!aiEnabled && (
          <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white', padding: '0.3rem 0.9rem', borderRadius: '999px',
              fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em',
              marginBottom: '1rem', textTransform: 'uppercase',
            }}>
              <Rocket size={12} /> Coming Soon
            </div>
            <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b', marginBottom: '0.4rem' }}>
              AI Assistant
            </p>
            <p style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6, marginBottom: '1rem' }}>
              Instant explanation, Kannada translation, 5-point summaries and more — powered by Claude AI.
            </p>
            <Link to="/settings" onClick={onClose}>
              <button style={{
                padding: '0.5rem 1rem', background: '#6366f1', color: 'white',
                border: 'none', borderRadius: '8px', cursor: 'pointer',
                fontSize: '0.8rem', fontWeight: 500,
              }}>
                Configure API Key →
              </button>
            </Link>
          </div>
        )}
        {aiEnabled && loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#7c3aed', fontSize: '0.85rem' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', border: '2px solid #7c3aed', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
            Thinking...
          </div>
        )}
        {aiEnabled && error && (
          <div style={{ color: '#dc2626', fontSize: '0.8rem', background: '#fef2f2', padding: '0.75rem', borderRadius: '6px', lineHeight: 1.5 }}>
            {error}
          </div>
        )}
        {aiEnabled && result && !loading && (
          <div>
            <p style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {result}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
              <button
                onClick={() => navigator.clipboard.writeText(result)}
                style={{ flex: 1, padding: '0.4rem', border: '1px solid #e2e8f0', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', color: '#64748b' }}
              >
                <Copy size={12} /> Copy
              </button>
              <button
                onClick={handleSaveAsNote}
                style={{ flex: 1, padding: '0.4rem', border: '1px solid #e2e8f0', borderRadius: '6px', background: savedResult ? '#d1fae5' : 'white', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', color: savedResult ? '#059669' : '#64748b' }}
              >
                <FileText size={12} /> {savedResult ? 'Saved!' : 'Save as Note'}
              </button>
            </div>
          </div>
        )}
        {aiEnabled && !loading && !result && !error && (
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', textAlign: 'center', marginTop: '1rem' }}>
            Choose an action above to get AI assistance
          </p>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
