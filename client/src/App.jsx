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

function PageTracker() {
  const location = useLocation()
  useEffect(() => { trackPage(location.pathname) }, [location.pathname])
  return null
}

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()

  if (!user) return <AuthModal />

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f8fafc' }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main style={{ flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/library" element={<LibraryHome />} />
            <Route path="/library/new-chapter/:examId/:subjectId" element={<ChapterEditor />} />
            <Route path="/library/edit-chapter/:chapterId" element={<ChapterEditor />} />
            <Route path="/library/:examId/:subjectId/:chapterId" element={<ChapterView />} />
            <Route path="/notes" element={<NotesHome />} />
            <Route path="/notes/:noteId" element={<NoteEditor />} />
            <Route path="/news" element={<NewsHome />} />
            <Route path="/planner" element={<PlannerHome />} />
            <Route path="/preparation" element={<PreparationHome />} />
            <Route path="/bookmarks" element={<BookmarksHome />} />
            <Route path="/current-affairs" element={<CurrentAffairsHome />} />
            <Route path="/current-affairs/:articleId" element={<ArticleView />} />
            <Route path="/pyq" element={<PYQHome />} />
            <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
            <Route path="/admin/current-affairs/new" element={<AdminRoute><ArticleEditor /></AdminRoute>} />
            <Route path="/admin/current-affairs/:articleId" element={<AdminRoute><ArticleEditor /></AdminRoute>} />
            <Route path="/admin/chapters/new" element={<AdminRoute><ChapterEditor adminMode /></AdminRoute>} />
            <Route path="/admin/chapters/:chapterId/edit" element={<AdminRoute><ChapterEditor adminMode /></AdminRoute>} />
          </Routes>
        </main>
        <Footer />
      </div>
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
