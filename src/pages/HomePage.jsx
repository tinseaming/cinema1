import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Crown,
  Film,
  MapPin,
  Play,
  Popcorn,
  Sparkles,
  Star,
  Ticket,
} from 'lucide-react'
import {
  EXPERIENCES,
  HERO_SLIDES,
  getShowtimesForMovie,
  getUpcomingDates,
} from '../data/cinemaData'
import { useCinema } from '../context/CinemaContext'
import MovieCard from '../components/MovieCard'

const FORMAT_FILTERS = ['All', 'IMAX', '4DX', 'ScreenX', 'Diamond Class', 'Dolby Atmos']
const MONTHS = ['All', 'January', 'February', 'March']

export default function HomePage() {
  const {
    selectedCinema,
    setSelectedCinema,
    setTrailerMovie,
    setAuthModalOpen,
    user,
    movies,
    cinemas,
    promotions,
  } = useCinema()
  const navigate = useNavigate()

  // Hero carousel state
  const [slideIdx, setSlideIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  // Catalog state
  const [catalogTab, setCatalogTab] = useState('now_showing')
  const [selectedDateIdx, setSelectedDateIdx] = useState(0)
  const [selectedMonth, setSelectedMonth] = useState('All')
  const [selectedFormat, setSelectedFormat] = useState('All')
  const [copiedCode, setCopiedCode] = useState(null)

  // Quick-book bar state
  const dates = useMemo(() => getUpcomingDates(10), [])
  const nowShowingMovies = useMemo(
    () => movies.filter((m) => m.status === 'now_showing'),
    [movies]
  )
  const [qbCinema, setQbCinema] = useState(cinemas[0]?.code || '')
  const [qbMovie, setQbMovie] = useState(nowShowingMovies[0]?.id || '')
  const [qbDate, setQbDate] = useState(0)

  const qbSessions = useMemo(() => {
    if (!qbMovie || !qbCinema) return []
    const groups = getShowtimesForMovie(qbMovie, qbDate, qbCinema, movies, cinemas)
    return groups.flatMap((g) => g.formatGroups.flatMap((fg) => fg.sessions))
  }, [qbMovie, qbDate, qbCinema, movies, cinemas])

  const [qbSessionId, setQbSessionId] = useState('')
  useEffect(() => {
    setQbSessionId(qbSessions[0]?.sessionId || '')
  }, [qbSessions])

  // Auto-advance hero carousel
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [paused])

  const activeSlide = HERO_SLIDES[slideIdx]
  const activeSlideMovie = movies.find((m) => m.id === activeSlide.movieId)

  // Filtered movies for catalog grid
  const displayedMovies = useMemo(() => {
    return movies.filter((m) => {
      if (m.status !== catalogTab) return false
      if (catalogTab === 'coming_soon' && selectedMonth !== 'All' && m.releaseMonth !== selectedMonth) {
        return false
      }
      if (selectedFormat !== 'All' && !m.formats.includes(selectedFormat)) return false
      if (selectedCinema !== 'ALL') {
        const branch = cinemas.find((c) => c.code === selectedCinema)
        if (branch && !m.formats.some((f) => branch.experiences.includes(f))) return false
      }
      return true
    })
  }, [movies, cinemas, catalogTab, selectedMonth, selectedFormat, selectedCinema])

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  return (
    <div id="top" className="pb-8">
      {/* ======================================================= */}
      {/* 1. HERO THEATRICAL CAROUSEL                             */}
      {/* ======================================================= */}
      <section
        className="relative mx-auto max-w-[1440px] px-3 pt-3 sm:px-6 lg:px-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="relative flex min-h-[460px] w-full flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F] shadow-[0_30px_90px_rgba(0,0,0,0.85)] sm:min-h-[540px] sm:rounded-[28px] lg:h-[620px] lg:justify-center">
          {/* Active Slide Background */}
          <img
            key={activeSlide.id}
            src={activeSlide.image}
            alt={activeSlide.title}
            className="absolute inset-0 h-full w-full object-cover object-center animate-ken-burns"
          />

          {/* Layered Cinema Vignettes for Crisp Typography Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/35 to-black/35" />

          {/* Slide Content */}
          <div
            key={`${activeSlide.id}-content`}
            className="relative z-10 flex flex-col justify-end p-5 pb-14 pt-20 sm:p-12 sm:pb-16 lg:p-16 animate-fade-up"
          >
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E50914]/45 bg-[#E50914]/18 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#ff545d] backdrop-blur-md sm:px-3 sm:text-[10px] sm:tracking-[0.2em]">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  {activeSlide.eyebrow}
                </span>
                <span className="flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-300 backdrop-blur-md">
                  <Star className="h-3 w-3 fill-amber-300" /> {activeSlide.score}
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-black uppercase leading-[1.02] tracking-tight text-white drop-shadow-[0_8px_24px_rgba(0,0,0,0.7)] sm:mt-4 sm:text-6xl lg:text-7xl">
                {activeSlide.title}
              </h1>

              <p className="mt-3 max-w-xl text-xs leading-relaxed text-zinc-300 sm:mt-4 sm:text-base">
                {activeSlide.subtitle}
              </p>

              {/* Format & Meta Strip */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs text-zinc-300 sm:mt-5 sm:gap-2">
                <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                  {activeSlide.rating}
                </span>
                <span className="flex items-center gap-1 text-xs text-zinc-300">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {activeSlide.duration}
                </span>
                <span className="text-zinc-600">•</span>
                {activeSlide.badges.map((badge) => (
                  <span
                    key={badge}
                    className={`rounded-md border px-2 py-0.5 text-[9px] font-extrabold tracking-wider sm:text-[10px] ${
                      badge.includes('DIAMOND')
                        ? 'border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#F0D57A]'
                        : 'border-white/15 bg-black/50 text-zinc-200'
                    }`}
                  >
                    {badge}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
                <Link
                  to={`/movie/${activeSlide.movieId}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#E50914] px-5 py-3 text-xs font-bold text-white shadow-[0_10px_30px_rgba(229,9,20,0.5)] transition hover:scale-[1.02] hover:bg-[#ff1e29] sm:flex-none sm:px-7 sm:py-3.5 sm:text-sm"
                >
                  <Ticket className="h-4 w-4" />
                  Book Tickets
                </Link>
                {activeSlideMovie && (
                  <button
                    type="button"
                    onClick={() => setTrailerMovie(activeSlideMovie)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:border-white/35 hover:bg-white/18 sm:flex-none sm:px-6 sm:py-3.5 sm:text-sm cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Watch Trailer
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Slide Navigation Controls */}
          <div className="absolute bottom-4 left-5 right-5 z-20 flex items-center justify-between sm:bottom-6 sm:left-12 sm:right-12 lg:left-16 lg:right-16">
            {/* Progress Dots */}
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`relative h-1.5 overflow-hidden rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-12 bg-white/25' : 'w-3 bg-white/25 hover:bg-white/50'
                  }`}
                >
                  {idx === slideIdx && (
                    <span
                      key={`${slideIdx}-${paused}`}
                      className={`absolute inset-y-0 left-0 rounded-full bg-[#E50914] ${
                        paused ? 'w-full' : 'animate-slide-progress'
                      }`}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Arrows */}
            <div className="hidden items-center gap-2 sm:flex">
              <button
                onClick={() => setSlideIdx((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:border-white/40 hover:bg-black/80 cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSlideIdx((p) => (p + 1) % HERO_SLIDES.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:border-white/40 hover:bg-black/80 cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ======================================================= */}
        {/* 2. FLOATING QUICK-BOOKING BAR                           */}
        {/* ======================================================= */}
        <div className="relative z-20 mx-auto mt-3 max-w-6xl px-0 sm:-mt-8 sm:px-6">
          <div className="glass-panel rounded-2xl p-3.5 shadow-[0_20px_60px_rgba(0,0,0,0.85)] sm:p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
              {/* Cinema */}
              <div className="lg:col-span-3">
                <label className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                  <MapPin className="h-3 w-3 text-[#E50914]" /> Cinema
                </label>
                <select
                  value={qbCinema}
                  onChange={(e) => setQbCinema(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#E50914] focus:outline-none"
                >
                  {cinemas.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Movie */}
              <div className="lg:col-span-3">
                <label className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                  <Film className="h-3 w-3 text-[#E50914]" /> Movie
                </label>
                <select
                  value={qbMovie}
                  onChange={(e) => setQbMovie(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#E50914] focus:outline-none"
                >
                  {nowShowingMovies.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div className="lg:col-span-2">
                <label className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                  <Calendar className="h-3 w-3 text-[#E50914]" /> Date
                </label>
                <select
                  value={qbDate}
                  onChange={(e) => setQbDate(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#E50914] focus:outline-none"
                >
                  {dates.slice(0, 7).map((d) => (
                    <option key={d.iso} value={d.index}>
                      {d.shortDay}, {d.dateNum} {d.month}
                    </option>
                  ))}
                </select>
              </div>

              {/* Showtime */}
              <div className="lg:col-span-2">
                <label className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                  <Clock className="h-3 w-3 text-[#E50914]" /> Time & Hall
                </label>
                <select
                  value={qbSessionId}
                  onChange={(e) => setQbSessionId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#E50914] focus:outline-none"
                >
                  {qbSessions.map((s) => (
                    <option key={s.sessionId} value={s.sessionId}>
                      {s.time} • {s.format}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Book Submit */}
              <div className="sm:col-span-2 lg:col-span-2">
                <button
                  type="button"
                  onClick={() => {
                    if (qbSessionId) navigate(`/book/${encodeURIComponent(qbSessionId)}`)
                    else navigate(`/movie/${qbMovie}`)
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_8px_22px_rgba(229,9,20,0.4)] transition hover:bg-[#ff1e29] cursor-pointer"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  Quick Book
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* 3. NOW SHOWING / COMING SOON MOVIE CATALOG              */}
      {/* ======================================================= */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:mt-16 sm:px-6 lg:px-8">
        {/* Header Row: Tabs + Format Pills */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="flex items-center gap-6 border-b border-white/8 pb-3 md:border-none md:pb-0">
            <button
              onClick={() => setCatalogTab('now_showing')}
              className={`relative pb-1 font-display text-2xl font-extrabold tracking-tight transition sm:text-3xl cursor-pointer ${
                catalogTab === 'now_showing' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Now Showing
              {catalogTab === 'now_showing' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-[#E50914]" />
              )}
            </button>
            <button
              onClick={() => setCatalogTab('coming_soon')}
              className={`relative pb-1 font-display text-2xl font-extrabold tracking-tight transition sm:text-3xl cursor-pointer ${
                catalogTab === 'coming_soon' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Coming Soon
              {catalogTab === 'coming_soon' && (
                <span className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-[#E50914]" />
              )}
            </button>
          </div>

          {/* Format Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {FORMAT_FILTERS.map((fmt) => (
              <button
                key={fmt}
                onClick={() => setSelectedFormat(fmt)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedFormat === fmt
                    ? fmt === 'Diamond Class'
                      ? 'border-[#D4AF37]/60 bg-[#D4AF37]/20 text-[#F0D57A]'
                      : 'border-[#E50914] bg-[#E50914] text-white'
                    : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Date Strip (Now Showing) OR Month Strip (Coming Soon) */}
        <div className="mt-6">
          {catalogTab === 'now_showing' ? (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
              {dates.map((d) => {
                const active = d.index === selectedDateIdx
                return (
                  <button
                    key={d.iso}
                    onClick={() => setSelectedDateIdx(d.index)}
                    className={`flex min-w-[78px] shrink-0 flex-col items-center rounded-2xl border px-3.5 py-2.5 transition cursor-pointer ${
                      active
                        ? 'border-[#E50914] bg-[#E50914]/14 text-white shadow-[0_0_24px_rgba(229,9,20,0.22)]'
                        : 'border-white/8 bg-[#101015] text-zinc-400 hover:border-white/20 hover:text-zinc-100'
                    }`}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider">
                      {d.shortDay}
                    </span>
                    <span className="mt-0.5 font-display text-lg font-extrabold leading-none">
                      {d.dateNum}
                    </span>
                    <span className="mt-0.5 text-[10px] text-zinc-400">{d.month}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              {MONTHS.map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMonth(m)}
                  className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-bold transition cursor-pointer sm:px-5 ${
                    selectedMonth === m
                      ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                      : 'border-white/8 bg-[#101015] text-zinc-400 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {m === 'All' ? 'All Upcoming' : `${m} 2027`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Active Cinema Filter Notice */}
        {selectedCinema !== 'ALL' && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-zinc-300">
            <span>
              Filtering screenings available at{' '}
              <strong className="text-white">
                {cinemas.find((c) => c.code === selectedCinema)?.name}
              </strong>
            </span>
            <button
              onClick={() => setSelectedCinema('ALL')}
              className="font-semibold text-[#E50914] hover:underline cursor-pointer"
            >
              Show All Branches
            </button>
          </div>
        )}

        {/* Movie Cards Grid */}
        {displayedMovies.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-white/8 bg-[#101015] p-12 text-center">
            <Film className="mx-auto h-10 w-10 text-zinc-600" />
            <p className="mt-3 font-display text-lg font-bold text-white">
              No titles match this filter combination
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Try resetting your format or branch selection to see all screenings.
            </p>
            <button
              onClick={() => {
                setSelectedFormat('All')
                setSelectedMonth('All')
                setSelectedCinema('ALL')
              }}
              className="mt-4 rounded-full bg-[#E50914] px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
            {displayedMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>

      {/* ======================================================= */}
      {/* 4. SIGNATURE HALL EXPERIENCES                           */}
      {/* ======================================================= */}
      <section id="experiences" className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
              Beyond Standard Cinema
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Signature Hall Experiences
            </h2>
          </div>
          <Link
            to="/cinemas"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-300 transition hover:text-white"
          >
            Explore All 6 Branches <ArrowRight className="h-3.5 w-3.5 text-[#E50914]" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {EXPERIENCES.map((exp) => {
            const isGold = exp.accent === 'gold'
            return (
              <div
                key={exp.id}
                className={`group relative overflow-hidden rounded-3xl border bg-[#101015] transition-all duration-500 hover:-translate-y-1 ${
                  isGold
                    ? 'border-[#D4AF37]/35 hover:border-[#D4AF37]/70'
                    : 'border-white/10 hover:border-[#E50914]/50'
                }`}
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={exp.image}
                    alt={exp.name}
                    className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-106 ${
                      exp.id === 'screenx' ? 'brightness-125 contrast-105' : ''
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-[#101015]/35 to-transparent" />
                  <span
                    className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] backdrop-blur-md ${
                      isGold
                        ? 'border-[#D4AF37]/50 bg-[#D4AF37]/20 text-[#F0D57A]'
                        : 'border-[#E50914]/50 bg-[#E50914]/20 text-white'
                    }`}
                  >
                    {exp.badge}
                  </span>
                </div>

                <div className="p-6 pt-2">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-display text-2xl font-extrabold text-white">{exp.name}</h3>
                    <span className="font-mono text-xs font-bold text-zinc-400">
                      From <span className={isGold ? 'text-[#F0D57A]' : 'text-white'}>{exp.priceFrom}</span>
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{exp.tagline}</p>

                  <ul className="mt-4 space-y-2 border-t border-white/8 pt-4 text-xs text-zinc-300">
                    {exp.specs.map((spec) => (
                      <li key={spec} className="flex items-center gap-2">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isGold ? 'bg-[#D4AF37]' : 'bg-[#E50914]'
                          }`}
                        />
                        {spec}
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={exp.id === 'diamond' ? '/cinemas/FBL' : exp.id === 'screenx' ? '/cinemas/OL' : '/cinemas/271'}
                    className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                      isGold
                        ? 'bg-[#D4AF37] text-black hover:bg-[#e5c453]'
                        : 'border border-white/15 bg-white/5 text-white hover:border-[#E50914] hover:bg-[#E50914]'
                    }`}
                  >
                    View {exp.name} Showtimes
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ======================================================= */}
      {/* 5. WHAT'S NEW & PROMOTIONS                              */}
      {/* ======================================================= */}
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E50914]">
              Deals & Privileges
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              What’s New at Legend
            </h2>
          </div>
          <Link
            to="/offers"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-300 transition hover:text-white"
          >
            All Promotions <ArrowRight className="h-3.5 w-3.5 text-[#E50914]" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {promotions.slice(0, 4).map((promo) => (
            <div
              key={promo.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101015] transition hover:border-white/25"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={promo.image}
                  alt={promo.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-transparent to-black/30" />
                <span className="absolute left-3 top-3 rounded-lg bg-[#E50914] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  {promo.highlight}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  {promo.category}
                </span>
                <h3 className="mt-1 font-display text-base font-bold leading-snug text-white">
                  {promo.title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-zinc-400">{promo.summary}</p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/8 pt-3">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(promo.code)}
                    className="flex items-center gap-1.5 rounded-lg border border-dashed border-white/20 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#F0D57A] transition hover:border-[#D4AF37] cursor-pointer"
                  >
                    {copiedCode === promo.code ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        {promo.code}
                      </>
                    )}
                  </button>
                  <Link
                    to="/offers"
                    className="text-xs font-bold text-zinc-300 transition hover:text-[#E50914]"
                  >
                    Details →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ======================================================= */}
      {/* 6. LEGEND CLUB MEMBERSHIP & F&B EXPRESS BANNER          */}
      {/* ======================================================= */}
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Legend Club Card */}
          <div className="glass-gold relative overflow-hidden rounded-3xl p-8 lg:col-span-7">
            <div className="relative z-10 max-w-lg">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F0D57A]">
                <Crown className="h-3.5 w-3.5" />
                Legend Club Membership
              </span>
              <h3 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white">
                Save 10% on Every Ticket & Popcorn Combo.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Join free in seconds to unlock automatic member discounts, earn points on every
                booking, and receive early access to IMAX & Diamond Class premieres.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {user ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-5 py-2.5 text-xs font-bold text-emerald-300">
                    <Check className="h-4 w-4" />
                    Active Member: {user.name} (10% OFF Applied)
                  </div>
                ) : (
                  <button
                    onClick={() => setAuthModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-black shadow-lg transition hover:bg-[#e8c657] cursor-pointer"
                  >
                    Join Legend Club Free
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Express F&B Pre-Order Card */}
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101015] p-8 lg:col-span-5">
            <img
              src="/images/fnb-combo.jpg"
              alt="Cinema Popcorn Combo"
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090D] via-[#09090D]/80 to-transparent" />
            <div className="relative z-10 flex h-full flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E50914] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white">
                  <Popcorn className="h-3.5 w-3.5" />
                  Skip the Concession Line
                </span>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-white">
                  Artisanal Popcorn & Combos Ready on Arrival.
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                  Pre-order Caramel Popcorn, Truffle Feast, or Loaded Nachos online and scan at the
                  Express Counter.
                </p>
              </div>
              <Link
                to="/fnb"
                className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:border-[#E50914] hover:bg-[#E50914]"
              >
                Order Food & Drinks
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
