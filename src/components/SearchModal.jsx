import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Film, MapPin, Search, Star, X } from 'lucide-react'
import { useCinema } from '../context/CinemaContext'

export default function SearchModal() {
  const { searchOpen, setSearchOpen, movies, cinemas } = useCinema()
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60)
    } else {
      setQuery('')
    }
  }, [searchOpen])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setSearchOpen])

  if (!searchOpen) return null

  const q = query.trim().toLowerCase()
  const matchedMovies = movies.filter(
    (m) =>
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.genres.some((g) => g.toLowerCase().includes(q)) ||
      m.formats.some((f) => f.toLowerCase().includes(q)) ||
      m.cast.some((c) => c.toLowerCase().includes(q))
  ).slice(0, 6)

  const matchedCinemas = cinemas.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.experiences.some((e) => e.toLowerCase().includes(q))
  ).slice(0, 4)

  const go = (path) => {
    setSearchOpen(false)
    navigate(path)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-16 backdrop-blur-md sm:pt-24"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/12 bg-[#111116] shadow-[0_30px_90px_rgba(0,0,0,0.85)] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-white/8 px-5 py-4">
          <Search className="h-5 w-5 text-[#E50914]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, IMAX, 4DX, genres, or cinema branches..."
            className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none sm:text-base"
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-zinc-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[65vh] overflow-y-auto p-5">
          {/* Movies */}
          <div>
            <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">
              <Film className="h-3.5 w-3.5 text-[#E50914]" />
              Movies ({matchedMovies.length})
            </p>
            {matchedMovies.length === 0 ? (
              <p className="rounded-2xl border border-white/6 bg-white/[0.02] p-4 text-xs text-zinc-500">
                No matching movies found. Try “IMAX”, “Sci-Fi”, or “Eclipse”.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {matchedMovies.map((movie) => (
                  <button
                    key={movie.id}
                    onClick={() => go(`/movie/${movie.id}`)}
                    className="group flex items-center gap-3 rounded-2xl border border-white/6 bg-white/[0.03] p-2.5 text-left transition hover:border-[#E50914]/40 hover:bg-white/[0.06] cursor-pointer"
                  >
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="h-16 w-11 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-white group-hover:text-[#ff3b45]">
                        {movie.title}
                      </p>
                      <p className="truncate text-[11px] text-zinc-400">
                        {movie.genres.slice(0, 2).join(' • ')}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[10px] text-zinc-400">
                        <span className="flex items-center gap-0.5 text-amber-300">
                          <Star className="h-2.5 w-2.5 fill-amber-300" /> {movie.score}
                        </span>
                        <span>•</span>
                        <span>{movie.duration}</span>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:text-white" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cinemas */}
          <div className="mt-6">
            <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">
              <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
              Cinema Branches ({matchedCinemas.length})
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {matchedCinemas.map((cinema) => (
                <button
                  key={cinema.code}
                  onClick={() => go(`/cinemas/${cinema.code}`)}
                  className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/[0.03] px-3.5 py-2.5 text-left transition hover:border-white/20 hover:bg-white/[0.06] cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{cinema.name}</p>
                    <p className="text-[11px] text-zinc-400">
                      {cinema.city} • {cinema.hallsCount} Halls
                    </p>
                  </div>
                  <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-[#F0D57A]">
                    {cinema.tier}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
