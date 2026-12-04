import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import EditorPane from './EditorPane'

export default function NoteEditor() {
  const { noteId } = useParams()
  const navigate = useNavigate()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0.5rem 1rem' }}>
        <button
          onClick={() => navigate('/notes')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#6366f1', fontSize: '0.875rem' }}
        >
          <ArrowLeft size={16} /> Back to Notes
        </button>
      </div>
      <EditorPane noteId={noteId} />
    </div>
  )
}
