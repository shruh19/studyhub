import { useState } from 'react'
import { usePageSEO } from '../../hooks/usePageSEO'

const IAS_TIMELINE = [
  {
    phase: 'Phase 1',
    title: 'Foundation (Months 1–3)',
    color: '#6366f1',
    steps: [
      { label: 'Understand the Syllabus', detail: 'Download UPSC official syllabus. Read Prelims GS I & II (CSAT) + Mains syllabus carefully. Identify overlap with your optional subject.' },
      { label: 'Choose Resources', detail: 'NCERT Books (6th–12th) for History, Geography, Polity, Science. Laxmikanth for Polity, Spectrum for Modern History, GC Leong for Geography.' },
      { label: 'Build NCERT Base', detail: 'Read all NCERT books first. Make short notes while reading. Focus on concepts, not rote learning.' },
      { label: 'Start The Hindu / PIB Daily', detail: 'Read newspaper for 1 hour daily. Note important current affairs. Start a Current Affairs notebook.' },
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Subject Preparation (Months 4–8)',
    color: '#0ea5e9',
    steps: [
      { label: 'History & Culture', detail: 'Ancient → Medieval → Modern History. Art & Culture (Nitin Singhania). Previous Year Questions subject-wise.' },
      { label: 'Geography', detail: 'Physical Geography (GC Leong), Indian Geography (NCERT + Atlas). Practice map-based questions.' },
      { label: 'Polity & Governance', detail: 'Laxmikanth Indian Polity (all chapters). Read Constitution articles. Practice MCQs daily.' },
      { label: 'Economy', detail: 'NCERT Economics (11th–12th). Ramesh Singh Indian Economy. Budget & Economic Survey highlights.' },
      { label: 'Environment & Science', detail: 'Shankar IAS Environment. NCERT Science basics. Current environment events (COP, NGT orders).' },
      { label: 'Optional Subject', detail: 'Start optional subject preparation in parallel. Solve previous 10 years papers. Join test series if possible.' },
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Prelims Prep (Months 9–11)',
    color: '#f59e0b',
    steps: [
      { label: 'Mock Tests', detail: 'Solve at least 3–4 full mock tests per week. Analyze mistakes. Time yourself strictly (2 hrs).' },
      { label: 'Previous Year Papers', detail: 'Solve all UPSC Prelims PYQs from 2010–present. Identify repeating topics and pattern.' },
      { label: 'CSAT Practice', detail: 'Practice comprehension, logical reasoning, basic maths. Aim for 33%+ in CSAT (qualifying only).' },
      { label: 'Rapid Revision', detail: 'Revise short notes 3–4 times. Revise static subjects (Polity, History, Geography) every 2 weeks.' },
    ],
  },
  {
    phase: 'Phase 4',
    title: 'Mains Preparation (Post-Prelims)',
    color: '#10b981',
    steps: [
      { label: 'Answer Writing Practice', detail: 'Write 2–3 answers daily. Use Introduction → Body → Conclusion format. Practice within word limits (150 / 250 words).' },
      { label: 'Essay Writing', detail: 'Practice 1 essay per week. Cover multidimensional aspects. Use data, quotes and case studies.' },
      { label: 'Ethics Paper (GS IV)', detail: 'Read Lexicon Ethics. Practice case studies. Use real examples from governance and public life.' },
      { label: 'Optional Subject Mains', detail: 'Complete optional syllabus. Solve previous 7 years papers. Join optional test series.' },
    ],
  },
  {
    phase: 'Phase 5',
    title: 'Interview Preparation',
    color: '#8b5cf6',
    steps: [
      { label: 'DAF (Detailed Application Form)', detail: 'Know every detail you filled in DAF. Expect questions on hometown, college, hobbies, work experience.' },
      { label: 'Current Affairs & Opinions', detail: 'Form balanced opinions on national issues. Practice articulating views clearly and confidently.' },
      { label: 'Mock Interviews', detail: 'Appear in at least 5–10 mock interviews. Record yourself. Work on body language and communication.' },
      { label: 'Personality Development', detail: 'Stay calm under pressure. Be honest about what you don\'t know. Show administrative aptitude and empathy.' },
    ],
  },
]

const KAS_TIMELINE = [
  {
    phase: 'Phase 1',
    title: 'Foundation (Months 1–2)',
    color: '#6366f1',
    steps: [
      { label: 'Understand KAS Syllabus', detail: 'Download KPSC official KAS syllabus. KAS Prelims has GS Paper I & II. Mains has 9 papers including Kannada/English language papers.' },
      { label: 'Karnataka Focus Resources', detail: 'NCERT + Karnataka State Board textbooks. Karnataka History (Suryanath Kamath). Karnataka Rajyashastra for state polity.' },
      { label: 'Build Base with NCERTs', detail: 'Read NCERT books 6th–12th for all GS subjects. Special focus on Karnataka geography, history and culture.' },
      { label: 'Start Prajavani / Deccan Herald Daily', detail: 'Read Deccan Herald or Prajavani (Kannada) daily. Focus on Karnataka government schemes, news and policy.' },
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Subject Preparation (Months 3–7)',
    color: '#0ea5e9',
    steps: [
      { label: 'Karnataka History & Culture', detail: 'Hoysala, Vijayanagara, Bahmani, Mysore kingdoms. Freedom movement in Karnataka. Art, architecture and culture of Karnataka.' },
      { label: 'Karnataka Geography', detail: 'Districts, rivers, Western Ghats, wildlife sanctuaries. Agriculture, minerals, irrigation projects of Karnataka.' },
      { label: 'Karnataka Polity & Administration', detail: 'Karnataka Panchayat Raj Act. State Budget, BBMP, BDA. Chief Ministers and important state legislation.' },
      { label: 'General Studies (National)', detail: 'Indian Polity (Laxmikanth), Economy (Ramesh Singh), Environment, Science & Technology.' },
      { label: 'Kannada Language Paper', detail: 'Practice essay writing, précis, translation in Kannada. Study Kannada grammar. Read classic Kannada literature.' },
      { label: 'Optional Subject', detail: 'Choose optional based on background. History, Political Science, Kannada Literature are popular choices.' },
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Prelims Prep (Months 8–10)',
    color: '#f59e0b',
    steps: [
      { label: 'KAS Previous Year Papers', detail: 'Solve all KPSC KAS Prelims PYQs from 2010 onwards. Notice heavy weightage on Karnataka-specific questions.' },
      { label: 'Mock Tests', detail: 'Join KAS-specific mock test series. Focus on Karnataka GK, current affairs and state governance.' },
      { label: 'Karnataka Current Affairs', detail: 'Compile monthly current affairs focusing on Karnataka. Government schemes, appointments, awards from the state.' },
      { label: 'Revision Strategy', detail: 'Revise Karnataka-specific topics every 10 days. Make a one-page summary for each subject.' },
    ],
  },
  {
    phase: 'Phase 4',
    title: 'Mains Preparation (Post-Prelims)',
    color: '#10b981',
    steps: [
      { label: 'Answer Writing in Kannada/English', detail: 'Practice writing answers in Kannada for language papers. English answers for GS papers. Practice within word limits.' },
      { label: 'Karnataka Specific Essays', detail: 'Practice essays on Karnataka development, water disputes, tribal issues, urban governance.' },
      { label: 'Ethics & Case Studies', detail: 'Karnataka administrative case studies. Local governance challenges. Relate ethics to Karnataka ground realities.' },
      { label: 'Optional Subject Mains', detail: 'Complete optional subject preparation. Solve KPSC KAS optional PYQs. Focus on Karnataka angle where applicable.' },
    ],
  },
  {
    phase: 'Phase 5',
    title: 'Interview Preparation',
    color: '#8b5cf6',
    steps: [
      { label: 'Know Your District & Region', detail: 'Know details about your home district — economy, issues, development projects, MLAs, MPs.' },
      { label: 'Karnataka Issues & Policies', detail: 'Be ready to discuss Cauvery dispute, North-South Karnataka divide, Kalyana Karnataka development, urban issues in Bengaluru.' },
      { label: 'Kannada Speaking Practice', detail: 'Some interview panels prefer Kannada. Practice speaking Kannada confidently. Know key Kannada administrative terms.' },
      { label: 'Mock Interviews', detail: 'Appear in KPSC-focused mock interviews. Be ready to explain why you want to serve Karnataka specifically.' },
    ],
  },
]

export default function PreparationHome() {
  usePageSEO({
    title: 'KAS & IAS Preparation Guide — Timeline & Steps',
    description: 'Complete KAS and IAS preparation guide with step-by-step timeline. How to prepare for Karnataka Administrative Service and UPSC Civil Services from scratch.',
  })

  const [activeExam, setActiveExam] = useState('kas')
  const [expandedStep, setExpandedStep] = useState(null)

  const timeline = activeExam === 'kas' ? KAS_TIMELINE : IAS_TIMELINE

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.4rem' }}>Exam Preparation Guide</h1>
      <p style={{ color: '#64748b', marginBottom: '1.75rem' }}>Step-by-step timeline to crack KAS and IAS exams</p>

      {/* Exam Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', background: '#f1f5f9', borderRadius: '10px', padding: '4px', width: 'fit-content' }}>
        {[
          { id: 'kas', label: 'KAS (Karnataka)', emoji: '🏛️' },
          { id: 'ias', label: 'IAS (UPSC)', emoji: '🇮🇳' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveExam(tab.id); setExpandedStep(null) }}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: '8px', border: 'none',
              background: activeExam === tab.id ? 'white' : 'transparent',
              color: activeExam === tab.id ? '#4f46e5' : '#64748b',
              fontWeight: activeExam === tab.id ? 700 : 500,
              cursor: 'pointer', fontSize: '0.875rem',
              boxShadow: activeExam === tab.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
              transition: 'all 0.15s',
            }}
          >
            {tab.emoji} {tab.label}
          </button>
        ))}
      </div>

      {/* Overview badges */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        {timeline.map(phase => (
          <span key={phase.phase} style={{ background: `${phase.color}18`, color: phase.color, border: `1px solid ${phase.color}40`, borderRadius: '999px', padding: '0.25rem 0.75rem', fontSize: '0.78rem', fontWeight: 600 }}>
            {phase.phase}: {phase.title.split('(')[0].trim()}
          </span>
        ))}
      </div>

      {/* Timeline */}
      <div style={{ position: 'relative' }}>
        {/* Vertical line */}
        <div style={{ position: 'absolute', left: '19px', top: '24px', bottom: '24px', width: '2px', background: 'linear-gradient(to bottom, #6366f1, #8b5cf6, #0ea5e9, #10b981)', borderRadius: '2px', opacity: 0.25 }} />

        {timeline.map((phase, pi) => (
          <div key={pi} style={{ marginBottom: '2rem' }}>
            {/* Phase header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: `linear-gradient(135deg, ${phase.color}, ${phase.color}cc)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 2px 8px ${phase.color}40`, zIndex: 1 }}>
                <span style={{ color: 'white', fontWeight: 700, fontSize: '0.75rem' }}>{pi + 1}</span>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: phase.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{phase.phase}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>{phase.title}</div>
              </div>
            </div>

            {/* Steps */}
            <div style={{ marginLeft: '56px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {phase.steps.map((step, si) => {
                const key = `${pi}-${si}`
                const isOpen = expandedStep === key
                return (
                  <div
                    key={si}
                    style={{ background: 'white', border: `1px solid ${isOpen ? phase.color + '60' : '#e2e8f0'}`, borderRadius: '10px', overflow: 'hidden', transition: 'border-color 0.15s' }}
                  >
                    <button
                      onClick={() => setExpandedStep(isOpen ? null : key)}
                      style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: isOpen ? phase.color : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' }}>
                          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: isOpen ? 'white' : '#94a3b8' }}>{si + 1}</span>
                        </div>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>{step.label}</span>
                      </div>
                      <span style={{ color: '#94a3b8', fontSize: '1rem', flexShrink: 0 }}>{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 1rem 0.9rem 3.4rem', fontSize: '0.84rem', color: '#475569', lineHeight: 1.7, borderTop: `1px solid ${phase.color}20`, paddingTop: '0.65rem' }}>
                        {step.detail}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
