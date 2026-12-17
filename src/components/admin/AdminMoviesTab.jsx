import { useState } from 'react'
import {
  Calendar,
  Clock,
  Edit3,
  ExternalLink,
  Film,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ALL_FORMATS, RATING_META } from '../../data/cinemaData'
import { useCinema } from '../../context/CinemaContext'

const POSTER_PRESETS = [
  { label: 'Eclipse', url: '/images/poster-eclipse.jpg' },
  { label: 'Dynasty', url: '/images/poster-dynasty.jpg' },
  { label: 'Apex', url: '/images/poster-apex.jpg' },
  { label: 'Valkyrie', url: '/images/poster-valkyrie.jpg' },
  { label: 'Naga', url: '/images/poster-naga.jpg' },
  { label: 'Aether', url: '/images/poster-aether.jpg' },
  { label: 'Velvet', url: '/images/poster-velvet.jpg' },
  { label: 'Paws', url: '/images/poster-paws.jpg' },
]

const EMPTY_MOVIE = {
  title: '',
  tagline: '',
  poster: '/images/poster-eclipse.jpg',
  backdrop: '/images/hero-eclipse.jpg',
  accentColor: '#E50914',
  status: 'now_showing',
  advanceTicket: false,
  releaseDate: '20 Dec 2026',
  releaseMonth: 'December',
  duration: '2h 10m',
  durationMins: 130,
  rating: 'PG',
  score: 8.5,
  votes: 'New',
  genres: 'Action, Sci-Fi',
  formats: ['IMAX', 'Dolby Atmos', '2D'],
  director: '',
  cast: '',
  audio: 'EN',
  subtitles: 'KH, CH',
  synopsis: '',
}

