import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { CinemaProvider } from './context/CinemaContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import SearchModal from './components/SearchModal'
import TrailerModal from './components/TrailerModal'
import AuthModal from './components/AuthModal'
import HomePage from './pages/HomePage'
import MovieDetailPage from './pages/MovieDetailPage'
import BookingFlowPage from './pages/BookingFlowPage'
import CinemasPage from './pages/CinemasPage'
import CinemaDetailPage from './pages/CinemaDetailPage'
import OffersPage from './pages/OffersPage'
import FnbPage from './pages/FnbPage'
import TicketsPage from './pages/TicketsPage'
import AdminPage from './pages/AdminPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function AppShell() {
  const location = useLocation()
  const isCheckout = location.pathname.startsWith('/book/')
  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <div className="flex min-h-screen flex-col bg-[#070709] text-zinc-100">
      <ScrollToTop />
      {!isAdminRoute && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/movie/:id" element={<MovieDetailPage />} />
          <Route path="/book/:sessionId" element={<BookingFlowPage />} />
          <Route path="/cinemas" element={<CinemasPage />} />
          <Route path="/cinemas/:code" element={<CinemaDetailPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/fnb" element={<FnbPage />} />
          <Route path="/tickets" element={<TicketsPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
      {!isCheckout && !isAdminRoute && <Footer />}
      <SearchModal />
      <TrailerModal />
      <AuthModal />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <CinemaProvider>
        <AppShell />
      </CinemaProvider>
    </BrowserRouter>
  )
}
