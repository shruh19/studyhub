import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import Dashboard from './components/Dashboard'
import LibraryHome from './components/StudyLibrary/LibraryHome'
import ChapterView from './components/StudyLibrary/ChapterView'
import ChapterEditor from './components/StudyLibrary/ChapterEditor'
import NotesHome from './components/Notes/NotesHome'
import NoteEditor from './components/Notes/NoteEditor'
import NewsHome from './components/News/NewsHome'
import PlannerHome from './components/Planner/PlannerHome'
import BookmarksHome from './components/Bookmarks/BookmarksHome'
import AdminPanel from './components/Admin/AdminPanel'
import PreparationHome from './components/Preparation/PreparationHome'
import CurrentAffairsHome from './components/CurrentAffairs/CurrentAffairsHome'
import ArticleView from './components/CurrentAffairs/ArticleView'
import ArticleEditor from './components/CurrentAffairs/ArticleEditor'
import AuthModal from './components/Auth/AuthModal'
import LandingPage from './components/Landing/LandingPage'
import PWAInstallBanner from './components/PWA/PWAInstallBanner'
import UpdatePrompt from './components/PWA/UpdatePrompt'
import PYQHome from './components/PYQ/PYQHome'
import Footer from './components/Footer'
import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { initAnalytics, trackPage } from './analytics'

initAnalytics()

function AdminRoute({ children }) {
  const { isAdmin } = useAuth()
  if (!isAdmin) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🔒</div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>Access Denied</h2>
          <p style={{ color: '#64748b', fontSize: '0.875rem' }}>You don't have permission to view this page.</p>
        </div>
      </div>
    )
  }
  return children
}

function GuestGuard({ children, onSignIn }) {
  const { user } = useAuth()
  if (user) return children
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem', padding: '2rem', textAlign: 'center' }}>
      <div style={{ fontSize: '2.5rem' }}>🔒</div>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>Sign in to access this feature</h2>
      <p style={{ color: '#64748b', fontSize: '0.875rem', maxWidth: '320px', lineHeight: 1.6, margin: 0 }}>
        Create a free account to save notes, track your progress, and plan your preparation.
      </p>
      <button
        onClick={onSignIn}
        style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none', borderRadius: '10px', padding: '0.75rem 1.75rem', cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem', marginTop: '0.5rem' }}
      >
        Sign in / Create free account
      </button>
    </div>
  )
}

function PageTracker() {
  const location = useLocation()
  useEffect(() => { trackPage(location.pathname) }, [location.pathname])
  return null
}

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const { user } = useAuth()

  const openAuth = () => setAuthOpen(true)
  const closeAuth = () => setAuthOpen(false)

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f8fafc' }}>
      {user && <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header onMenuClick={() => setSidebarOpen(true)} onSignIn={openAuth} />
        <main style={{ flex: 1, overflowY: 'auto' }}>
          <Routes>
            {/* Root: landing for guests, dashboard for users */}
            <Route path="/" element={user ? <Dashboard /> : <LandingPage onSignIn={openAuth} />} />

            {/* Public routes — no login required */}
            <Route path="/library" element={<LibraryHome />} />
            <Route path="/library/new-chapter/:examId/:subjectId" element={<GuestGuard onSignIn={openAuth}><AdminRoute><ChapterEditor /></AdminRoute></GuestGuard>} />
            <Route path="/library/edit-chapter/:chapterId" element={<GuestGuard onSignIn={openAuth}><AdminRoute><ChapterEditor /></AdminRoute></GuestGuard>} />
            <Route path="/library/:examId/:subjectId/:chapterId" element={<ChapterView />} />
            <Route path="/preparation" element={<PreparationHome />} />
            <Route path="/current-affairs" element={<CurrentAffairsHome />} />
            <Route path="/current-affairs/:articleId" element={<ArticleView />} />
            <Route path="/news" element={<NewsHome />} />
            <Route path="/pyq" element={<PYQHome />} />

            {/* Protected routes — require sign-in */}
            <Route path="/notes" element={<GuestGuard onSignIn={openAuth}><NotesHome /></GuestGuard>} />
            <Route path="/notes/:noteId" element={<GuestGuard onSignIn={openAuth}><NoteEditor /></GuestGuard>} />
            <Route path="/planner" element={<GuestGuard onSignIn={openAuth}><PlannerHome /></GuestGuard>} />
            <Route path="/bookmarks" element={<GuestGuard onSignIn={openAuth}><BookmarksHome /></GuestGuard>} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
            <Route path="/admin/current-affairs/new" element={<AdminRoute><ArticleEditor /></AdminRoute>} />
            <Route path="/admin/current-affairs/:articleId" element={<AdminRoute><ArticleEditor /></AdminRoute>} />
            <Route path="/admin/chapters/new" element={<AdminRoute><ChapterEditor adminMode /></AdminRoute>} />
            <Route path="/admin/chapters/:chapterId/edit" element={<AdminRoute><ChapterEditor adminMode /></AdminRoute>} />
          </Routes>
        </main>
        <Footer />
      </div>
      {authOpen && <AuthModal onClose={closeAuth} />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PageTracker />
        <AppShell />
        <PWAInstallBanner />
        <UpdatePrompt />
      </AuthProvider>
    </BrowserRouter>
  )
}
