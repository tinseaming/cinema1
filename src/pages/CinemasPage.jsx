import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, Film, MapPin, Phone, Search } from 'lucide-react'
import { useCinema } from '../context/CinemaContext'

export default function CinemasPage() {
  const { cinemas } = useCinema()
  const [query, setQuery] = useState('')
  const [cityFilter, setCityFilter] = useState('All')

  const cities = ['All', ...Array.from(new Set(cinemas.map((c) => c.city)))]

  const filtered = cinemas.filter((c) => {
    if (cityFilter !== 'All' && c.city !== cityFilter) return false
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      c.name.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q) ||
      c.experiences.some((e) => e.toLowerCase().includes(q))
    )
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101015] p-5 sm:p-12">
        <img
          src="/images/cinema-olympia.jpg"
          alt="Legend Cinema Locations"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/85 to-transparent" />
        <div className="relative z-10 max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E50914]">
            Nationwide Destinations
          </p>
          <h1 className="mt-2 font-display text-3xl font-black text-white sm:text-5xl">
            Our Cinema Branches
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            From IMAX with Laser and 4DX Motion at 271 Mega Mall to ultra-luxury private Diamond
            Lounges at Fable by Legend.
          </p>

          {/* Search & City Filter */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search branch, address, or format..."
                className="w-full rounded-xl border border-white/15 bg-black/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-400 backdrop-blur-md focus:border-[#E50914] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => setCityFilter(city)}
                  className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                    cityFilter === city
                      ? 'border-[#E50914] bg-[#E50914] text-white'
                      : 'border-white/12 bg-black/50 text-zinc-300 hover:border-white/30'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Branches Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((cinema) => (
          <Link
            key={cinema.code}
            to={`/cinemas/${cinema.code}`}
            className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101015] transition-all duration-300 hover:-translate-y-1 hover:border-[#E50914]/50 hover:shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
          >
            <div className="relative h-48 overflow-hidden">
              <img
                src={cinema.image}
                alt={cinema.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-106"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-[#101015]/30 to-transparent" />
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                  {cinema.city}
                </span>
                <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F0D57A] backdrop-blur-md">
                  {cinema.tier}
                </span>
              </div>
              <span className="absolute bottom-3 right-4 flex items-center gap-1 rounded-lg bg-black/70 px-2.5 py-1 font-mono text-[11px] font-bold text-white backdrop-blur-md">
                <Film className="h-3 w-3 text-[#E50914]" />
                {cinema.hallsCount} Halls
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h2 className="font-display text-xl font-extrabold text-white transition group-hover:text-[#ff3b45]">
                {cinema.name}
              </h2>
              <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-zinc-400">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E50914]" />
                <span>{cinema.address}</span>
              </p>

              <div className="mt-3 flex items-center gap-4 text-[11px] text-zinc-400">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3 text-zinc-500" />
                  {cinema.openingHours}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {cinema.experiences.map((exp) => (
                  <span
                    key={exp}
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                      exp === 'Diamond Class'
                        ? 'border-[#D4AF37]/35 bg-[#D4AF37]/12 text-[#F0D57A]'
                        : 'border-white/10 bg-white/[0.04] text-zinc-300'
                    }`}
                  >
                    {exp}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-4 text-xs font-bold">
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <Phone className="h-3.5 w-3.5" />
                  {cinema.phone}
                </span>
                <span className="flex items-center gap-1 text-white group-hover:text-[#E50914]">
                  Showtimes <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
