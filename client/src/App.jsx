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
import AuthModal from './components/Auth/AuthModal'
import PWAInstallBanner from './components/PWA/PWAInstallBanner'
import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { initAnalytics, trackPage } from './analytics'

initAnalytics()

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
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </main>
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
      </AuthProvider>
    </BrowserRouter>
  )
}
