import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pause, Play, RotateCcw, Ticket, Volume2, VolumeX, X } from 'lucide-react'
import { useCinema } from '../context/CinemaContext'

export default function TrailerModal() {
  const { trailerMovie, setTrailerMovie } = useCinema()
  const navigate = useNavigate()
  const [playing, setPlaying] = useState(true)
  const [muted, setMuted] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!trailerMovie) return
    setPlaying(true)
    setProgress(0)
  }, [trailerMovie])

  useEffect(() => {
    if (!trailerMovie || !playing) return
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setPlaying(false)
          return 100
        }
        return p + 0.5
      })
    }, 90)
    return () => clearInterval(timer)
  }, [trailerMovie, playing])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setTrailerMovie(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setTrailerMovie])

  if (!trailerMovie) return null

  const chapters = trailerMovie.trailerChapters || []
  const chapterIndex =
    progress < 35 ? 0 : progress < 72 ? Math.min(1, chapters.length - 1) : Math.max(0, chapters.length - 1)
  const activeCaption = chapters[chapterIndex]?.caption || trailerMovie.tagline

  const elapsedSec = Math.round((progress / 100) * 108)
  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
      onClick={() => setTrailerMovie(null)}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/12 bg-[#0B0B0F] shadow-[0_30px_100px_rgba(0,0,0,0.95)] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-[#E50914] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-white">
              Official Trailer
            </span>
            <h3 className="font-display text-sm font-bold text-white sm:text-base">
              {trailerMovie.title}
            </h3>
          </div>
          <button
            onClick={() => setTrailerMovie(null)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-zinc-300 transition hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Simulated Theatrical Cinema Viewport */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <img
            src={trailerMovie.backdrop || trailerMovie.poster}
            alt={trailerMovie.title}
            className={`h-full w-full object-cover transition-transform duration-[4000ms] ease-linear ${
              playing ? 'scale-110' : 'scale-100'
            }`}
          />
          {/* Letterbox Cinema Bars */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[8%] bg-black" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[8%] bg-black" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/40" />

          {/* Dynamic Theatrical Title Card / Storyboard Caption */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 pb-12 text-center sm:px-8 sm:pb-0">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#F0D57A] sm:text-[11px] sm:tracking-[0.35em]">
              LEGEND CINEMA THEATRICAL PREVIEW
            </p>
            <h2 className="mt-2 font-display text-lg font-black uppercase tracking-[0.1em] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)] sm:mt-3 sm:text-4xl sm:tracking-[0.14em]">
              {activeCaption}
            </h2>
            <p className="mt-2 hidden max-w-xl text-xs text-zinc-300 sm:mt-3 sm:block sm:text-sm">
              {trailerMovie.tagline}
            </p>

            {/* Center Replay / Pause indicator */}
            {!playing && (
              <button
                onClick={() => {
                  if (progress >= 100) setProgress(0)
                  setPlaying(true)
                }}
                className="mt-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#E50914] text-white shadow-[0_0_40px_rgba(229,9,20,0.65)] transition hover:scale-105 cursor-pointer"
              >
                {progress >= 100 ? (
                  <RotateCcw className="h-7 w-7" />
                ) : (
                  <Play className="ml-1 h-7 w-7 fill-current" />
                )}
              </button>
            )}
          </div>

          {/* Player Controls Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black via-black/80 to-transparent px-3 pb-3 pt-8 sm:px-5 sm:pb-4 sm:pt-10">
            {/* Scrubber */}
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
                setProgress(pct)
              }}
              className="group relative mb-2.5 h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/20 sm:mb-3"
            >
              <div
                className="h-full rounded-full bg-[#E50914] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 sm:gap-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={() => {
                    if (progress >= 100) setProgress(0)
                    setPlaying((p) => !p)
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#E50914] cursor-pointer"
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
                </button>
                <button
                  onClick={() => setMuted((m) => !m)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-200 transition hover:bg-white/20 cursor-pointer"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <span className="font-mono text-[11px] text-zinc-300 sm:text-xs">
                  {formatTime(elapsedSec)} / 1:48
                </span>
              </div>

              <button
                onClick={() => {
                  const id = trailerMovie.id
                  setTrailerMovie(null)
                  navigate(`/movie/${id}`)
                }}
                className="flex items-center gap-1.5 rounded-full bg-[#E50914] px-3 py-1.5 text-[11px] font-bold text-white shadow-[0_6px_20px_rgba(229,9,20,0.45)] transition hover:bg-[#ff1e29] sm:gap-2 sm:px-4 sm:py-2 sm:text-xs cursor-pointer"
              >
                <Ticket className="h-3.5 w-3.5" />
                <span className="sm:hidden">Book</span>
                <span className="hidden sm:inline">Book This Movie</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