export default function AdminMoviesTab({ onNotify }) {
  const { movies, addMovie, updateMovie, deleteMovie } = useCinema()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_MOVIE)

  const filtered = movies.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      m.title.toLowerCase().includes(q) ||
      (m.director || '').toLowerCase().includes(q) ||
      (m.genres || []).some((g) => g.toLowerCase().includes(q))
    )
  })

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_MOVIE)
    setModalOpen(true)
  }

  const openEdit = (movie) => {
    setEditingId(movie.id)
    setForm({
      title: movie.title || '',
      tagline: movie.tagline || '',
      poster: movie.poster || '/images/poster-eclipse.jpg',
      backdrop: movie.backdrop || movie.poster || '/images/hero-eclipse.jpg',
      accentColor: movie.accentColor || '#E50914',
      status: movie.status || 'now_showing',
      advanceTicket: Boolean(movie.advanceTicket),
      releaseDate: movie.releaseDate || '20 Dec 2026',
      releaseMonth: movie.releaseMonth || 'December',
      duration: movie.duration || '2h 00m',
      durationMins: movie.durationMins || 120,
      rating: movie.rating || 'PG',
      score: movie.score ?? 8.5,
      votes: movie.votes || 'New',
      genres: (movie.genres || []).join(', '),
      formats: movie.formats?.length ? movie.formats : ['2D'],
      director: movie.director || '',
      cast: (movie.cast || []).join(', '),
      audio: movie.languages?.audio || 'EN',
      subtitles: (movie.languages?.subtitles || ['KH']).join(', '),
      synopsis: movie.synopsis || '',
    })
    setModalOpen(true)
  }

  const toggleFormat = (fmt) => {
    setForm((prev) => {
      const exists = prev.formats.includes(fmt)
      if (exists && prev.formats.length === 1) return prev
      return {
        ...prev,
        formats: exists ? prev.formats.filter((f) => f !== fmt) : [...prev.formats, fmt],
      }
    })
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return

    const slug = form.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    const payload = {
      id: editingId || `${slug}-${Date.now().toString(36).slice(-4)}`,
      title: form.title.trim(),
      tagline: form.tagline.trim() || 'Experience it exclusively at Legend Cinema.',
      poster: form.poster.trim() || '/images/poster-eclipse.jpg',
      backdrop: form.backdrop.trim() || form.poster.trim() || '/images/hero-eclipse.jpg',
      accentColor: form.accentColor || '#E50914',
      status: form.status,
      advanceTicket: form.advanceTicket,
      releaseDate: form.releaseDate.trim() || '20 Dec 2026',
      releaseMonth: form.releaseMonth,
      duration: form.duration.trim() || '2h 00m',
      durationMins: Number(form.durationMins) || 120,
      rating: form.rating,
      score: Number(form.score) || 8.5,
      votes: form.votes || (form.status === 'coming_soon' ? 'Anticipated' : 'New'),
      genres: form.genres
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean),
      formats: form.formats.length ? form.formats : ['2D'],
      director: form.director.trim() || 'Legend Studios',
      cast: form.cast
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      languages: {
        audio: form.audio.trim().toUpperCase() || 'EN',
        subtitles: form.subtitles
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean),
      },
      synopsis:
        form.synopsis.trim() ||
        'A gripping theatrical release presented in crystal-clear laser projection and immersive surround sound.',
      trailerChapters: [
        { time: '0:00', caption: form.title.trim().toUpperCase() },
        { time: '0:40', caption: 'EXPERIENCE IT ON THE BIG SCREEN' },
        { time: '1:15', caption: 'ONLY AT LEGEND CINEMA' },
      ],
    }

    if (editingId) {
      updateMovie(editingId, payload)
      onNotify?.(`Updated "${payload.title}"`)
    } else {
      addMovie(payload)
      onNotify?.(`Added "${payload.title}" to catalog`)
    }
    setModalOpen(false)
  }

  const handleToggleStatus = (movie) => {
    const nextStatus = movie.status === 'now_showing' ? 'coming_soon' : 'now_showing'
    updateMovie(movie.id, { status: nextStatus })
    onNotify?.(
      `"${movie.title}" moved to ${nextStatus === 'now_showing' ? 'Now Showing' : 'Coming Soon'}`
    )
  }

  const handleDelete = (movie) => {
    if (!window.confirm(`Delete "${movie.title}" from the catalog?`)) return
    deleteMovie(movie.id)
    onNotify?.(`Deleted "${movie.title}"`)
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#101015] p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search movies, directors, genres..."
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] py-2 pl-10 pr-4 text-xs text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `All (${movies.length})` },
              {
                id: 'now_showing',
                label: `Now Showing (${movies.filter((m) => m.status === 'now_showing').length})`,
              },
              {
                id: 'coming_soon',
                label: `Coming Soon (${movies.filter((m) => m.status === 'coming_soon').length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-[#E50914] text-white'
                    : 'bg-white/[0.04] text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_20px_rgba(229,9,20,0.35)] transition hover:bg-[#ff1e29] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Movie
        </button>
      </div>

      {/* Movie Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-white/8 bg-[#101015] p-12 text-center">
          <Film className="mx-auto h-10 w-10 text-zinc-600" />
          <p className="mt-3 font-display text-lg font-bold text-white">No Movies Found</p>
          <p className="mt-1 text-xs text-zinc-400">
            Adjust your filter or add a new movie to the lineup.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((movie) => {
            const rMeta = RATING_META[movie.rating] || RATING_META.PG
            return (
              <div
                key={movie.id}
                className="flex gap-3.5 rounded-2xl border border-white/10 bg-[#101015] p-3.5 transition hover:border-white/20 sm:gap-4 sm:p-4"
              >
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="h-32 w-20 shrink-0 rounded-xl border border-white/10 object-cover sm:h-40 sm:w-28"
                />

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={() => handleToggleStatus(movie)}
                        title="Click to toggle status"
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
                          movie.status === 'now_showing'
                            ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                        }`}
                      >
                        {movie.status === 'now_showing' ? 'Now Showing' : 'Coming Soon'}
                      </button>
                      <span
                        className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold ${rMeta.color}`}
                      >
                        {movie.rating}
                      </span>
                      {movie.advanceTicket && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-bold text-[#F0D57A]">
                          <Sparkles className="h-2.5 w-2.5" /> Advance
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 truncate font-display text-lg font-extrabold text-white">
                      {movie.title}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">
                      {(movie.genres || []).join(' • ')}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-zinc-400">
                      <span className="flex items-center gap-1 text-amber-300 font-semibold">
                        <Star className="h-3 w-3 fill-amber-300" /> {movie.score}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {movie.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {movie.releaseDate}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {(movie.formats || []).map((f) => (
                        <span
                          key={f}
                          className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/8 pt-3">
                    <button
                      onClick={() => openEdit(movie)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-bold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.08] cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    <Link
                      to={`/movie/${movie.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-bold text-zinc-300 transition hover:border-white/25 hover:text-white"
                    >
                      <ExternalLink className="h-3 w-3" /> Preview
                    </Link>
                    <button
                      onClick={() => handleDelete(movie)}
                      className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-bold text-red-300 transition hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add / Edit Movie Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/12 bg-[#111116] p-6 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/8 pb-4">
              <div>
                <h2 className="font-display text-xl font-extrabold text-white">
                  {editingId ? 'Edit Movie' : 'Add New Movie'}
                </h2>
                <p className="text-xs text-zinc-400">
                  Changes sync instantly with Home, Search, and Showtimes.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Movie Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Interstellar Dawn"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2.5 text-sm text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Tagline
                  </label>
                  <input
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    placeholder="Short theatrical tagline..."
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Catalog Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  >
                    <option value="now_showing">Now Showing</option>
                    <option value="coming_soon">Coming Soon</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Age Rating
                  </label>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  >
                    {Object.keys(RATING_META).map((code) => (
                      <option key={code} value={code}>
                        {code} — {RATING_META[code].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Release Date
                  </label>
                  <input
                    value={form.releaseDate}
                    onChange={(e) => setForm({ ...form, releaseDate: e.target.value })}
                    placeholder="20 Dec 2026"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Release Month (Coming Soon Filter)
                  </label>
                  <select
                    value={form.releaseMonth}
                    onChange={(e) => setForm({ ...form, releaseMonth: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  >
                    {['December', 'January', 'February', 'March', 'April', 'May'].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Duration
                  </label>
                  <input
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    placeholder="2h 15m"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Rating Score (1–10)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={form.score}
                    onChange={(e) => setForm({ ...form, score: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Director
                  </label>
                  <input
                    value={form.director}
                    onChange={(e) => setForm({ ...form, director: e.target.value })}
                    placeholder="Director name"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Genres (comma-separated)
                  </label>
                  <input
                    value={form.genres}
                    onChange={(e) => setForm({ ...form, genres: e.target.value })}
                    placeholder="Sci-Fi, Action, Drama"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Cast (comma-separated)
                  </label>
                  <input
                    value={form.cast}
                    onChange={(e) => setForm({ ...form, cast: e.target.value })}
                    placeholder="Actor One, Actor Two, Actor Three"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold text-zinc-300">
                    Supported Screening Formats
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_FORMATS.map((fmt) => {
                      const active = form.formats.includes(fmt)
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => toggleFormat(fmt)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                            active
                              ? 'border-[#E50914] bg-[#E50914]/20 text-white'
                              : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {fmt}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Poster Image URL (or pick preset)
                  </label>
                  <input
                    value={form.poster}
                    onChange={(e) => setForm({ ...form, poster: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {POSTER_PRESETS.map((p) => (
                      <button
                        key={p.url}
                        type="button"
                        onClick={() => setForm({ ...form, poster: p.url, backdrop: p.url })}
                        className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition cursor-pointer ${
                          form.poster === p.url
                            ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F0D57A]'
                            : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.advanceTicket}
                      onChange={(e) => setForm({ ...form, advanceTicket: e.target.checked })}
                      className="h-4 w-4 rounded accent-[#E50914]"
                    />
                    Enable Advance Ticket Sales badge (for Coming Soon titles)
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Synopsis
                  </label>
                  <textarea
                    rows={3}
                    value={form.synopsis}
                    onChange={(e) => setForm({ ...form, synopsis: e.target.value })}
                    placeholder="Movie story overview..."
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-white/8 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#E50914] px-5 py-2 text-xs font-bold text-white shadow-lg hover:bg-[#ff1e29] cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Create Movie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
