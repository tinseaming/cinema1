import { Link } from 'react-router-dom'
import { Clock, Play, Star, Ticket } from 'lucide-react'
import { RATING_META } from '../data/cinemaData'
import { useCinema } from '../context/CinemaContext'

export default function MovieCard({ movie }) {
  const { setTrailerMovie } = useCinema()
  const ratingInfo = RATING_META[movie.rating] || RATING_META.PG

  return (
    <div className="group relative flex flex-col">
      {/* Poster Frame */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111116] shadow-[0_14px_34px_rgba(0,0,0,0.55)] transition-all duration-500 group-hover:-translate-y-1.5 group-hover:border-white/25 group-hover:shadow-[0_24px_50px_rgba(0,0,0,0.85)]">
        <Link to={`/movie/${movie.id}`} className="block h-full w-full">
          <img
            src={movie.poster}
            alt={movie.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-107"
          />
          {/* Cinematic Gradient Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/20 to-black/30 opacity-90 transition-opacity duration-300 group-hover:opacity-95" />
        </Link>

        {/* Top Left Rating + Score */}
        <div className="pointer-events-none absolute left-2 top-2 flex items-center gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          <span
            className={`rounded-md border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider backdrop-blur-md sm:px-2 sm:text-[10px] ${ratingInfo.color}`}
          >
            {movie.rating}
          </span>
          <span className="flex items-center gap-0.5 rounded-md border border-white/15 bg-black/60 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-amber-300 backdrop-blur-md sm:gap-1 sm:px-2 sm:text-[10px]">
            <Star className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
            {movie.score}
          </span>
        </div>

        {/* Advance Ticket Corner Ribbon */}
        {movie.advanceTicket && (
          <div className="pointer-events-none absolute -right-9 top-5 rotate-45 bg-gradient-to-r from-[#B8060F] via-[#E50914] to-[#FF2A36] px-10 py-1 text-center text-[9px] font-extrabold uppercase tracking-[0.16em] text-white shadow-lg">
            Advance Ticket
          </div>
        )}

        {/* Format Strip */}
        <div className="pointer-events-none absolute bottom-2 left-2 right-2 flex flex-wrap gap-1 transition-all duration-300 sm:bottom-3 sm:left-3 sm:right-3 sm:group-hover:opacity-0">
          {movie.formats.slice(0, 3).map((fmt) => (
            <span
              key={fmt}
              className="rounded-md border border-white/12 bg-black/65 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-zinc-200 backdrop-blur-md sm:px-2 sm:text-[9px]"
            >
              {fmt}
            </span>
          ))}
        </div>

        {/* Hover Action Overlay (Desktop) */}
        <div className="absolute inset-x-3 bottom-3 hidden items-center gap-2 opacity-0 translate-y-2 transition-all duration-300 sm:flex group-hover:translate-y-0 group-hover:opacity-100">
          <Link
            to={`/movie/${movie.id}`}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#E50914] py-2.5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(229,9,20,0.45)] transition hover:bg-[#ff1e29]"
          >
            <Ticket className="h-3.5 w-3.5" />
            {movie.status === 'coming_soon' && !movie.advanceTicket ? 'Details' : 'Get Tickets'}
          </Link>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              setTrailerMovie(movie)
            }}
            title="Watch Trailer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-black/75 text-white backdrop-blur-md transition hover:border-[#E50914] hover:bg-[#E50914] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
          </button>
        </div>
      </div>

      {/* Card Footer Meta */}
      <div className="mt-2.5 px-0.5 sm:mt-3">
        <div className="flex items-center justify-between gap-1 text-[10px] text-zinc-400 sm:text-[11px]">
          <span className="truncate font-mono-num">{movie.releaseDate}</span>
          <span className="flex shrink-0 items-center gap-0.5 text-zinc-400 sm:gap-1">
            <Clock className="h-2.5 w-2.5 text-zinc-500 sm:h-3 sm:w-3" />
            {movie.duration}
          </span>
        </div>
        <Link
          to={`/movie/${movie.id}`}
          className="mt-1 block truncate font-display text-sm font-bold text-white transition group-hover:text-[#ff3b45] sm:text-base"
        >
          {movie.title}
        </Link>
        <p className="mt-0.5 truncate text-[11px] text-zinc-500 sm:text-xs">{movie.genres.join(' • ')}</p>
      </div>
    </div>
  )
}
