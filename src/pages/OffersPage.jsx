import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Check, Copy, Crown, Sparkles, Tag, Ticket } from 'lucide-react'
import { useCinema } from '../context/CinemaContext'

const CATEGORIES = ['All', 'Membership', 'Partners', 'Tickets', 'F&B']

export default function OffersPage() {
  const { setAuthModalOpen, user, promotions } = useCinema()
  const [cat, setCat] = useState('All')
  const [copied, setCopied] = useState(null)

  const filtered = promotions.filter((p) => cat === 'All' || p.category === cat)

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code)
    setCopied(code)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Hero Membership Banner */}
      <div className="glass-gold relative overflow-hidden rounded-3xl p-8 sm:p-12">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F0D57A]">
            <Crown className="h-3.5 w-3.5" />
            Exclusive Member Privileges
          </span>
          <h1 className="mt-4 font-display text-3xl font-black text-white sm:text-5xl">
            Offers & Promotions
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-200 sm:text-base">
            Copy any promo code below and apply it directly at checkout for instant savings on IMAX,
            4DX, Diamond Class tickets, and popcorn combos.
          </p>
          {!user && (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-black transition hover:bg-[#ebd06d] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Activate Legend Club 10% OFF
            </button>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-10 flex flex-wrap items-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer ${
              cat === c
                ? 'border-[#E50914] bg-[#E50914] text-white'
                : 'border-white/10 bg-[#101015] text-zinc-400 hover:border-white/25 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Promo Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {filtered.map((promo) => (
          <div
            key={promo.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101015] transition hover:border-white/25"
          >
            <div className="relative h-52 overflow-hidden">
              <img src={promo.image} alt={promo.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-[#101015]/30 to-transparent" />
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <span className="rounded-lg bg-[#E50914] px-3 py-1 text-xs font-extrabold text-white">
                  {promo.highlight}
                </span>
                <span className="rounded-lg border border-white/15 bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 backdrop-blur-md">
                  {promo.category}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <h2 className="font-display text-2xl font-extrabold text-white">{promo.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{promo.details}</p>

              <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
                <Calendar className="h-3.5 w-3.5" />
                Valid until {promo.validUntil}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-5">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400">Promo Code:</span>
                  <button
                    onClick={() => copyCode(promo.code)}
                    className="flex items-center gap-2 rounded-xl border border-dashed border-[#D4AF37]/50 bg-[#D4AF37]/10 px-3.5 py-2 font-mono text-xs font-bold text-[#F0D57A] transition hover:bg-[#D4AF37]/20 cursor-pointer"
                  >
                    {copied === promo.code ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        {promo.code}
                      </>
                    )}
                  </button>
                </div>

                <Link
                  to={promo.category === 'F&B' ? '/fnb' : '/'}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-[#E50914]"
                >
                  {promo.category === 'F&B' ? <Tag className="h-3.5 w-3.5" /> : <Ticket className="h-3.5 w-3.5" />}
                  Use Now
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
