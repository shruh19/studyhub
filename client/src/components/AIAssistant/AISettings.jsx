import { useState } from 'react'
import { Key, CheckCircle, AlertCircle, Sparkles } from 'lucide-react'

export default function AISettings() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('claude_api_key') || '')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem('claude_api_key', apiKey.trim())
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  const handleClear = () => {
    localStorage.removeItem('claude_api_key')
    setApiKey('')
  }

  const isKeySet = !!localStorage.getItem('claude_api_key')

  return (
    <div style={{ padding: '2rem', maxWidth: '640px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <Sparkles size={24} color="#7c3aed" />
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>AI Assistant Settings</h1>
      </div>
      <p style={{ color: '#64748b', marginBottom: '2rem' }}>
        Configure your Claude API key to enable AI features like text explanation, Kannada translation, and study notes generation.
      </p>

      <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Key size={16} color="#6366f1" />
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b' }}>Claude API Key</h2>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', color: '#475569', marginBottom: '0.4rem' }}>
            API Key (stored locally in browser)
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder="sk-ant-api03-..."
            style={{
              width: '100%',
              padding: '0.6rem 0.75rem',
              border: '1.5px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '0.9rem',
              outline: 'none',
              fontFamily: 'monospace',
            }}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={handleSave}
            style={{
              padding: '0.5rem 1.25rem',
              background: '#6366f1',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            {saved ? <CheckCircle size={14} /> : null}
            {saved ? 'Saved!' : 'Save API Key'}
          </button>
          {isKeySet && (
            <button
              onClick={handleClear}
              style={{ padding: '0.5rem 1rem', background: 'white', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem' }}
            >
              Clear Key
            </button>
          )}
        </div>
      </div>

      {/* Status */}
      <div style={{ background: isKeySet ? '#d1fae5' : '#fef3c7', border: `1px solid ${isKeySet ? '#86efac' : '#fcd34d'}`, borderRadius: '10px', padding: '1rem 1.25rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        {isKeySet ? <CheckCircle size={16} color="#059669" style={{ marginTop: '2px' }} /> : <AlertCircle size={16} color="#d97706" style={{ marginTop: '2px' }} />}
        <div>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: isKeySet ? '#065f46' : '#92400e', marginBottom: '0.25rem' }}>
            {isKeySet ? 'AI features enabled' : 'API key not configured'}
          </p>
          <p style={{ fontSize: '0.8rem', color: isKeySet ? '#047857' : '#b45309' }}>
            {isKeySet
              ? 'Select any text in Study Library to access AI explanations, Kannada translation, and more.'
              : 'Get a free API key from console.anthropic.com and paste it above to enable AI features.'}
          </p>
        </div>
      </div>

      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>How to get a Claude API key:</h3>
        <ol style={{ fontSize: '0.8rem', color: '#64748b', paddingLeft: '1.25rem', lineHeight: 2 }}>
          <li>Go to <strong>console.anthropic.com</strong></li>
          <li>Sign up for a free account</li>
          <li>Navigate to API Keys section</li>
          <li>Create a new key and copy it</li>
          <li>Paste it in the field above</li>
        </ol>
      </div>
    </div>
  )
}
