import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  Crown,
  Film,
  Globe,
  Home,
  LogOut,
  MapPin,
  Menu,
  Popcorn,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Ticket,
  User,
  X,
} from 'lucide-react'
import { useCinema } from '../context/CinemaContext'

const NAV_ITEMS = [
  { to: '/', label: 'Home', labelKh: 'ទំព័រដើម', icon: Home, end: true },
  { to: '/cinemas', label: 'Cinemas', labelKh: 'រោងភាពយន្ត', icon: MapPin },
  { to: '/offers', label: 'Offers', labelKh: 'ប្រូម៉ូសិន', icon: Tag },
  { to: '/fnb', label: 'F&B', labelKh: 'អាហារ និងភេសជ្ជៈ', icon: Popcorn },
]

export default function Navbar() {
  const {
    selectedCinema,
    setSelectedCinema,
    language,
    setLanguage,
    setSearchOpen,
    setAuthModalOpen,
    user,
    logoutMember,
    isAdmin,
    cinemas,
    upcomingCount,
  } = useCinema()

  const location = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [cinemaDropdownOpen, setCinemaDropdownOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isCheckoutRoute = location.pathname.startsWith('/book/')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setSearchOpen])

  const activeCinemaObj = cinemas.find((c) => c.code === selectedCinema)

  if (isCheckoutRoute) {
    return (
      <header className="sticky top-0 z-40 border-b border-white/8 bg-[#070709]/92 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="text-xs font-medium text-zinc-400 transition hover:text-white cursor-pointer"
          >
            ← Exit Checkout
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <BrandLogo />
          </Link>

          <button
            onClick={() => setLanguage(language === 'EN' ? 'KH' : 'EN')}
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-white/20 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#E50914]" />
            <span>{language}</span>
          </button>
        </div>
      </header>
    )
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#070709]/92 shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-2xl'
          : 'bg-gradient-to-b from-[#070709]/95 via-[#070709]/80 to-transparent backdrop-blur-md'
      }`}
    >
      {/* Top Tier */}
      <div className="border-b border-white/7">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
          {/* Left: Search trigger */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-200 md:hidden cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            {/* Mobile: icon-only search */}
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-200 sm:hidden cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Tablet & desktop: full search bar */}
            <button
              onClick={() => setSearchOpen(true)}
              className="group hidden w-full max-w-[260px] items-center justify-between gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-left text-xs text-zinc-400 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-zinc-200 sm:flex cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 text-zinc-400 transition group-hover:text-[#E50914]" />
                <span className="truncate">
                  {language === 'KH' ? 'ស្វែងរកភាពយន្ត...' : 'Search movies, halls...'}
                </span>
              </span>
              <kbd className="hidden rounded border border-white/10 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline-block">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Center: Brand Logo */}
          <Link to="/" className="flex shrink-0 items-center justify-center">
            <BrandLogo />
          </Link>

          {/* Right: Admin, Ticket, Auth, Language */}
          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:gap-2.5">
            <Link
              to="/admin"
              title="Admin Console"
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition md:flex ${
                isAdmin
                  ? 'border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#F0D57A] hover:bg-[#D4AF37]/25'
                  : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span className="hidden lg:inline">{isAdmin ? 'Admin Panel' : 'Admin'}</span>
            </Link>

            <Link
              to="/tickets"
              aria-label="My Tickets"
              className="relative flex h-9 shrink-0 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-2.5 text-xs font-semibold text-zinc-100 transition hover:border-[#E50914]/50 hover:bg-[#E50914]/15 sm:px-3.5"
            >
              <Ticket className="h-3.5 w-3.5 text-[#E50914]" />
              <span className="hidden sm:inline">{language === 'KH' ? 'សំបុត្រ' : 'Tickets'}</span>
              {upcomingCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E50914] px-1 font-mono text-[10px] font-bold text-white">
                  {upcomingCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 py-1 pl-2.5 pr-1.5">
                <Crown className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span className="hidden max-w-[100px] truncate text-xs font-semibold text-[#F0D57A] lg:inline">
                  {user.name}
                </span>
                <button
                  onClick={logoutMember}
                  title="Sign Out"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-black/35 text-zinc-300 transition hover:bg-black/60 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                aria-label="Join Club"
                className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#E50914] px-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(229,9,20,0.35)] transition hover:bg-[#ff1e29] sm:px-3.5 cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {language === 'KH' ? 'ចូលរួម' : 'Join Club'}
                </span>
              </button>
            )}

            <button
              onClick={() => setLanguage(language === 'EN' ? 'KH' : 'EN')}
              className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/25 md:flex cursor-pointer"
              title="Switch Language"
            >
              <Globe className="h-3.5 w-3.5 text-zinc-400" />
              <span>{language}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Nav Tier (Desktop) */}
      <div className="hidden border-b border-white/6 bg-black/30 md:block">
        <div className="mx-auto flex h-11 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold tracking-wide transition ${
                      isActive
                        ? 'bg-[#E50914]/15 text-white shadow-[inset_0_0_0_1px_rgba(229,9,20,0.35)]'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{language === 'KH' ? item.labelKh : item.label}</span>
                </NavLink>
              )
            })}
            <a
              href="/#experiences"
              onClick={(e) => {
                if (location.pathname !== '/') {
                  e.preventDefault()
                  navigate('/')
                  setTimeout(() => {
                    document.getElementById('experiences')?.scrollIntoView({ behavior: 'smooth' })
                  }, 150)
                }
              }}
              className="flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold tracking-wide text-zinc-400 transition hover:bg-white/5 hover:text-[#F0D57A]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>{language === 'KH' ? 'បទពិសោធន៍ VIP' : 'Experiences'}</span>
            </a>
          </nav>

          {/* Global Cinema Selector */}
          <div className="relative">
            <button
              onClick={() => setCinemaDropdownOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-zinc-200 transition hover:border-white/25 cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5 text-[#E50914]" />
              <span>{activeCinemaObj ? activeCinemaObj.name : `All Cinemas (${cinemas.length})`}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                  cinemaDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {cinemaDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setCinemaDropdownOpen(false)}
                />
                <div className="absolute right-0 z-20 mt-2 w-72 overflow-hidden rounded-2xl border border-white/10 bg-[#121217]/98 p-1.5 shadow-2xl backdrop-blur-2xl">
                  <button
                    onClick={() => {
                      setSelectedCinema('ALL')
                      setCinemaDropdownOpen(false)
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                      selectedCinema === 'ALL'
                        ? 'bg-[#E50914]/15 text-white'
                        : 'text-zinc-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Film className="h-3.5 w-3.5 text-[#E50914]" />
                      All Legend Cinemas
                    </span>
                    <span className="text-[10px] text-zinc-500">{cinemas.length} Locations</span>
                  </button>
                  <div className="my-1 border-t border-white/7" />
                  {cinemas.map((cinema) => (
                    <button
                      key={cinema.code}
                      onClick={() => {
                        setSelectedCinema(cinema.code)
                        setCinemaDropdownOpen(false)
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                        selectedCinema === cinema.code
                          ? 'bg-[#E50914]/15 text-white'
                          : 'text-zinc-300 hover:bg-white/5'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold">{cinema.name}</p>
                        <p className="text-[10px] text-zinc-500">{cinema.city} • {cinema.hallsCount} Halls</p>
                      </div>
                      <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                        {cinema.tier}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-white/10 bg-[#0C0C10]/98 px-4 py-4 backdrop-blur-2xl md:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                      isActive ? 'bg-[#E50914] text-white' : 'bg-white/5 text-zinc-300'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              )
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/8 pt-3">
            <Link
              to="/tickets"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-zinc-300"
            >
              <Ticket className="h-4 w-4 text-[#E50914]" />
              My Tickets
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3.5 py-2.5 text-xs font-semibold text-[#F0D57A]"
            >
              <ShieldCheck className="h-4 w-4" />
              {isAdmin ? 'Admin Panel' : 'Admin'}
            </Link>
            <button
              onClick={() => setLanguage(language === 'EN' ? 'KH' : 'EN')}
              className="col-span-2 flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-zinc-300 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-zinc-400" />
                Language
              </span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] text-white">
                {language === 'EN' ? 'English' : 'ខ្មែរ'}
              </span>
            </button>
          </div>
          <div className="mt-3 border-t border-white/8 pt-3">
            <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
              Preferred Cinema
            </label>
            <select
              value={selectedCinema}
              onChange={(e) => setSelectedCinema(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#14141A] px-3 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
            >
              <option value="ALL">All Legend Cinemas ({cinemas.length})</option>
              {cinemas.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  )
}

export function BrandLogo() {
  return (
    <div className="flex items-center gap-2 sm:gap-2.5">
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E50914]/50 bg-gradient-to-br from-[#1A080A] to-[#0B0B0F] shadow-[0_0_24px_rgba(229,9,20,0.28)] sm:h-9 sm:w-9">
        <span className="font-display text-base font-black tracking-tight text-[#E50914] sm:text-lg">L</span>
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display text-xs font-extrabold tracking-[0.16em] text-white sm:text-lg sm:tracking-[0.2em]">
          LEGEND
        </span>
        <span className="text-[8px] font-semibold tracking-[0.28em] text-[#D4AF37] sm:text-[9px] sm:tracking-[0.34em]">
          CINEMA
        </span>
      </div>
    </div>
  )
}
