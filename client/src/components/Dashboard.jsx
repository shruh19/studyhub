import { Link } from 'react-router-dom'
import { BookOpen, FileText, Newspaper, Calendar, Bookmark, Sparkles, ArrowRight } from 'lucide-react'
import { usePageSEO } from '../hooks/usePageSEO'
import AdSlot from './AdSlot'

const MODULES = [
  {
    to: '/library',
    icon: BookOpen,
    title: 'Study Library',
    desc: 'KAS/IAS syllabus organized by subject and chapter',
    color: 'bg-indigo-500',
    light: 'bg-indigo-50',
    text: 'text-indigo-700',
  },
  {
    to: '/notes',
    icon: FileText,
    title: 'My Notes',
    desc: 'Rich-text notes with highlights, tables and PDF export',
    color: 'bg-emerald-500',
    light: 'bg-emerald-50',
    text: 'text-emerald-700',
  },
  {
    to: '/news',
    icon: Newspaper,
    title: 'Daily News',
    desc: 'Headlines from PIB, The Hindu, Deccan Herald & more',
    color: 'bg-orange-500',
    light: 'bg-orange-50',
    text: 'text-orange-700',
  },
  {
    to: '/planner',
    icon: Calendar,
    title: 'Study Planner',
    desc: 'Weekly schedule, syllabus tracker and progress charts',
    color: 'bg-purple-500',
    light: 'bg-purple-50',
    text: 'text-purple-700',
  },
  {
    to: '/bookmarks',
    icon: Bookmark,
    title: 'Bookmarks',
    desc: 'Save important paragraphs and chapters for quick review',
    color: 'bg-rose-500',
    light: 'bg-rose-50',
    text: 'text-rose-700',
  },
  {
    to: '/settings',
    icon: Sparkles,
    title: 'AI Assistant',
    desc: 'Select any text for instant explanation, notes & examples',
    color: 'bg-teal-500',
    light: 'bg-teal-50',
    text: 'text-teal-700',
  },
]

export default function Dashboard() {
  usePageSEO({
    title: 'Dashboard — KAS & IAS Exam Prep',
    description: 'Your KAS and IAS exam preparation dashboard. Access study library, notes, current affairs, planner and bookmarks — all free.',
  })
  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  })()

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1e293b' }}>
          {greeting}! 👋
        </h1>
        <p style={{ color: '#64748b', marginTop: '0.25rem' }}>
          KAS / IAS Exam Preparation Platform
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {MODULES.map(({ to, icon: Icon, title, desc, color, light, text }) => (
          <Link
            key={to}
            to={to}
            style={{ textDecoration: 'none' }}
          >
            <div
              style={{
                background: 'white',
                borderRadius: '12px',
                padding: '1.5rem',
                border: '1px solid #e2e8f0',
                transition: 'all 0.15s',
                cursor: 'pointer',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = 'none'
                e.currentTarget.style.transform = 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: color.replace('bg-', ''),
                  }}
                  className={color}
                >
                  <Icon size={22} color="white" />
                </div>
                <ArrowRight size={16} color="#94a3b8" />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginTop: '1rem' }}>
                {title}
              </h3>
              <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem', lineHeight: 1.5 }}>
                {desc}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Dashboard ad — replace slotId with your AdSense ad unit ID */}
      <AdSlot slotId="XXXXXXXXXX" />

      <div
        style={{
          marginTop: '2rem',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px',
          padding: '1.5rem',
          color: 'white',
        }}
      >
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          🎯 KAS 2024 Exam Tip
        </h2>
        <p style={{ fontSize: '0.9rem', opacity: 0.9, lineHeight: 1.6 }}>
          Karnataka History and Current Affairs carry significant weight. Focus on Hoysala, Vijayanagara empires
          and recent Karnataka government schemes. Use the AI Assistant to summarize topics and create revision notes.
        </p>
      </div>
    </div>
  )
}
