import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronLeft,
  Clock,
  Film,
  Languages,
  MapPin,
  Play,
  ShieldCheck,
  Star,
  Tag,
  Users,
  X,
} from 'lucide-react'
import {
  RATING_META,
  getShowtimesForMovie,
  getUpcomingDates,
} from '../data/cinemaData'
import { useCinema } from '../context/CinemaContext'

export default function MovieDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { selectedCinema, setTrailerMovie, movies, cinemas } = useCinema()

  const movie = movies.find((m) => m.id === id) || movies[0]
  const ratingInfo = RATING_META[movie.rating] || RATING_META.PG

  const [activeTab, setActiveTab] = useState('showtimes')
  const [dateIdx, setDateIdx] = useState(0)
  const [branchFilter, setBranchFilter] = useState(selectedCinema || 'ALL')
  const [collapsedCinemas, setCollapsedCinemas] = useState({})
  const [pendingSession, setPendingSession] = useState(null)

  const dates = useMemo(() => getUpcomingDates(7), [])
  const cinemaShowtimes = useMemo(
    () => getShowtimesForMovie(movie.id, dateIdx, branchFilter, movies, cinemas),
    [movie.id, dateIdx, branchFilter, movies, cinemas]
  )

  const toggleCinema = (code) => {
    setCollapsedCinemas((prev) => ({ ...prev, [code]: !prev[code] }))
  }

  const handleConfirmAdvisory = () => {
    if (!pendingSession) return
    const sessionId = pendingSession.sessionId
    setPendingSession(null)
    navigate(`/book/${encodeURIComponent(sessionId)}`)
  }

  return (
    <div className="relative pb-16">
      {/* Ambient Blurred Backdrop Glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[460px] overflow-hidden">
        <img
          src={movie.backdrop || movie.poster}
          alt=""
          className="h-full w-full scale-110 object-cover opacity-22 blur-3xl"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/40 via-[#070709]/85 to-[#070709]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Movies
        </Link>

        {/* =================================================== */}
        {/* MOVIE HERO DETAIL CARD                              */}
        {/* =================================================== */}
        <div className="mt-4 overflow-hidden rounded-3xl border border-white/12 bg-[#101016]/90 shadow-[0_24px_70px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Poster + Metadata */}
            <div className="flex flex-col gap-6 p-6 sm:flex-row sm:p-8 lg:col-span-7">
              <div className="mx-auto w-44 shrink-0 sm:mx-0 sm:w-48">
                <div className="overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="aspect-[2/3] w-full object-cover"
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${ratingInfo.color}`}
                    >
                      {movie.rating}
                    </span>
                    <span className="flex items-center gap-1 rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                      <Star className="h-3 w-3 fill-amber-300" /> {movie.score}
                      <span className="text-[10px] font-normal text-amber-200/70">
                        ({movie.votes})
                      </span>
                    </span>
                    {movie.advanceTicket && (
                      <span className="rounded-md bg-[#E50914] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                        Advance Ticket Open
                      </span>
                    )}
                  </div>

                  <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
                    {movie.title}
                  </h1>
                  <p className="mt-1.5 text-sm italic text-zinc-400">“{movie.tagline}”</p>

                  {/* Structured Meta List */}
                  <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center gap-2 text-zinc-300">
                      <Tag className="h-3.5 w-3.5 shrink-0 text-[#E50914]" />
                      <span className="truncate">{movie.genres.join(', ')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-300">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#E50914]" />
                      <span>{movie.duration}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-300">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#E50914]" />
                      <span>{movie.releaseDate}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-300">
                      <Languages className="h-3.5 w-3.5 shrink-0 text-[#E50914]" />
                      <span>
                        Audio {movie.languages.audio} • Sub {movie.languages.subtitles.join('/')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Format Pills */}
                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/8 pt-4">
                  {movie.formats.map((fmt) => (
                    <span
                      key={fmt}
                      className={`rounded-lg border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                        fmt === 'Diamond Class'
                          ? 'border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#F0D57A]'
                          : 'border-white/12 bg-white/[0.04] text-zinc-200'
                      }`}
                    >
                      {fmt}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Trailer Key Visual */}
            <div className="relative min-h-[240px] overflow-hidden lg:col-span-5">
              <img
                src={movie.backdrop || movie.poster}
                alt={`${movie.title} trailer`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#101016] via-[#101016]/35 to-black/25 lg:via-transparent" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <button
                  type="button"
                  onClick={() => setTrailerMovie(movie)}
                  className="group flex h-18 w-18 items-center justify-center rounded-full border-2 border-white/30 bg-[#E50914] text-white shadow-[0_0_50px_rgba(229,9,20,0.75)] transition duration-300 hover:scale-110 hover:bg-[#ff1e29] cursor-pointer"
                  aria-label="Play Official Trailer"
                >
                  <Play className="ml-1 h-8 w-8 fill-current" />
                </button>
                <span className="mt-3 rounded-full border border-white/15 bg-black/65 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-white backdrop-blur-md">
                  Watch Official Trailer
                </span>
              </div>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-6 border-t border-white/8 px-6 sm:px-8">
            <button
              onClick={() => setActiveTab('showtimes')}
              className={`border-b-2 py-4 text-sm font-bold transition cursor-pointer ${
                activeTab === 'showtimes'
                  ? 'border-[#E50914] text-white'
                  : 'border-transparent text-zinc-400 hover:text-white'
              }`}
            >
              Showtimes & Tickets
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`border-b-2 py-4 text-sm font-bold transition cursor-pointer ${
                activeTab === 'details'
                  ? 'border-[#E50914] text-white'
                  : 'border-transparent text-zinc-400 hover:text-white'
              }`}
            >
              Synopsis & Cast
            </button>
          </div>
        </div>

        {/* =================================================== */}
        {/* TAB 1: SHOWTIME PICKER                              */}
        {/* =================================================== */}
        {activeTab === 'showtimes' ? (
          <div className="mt-8">
            {movie.status === 'coming_soon' && !movie.advanceTicket ? (
              <div className="rounded-3xl border border-white/10 bg-[#101015] p-12 text-center">
                <Calendar className="mx-auto h-10 w-10 text-[#E50914]" />
                <h2 className="mt-4 font-display text-2xl font-bold text-white">
                  Releasing {movie.releaseDate}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-zinc-400">
                  Showtimes for {movie.title} will be announced soon. Watch the trailer or explore
                  our Now Showing blockbusters in the meantime.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    onClick={() => setTrailerMovie(movie)}
                    className="rounded-full bg-[#E50914] px-6 py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Watch Trailer
                  </button>
                  <Link
                    to="/"
                    className="rounded-full border border-white/15 bg-white/5 px-6 py-2.5 text-xs font-bold text-white"
                  >
                    Now Showing
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Location Dropdown + Date Strip */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                    {dates.map((d) => (
                      <button
                        key={d.iso}
                        onClick={() => setDateIdx(d.index)}
                        className={`flex min-w-[78px] shrink-0 flex-col items-center rounded-2xl border px-3.5 py-2.5 transition cursor-pointer ${
                          d.index === dateIdx
                            ? 'border-[#E50914] bg-[#E50914]/15 text-white shadow-[0_0_24px_rgba(229,9,20,0.22)]'
                            : 'border-white/8 bg-[#101015] text-zinc-400 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        <span className="text-[10px] font-semibold uppercase">{d.shortDay}</span>
                        <span className="mt-0.5 font-display text-lg font-extrabold">
                          {d.dateNum}
                        </span>
                        <span className="text-[10px] text-zinc-400">{d.month}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" /> Plenty
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-amber-400" /> Filling Fast
                      </span>
                    </div>

                    <select
                      value={branchFilter}
                      onChange={(e) => setBranchFilter(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#101015] px-4 py-2.5 text-xs font-bold text-white focus:border-[#E50914] focus:outline-none sm:w-auto"
                    >
                      <option value="ALL">All Locations ({cinemas.length})</option>
                      {cinemas.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Cinema Accordions */}
                <div className="mt-6 space-y-4">
                  {cinemaShowtimes.map(({ cinema, formatGroups }) => {
                    const isCollapsed = !!collapsedCinemas[cinema.code]
                    return (
                      <div
                        key={cinema.code}
                        className="overflow-hidden rounded-3xl border border-white/10 bg-[#101015]"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCinema(cinema.code)}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-white/[0.02] sm:gap-4 sm:px-6 sm:py-4 cursor-pointer"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E50914]/35 bg-[#E50914]/10 text-[#E50914] sm:h-10 sm:w-10">
                              <MapPin className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                <h3 className="font-display text-base font-extrabold text-white sm:text-lg">
                                  {cinema.name}
                                </h3>
                                <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-zinc-400">
                                  {cinema.tier}
                                </span>
                              </div>
                              <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
                                {cinema.address}
                              </p>
                            </div>
                          </div>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform ${
                              isCollapsed ? '' : 'rotate-180'
                            }`}
                          />
                        </button>

                        {!isCollapsed && (
                          <div className="space-y-4 border-t border-white/8 px-4 py-4 sm:space-y-5 sm:px-6 sm:py-5">
                            {formatGroups.map((fg) => (
                              <div
                                key={fg.format}
                                className="flex flex-col gap-3 border-b border-white/6 pb-4 last:border-none last:pb-0 sm:pb-5 md:flex-row md:items-center md:justify-between"
                              >
                                <div className="md:min-w-[210px]">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`rounded-md border px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider ${fg.meta.badgeStyle}`}
                                    >
                                      {fg.meta.tierLabel}
                                    </span>
                                    <span className="font-mono text-xs font-bold text-zinc-300">
                                      ${fg.meta.price.toFixed(2)}
                                    </span>
                                  </div>
                                  <p className="mt-1.5 text-[11px] text-zinc-400">
                                    Audio: <strong className="text-zinc-200">{fg.audio}</strong> •
                                    Subtitles:{' '}
                                    <strong className="text-zinc-200">
                                      {fg.subtitles.join(' / ')}
                                    </strong>
                                  </p>
                                </div>

                                <div className="grid flex-1 grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
                                  {fg.sessions.map((session) => (
                                    <button
                                      key={session.sessionId}
                                      onClick={() => setPendingSession(session)}
                                      className="group flex flex-col items-start rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-[#E50914] hover:bg-[#E50914] sm:px-4 cursor-pointer"
                                    >
                                      <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-white sm:gap-2 sm:text-sm">
                                        <span
                                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                            session.availability === 'filling'
                                              ? 'bg-amber-400 group-hover:bg-white'
                                              : 'bg-emerald-400 group-hover:bg-white'
                                          }`}
                                        />
                                        {session.time}
                                      </span>
                                      <span className="mt-0.5 truncate w-full text-[10px] text-zinc-400 group-hover:text-white/85">
                                        {session.hallName}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        ) : (
          /* =================================================== */
          /* TAB 2: SYNOPSIS & CAST                              */
          /* =================================================== */
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-white/10 bg-[#101015] p-6 sm:p-8 lg:col-span-8">
              <h2 className="font-display text-2xl font-extrabold text-white">Synopsis</h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {movie.synopsis}
              </p>

              <h3 className="mt-8 flex items-center gap-2 font-display text-lg font-bold text-white">
                <Users className="h-4 w-4 text-[#E50914]" /> Starring Cast
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {movie.cast.map((actor) => (
                  <div
                    key={actor}
                    className="rounded-2xl border border-white/8 bg-white/[0.03] p-3.5 text-center"
                  >
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#E50914]/35 to-zinc-800 font-display text-sm font-extrabold text-white">
                      {actor
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <p className="mt-2.5 text-xs font-bold text-white">{actor}</p>
                    <p className="text-[10px] text-zinc-500">Cast</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#101015] p-6 lg:col-span-4 space-y-4">
              <h3 className="font-display text-lg font-bold text-white">Technical Specs</h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-white/7 pb-2.5">
                  <span className="text-zinc-500">Director</span>
                  <span className="font-semibold text-white">{movie.director}</span>
                </div>
                <div className="flex justify-between border-b border-white/7 pb-2.5">
                  <span className="text-zinc-500">Runtime</span>
                  <span className="font-semibold text-white">
                    {movie.duration} ({movie.durationMins} min)
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/7 pb-2.5">
                  <span className="text-zinc-500">Classification</span>
                  <span className="font-semibold text-white">
                    {movie.rating} — {ratingInfo.label}
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/7 pb-2.5">
                  <span className="text-zinc-500">Audio</span>
                  <span className="font-semibold text-white">{movie.languages.audio}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Subtitles</span>
                  <span className="font-semibold text-white">
                    {movie.languages.subtitles.join(', ')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =================================================== */}
      {/* CLASSIFICATION / AGE WARNING MODAL                  */}
      {/* =================================================== */}
      {pendingSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
          onClick={() => setPendingSession(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-white/12 bg-[#121218] p-6 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-400/15 text-amber-300">
                  {movie.rating === 'G' ? (
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                    Classification Advisory
                  </p>
                  <h3 className="font-display text-lg font-extrabold text-white">
                    Rated {movie.rating} — {ratingInfo.label}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setPendingSession(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/6 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-zinc-300">{ratingInfo.advisory}</p>

            <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.03] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{movie.title}</span>
                <span className="font-mono font-bold text-[#E50914]">{pendingSession.time}</span>
              </div>
              <p className="mt-1 text-zinc-400">
                {pendingSession.cinemaName} • {pendingSession.hallName} ({pendingSession.format})
              </p>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => setPendingSession(null)}
                className="flex-1 rounded-xl border border-white/12 bg-white/5 py-2.5 text-xs font-bold text-zinc-300 transition hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAdvisory}
                className="flex-1 rounded-xl bg-[#E50914] py-2.5 text-xs font-bold text-white shadow-[0_8px_24px_rgba(229,9,20,0.45)] transition hover:bg-[#ff1e29] cursor-pointer"
              >
                Confirm & Choose Seats
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
