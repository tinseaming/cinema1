import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Car, ChevronLeft, Clock, Film, MapPin, Phone, Sparkles, Star } from 'lucide-react'
import { getShowtimesForMovie, getUpcomingDates } from '../data/cinemaData'
import { useCinema } from '../context/CinemaContext'

export default function CinemaDetailPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const { cinemas, movies } = useCinema()
  const cinema = cinemas.find((c) => c.code === code) || cinemas[0]

  const [tab, setTab] = useState('showtimes')
  const [dateIdx, setDateIdx] = useState(0)
  const dates = useMemo(() => getUpcomingDates(7), [])

  const playingMovies = useMemo(() => {
    if (!cinema) return []
    return movies
      .filter((m) => m.status === 'now_showing')
      .map((movie) => {
        const groups = getShowtimesForMovie(movie.id, dateIdx, cinema.code, movies, cinemas)
        return { movie, formatGroups: groups[0]?.formatGroups || [] }
      })
      .filter((item) => item.formatGroups.length > 0)
  }, [cinema, dateIdx, movies, cinemas])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/cinemas"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-white"
      >
        <ChevronLeft className="h-4 w-4" /> Back to All Cinemas
      </Link>

      {/* Branch Hero Card */}
      <div className="relative mt-4 overflow-hidden rounded-3xl border border-white/10 bg-[#101015]">
        <div className="relative flex min-h-[240px] flex-col justify-end p-5 pt-16 sm:min-h-[280px] sm:p-7">
          <img
            src={cinema.image}
            alt={cinema.name}
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-[#101015]/65 to-black/25" />
          <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#F0D57A]">
                <Sparkles className="h-3 w-3" /> {cinema.tier} • {cinema.hallsCount} Halls
              </span>
              <h1 className="mt-2 font-display text-2xl font-black text-white sm:text-4xl">
                {cinema.name}
              </h1>
              <p className="mt-1.5 flex items-start gap-1.5 text-xs text-zinc-300 sm:text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" />
                <span>{cinema.address}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cinema.experiences.map((exp) => (
                <span
                  key={exp}
                  className="rounded-lg border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md sm:text-[11px]"
                >
                  {exp}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sub Tabs */}
        <div className="flex items-center gap-6 border-t border-white/8 px-6">
          <button
            onClick={() => setTab('showtimes')}
            className={`border-b-2 py-4 text-sm font-bold transition cursor-pointer ${
              tab === 'showtimes'
                ? 'border-[#E50914] text-white'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Now Showing ({playingMovies.length})
          </button>
          <button
            onClick={() => setTab('details')}
            className={`border-b-2 py-4 text-sm font-bold transition cursor-pointer ${
              tab === 'details'
                ? 'border-[#E50914] text-white'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Facilities & Details
          </button>
        </div>
      </div>

      {tab === 'showtimes' ? (
        <div className="mt-8">
          {/* Date Strip */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
            {dates.map((d) => (
              <button
                key={d.iso}
                onClick={() => setDateIdx(d.index)}
                className={`flex min-w-[78px] shrink-0 flex-col items-center rounded-2xl border px-3.5 py-2.5 transition cursor-pointer ${
                  d.index === dateIdx
                    ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                    : 'border-white/8 bg-[#101015] text-zinc-400 hover:border-white/20'
                }`}
              >
                <span className="text-[10px] font-semibold uppercase">{d.shortDay}</span>
                <span className="mt-0.5 font-display text-lg font-extrabold">{d.dateNum}</span>
                <span className="text-[10px] text-zinc-400">{d.month}</span>
              </button>
            ))}
          </div>

          {/* Movie Showtime Rows */}
          <div className="mt-6 space-y-5">
            {playingMovies.map(({ movie, formatGroups }) => (
              <div
                key={movie.id}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#101015] p-4 sm:flex-row sm:gap-5 sm:rounded-3xl sm:p-5"
              >
                <Link to={`/movie/${movie.id}`} className="flex items-center gap-3.5 shrink-0 sm:block">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="h-28 w-20 rounded-xl object-cover shadow-lg transition hover:opacity-90 sm:h-44 sm:w-32 sm:rounded-2xl"
                  />
                  <div className="min-w-0 flex-1 sm:hidden">
                    <h3 className="font-display text-lg font-extrabold text-white">
                      {movie.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-200">
                        {movie.rating}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-amber-300">
                        <Star className="h-3 w-3 fill-amber-300" /> {movie.score}
                      </span>
                      <span className="text-xs text-zinc-400">• {movie.duration}</span>
                    </div>
                  </div>
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="hidden flex-wrap items-center gap-2 sm:flex">
                    <Link
                      to={`/movie/${movie.id}`}
                      className="font-display text-xl font-extrabold text-white hover:text-[#ff3b45]"
                    >
                      {movie.title}
                    </Link>
                    <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-200">
                      {movie.rating}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-300">
                      <Star className="h-3 w-3 fill-amber-300" /> {movie.score}
                    </span>
                    <span className="text-xs text-zinc-400">• {movie.duration}</span>
                  </div>

                  <div className="mt-4 space-y-4">
                    {formatGroups.map((fg) => (
                      <div key={fg.format}>
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold tracking-wider ${fg.meta.badgeStyle}`}
                          >
                            {fg.meta.tierLabel}
                          </span>
                          <span className="text-[11px] text-zinc-400">
                            Audio: <strong className="text-zinc-200">{fg.audio}</strong> • Sub:{' '}
                            <strong className="text-zinc-200">{fg.subtitles.join('/')}</strong>
                          </span>
                          <span className="font-mono text-[11px] text-zinc-400">
                            From ${fg.meta.price.toFixed(2)}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                          {fg.sessions.map((s) => (
                            <button
                              key={s.sessionId}
                              onClick={() => navigate(`/book/${encodeURIComponent(s.sessionId)}`)}
                              className="group flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 font-mono text-xs font-bold text-white transition hover:border-[#E50914] hover:bg-[#E50914] sm:justify-start sm:px-4 cursor-pointer"
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  s.availability === 'filling'
                                    ? 'bg-amber-400'
                                    : 'bg-emerald-400'
                                }`}
                              />
                              {s.time}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-[#101015] p-6 space-y-4">
            <h3 className="font-display text-xl font-bold text-white">Branch Information</h3>
            <div className="space-y-3 text-sm text-zinc-300">
              <p className="flex items-start gap-3">
                <Film className="mt-0.5 h-4 w-4 text-[#E50914]" />
                <span>
                  <strong className="text-white">Auditoriums:</strong> {cinema.hallsCount} Digital
                  Laser Halls
                </span>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 text-[#E50914]" />
                <span>
                  <strong className="text-white">Opening Hours:</strong> {cinema.openingHours}
                </span>
              </p>
              <p className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-[#E50914]" />
                <span>
                  <strong className="text-white">Box Office Hotline:</strong> {cinema.phone}
                </span>
              </p>
              <p className="flex items-start gap-3">
                <Car className="mt-0.5 h-4 w-4 text-[#E50914]" />
                <span>
                  <strong className="text-white">Parking:</strong> {cinema.parking}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#101015] p-6">
            <div>
              <h3 className="font-display text-xl font-bold text-white">Location & Directions</h3>
              <p className="mt-2 text-sm text-zinc-400">{cinema.address}</p>
              <p className="mt-3 font-mono text-xs text-zinc-500">
                GPS: {cinema.coords.lat}, {cinema.coords.lng}
              </p>
            </div>
            <div className="mt-6 rounded-2xl border border-white/8 bg-[#0A0A0E] p-5 text-center">
              <MapPin className="mx-auto h-8 w-8 text-[#E50914]" />
              <p className="mt-2 text-xs font-semibold text-white">{cinema.name}</p>
              <p className="text-[11px] text-zinc-500">{cinema.city}, Cambodia</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
