import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Clock, MapPin, Popcorn, QrCode, Ticket, Trash2 } from 'lucide-react'
import { useCinema } from '../context/CinemaContext'
import TicketPassModal from '../components/TicketPassModal'

export default function TicketsPage() {
  const { tickets, cancelTicket } = useCinema()
  const [tab, setTab] = useState('upcoming')
  const [activeTicket, setActiveTicket] = useState(null)

  const filtered = tickets.filter((t) =>
    tab === 'upcoming' ? t.status === 'upcoming' : t.status !== 'upcoming'
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E50914]">
            Digital Wallet
          </p>
          <h1 className="mt-1 font-display text-3xl font-black text-white sm:text-4xl">
            My E-Tickets & Passes
          </h1>
        </div>

        <div className="flex w-fit rounded-full border border-white/10 bg-[#101015] p-1">
          <button
            onClick={() => setTab('upcoming')}
            className={`rounded-full px-5 py-2 text-xs font-bold transition cursor-pointer ${
              tab === 'upcoming' ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Upcoming ({tickets.filter((t) => t.status === 'upcoming').length})
          </button>
          <button
            onClick={() => setTab('history')}
            className={`rounded-full px-5 py-2 text-xs font-bold transition cursor-pointer ${
              tab === 'history' ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            History ({tickets.filter((t) => t.status !== 'upcoming').length})
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-white/8 bg-[#101015] p-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
            <Ticket className="h-8 w-8 text-zinc-600" />
          </div>
          <h2 className="mt-5 font-display text-xl font-bold text-white">
            {tab === 'upcoming' ? 'No Upcoming Tickets Yet' : 'No Past Bookings'}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">
            Book a movie screening or pre-order an F&B combo and your scannable digital QR pass will
            appear right here.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E50914] px-6 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-[#ff1e29]"
          >
            Browse Now Showing
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {filtered.map((t) => {
            const isFnb = t.type === 'fnb'
            return (
              <div
                key={t.bookingCode}
                className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-[#101015] p-5 transition hover:border-white/20 sm:flex-row sm:items-center"
              >
                <img
                  src={t.poster || '/images/fnb-combo.jpg'}
                  alt={t.title}
                  className="h-32 w-24 shrink-0 rounded-2xl object-cover"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                        t.status === 'cancelled'
                          ? 'bg-zinc-700/40 text-zinc-400'
                          : t.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : isFnb
                          ? 'bg-[#D4AF37]/20 text-[#F0D57A]'
                          : 'bg-[#E50914]/20 text-[#ff5a62]'
                      }`}
                    >
                      {isFnb ? <Popcorn className="h-3 w-3" /> : <Ticket className="h-3 w-3" />}
                      {t.status === 'cancelled'
                        ? 'Cancelled'
                        : t.status === 'completed'
                        ? 'Checked In'
                        : isFnb
                        ? 'F&B Express'
                        : t.format}
                    </span>
                    <span className="font-mono text-xs text-zinc-400">#{t.bookingCode}</span>
                  </div>

                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-white">
                    {t.title}
                  </h3>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#E50914]" /> {t.cinemaName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {t.dateLabel}
                    </span>
                    {t.time && (
                      <span className="flex items-center gap-1 font-mono font-bold text-zinc-200">
                        <Clock className="h-3.5 w-3.5 text-[#E50914]" /> {t.time}
                      </span>
                    )}
                  </div>

                  {t.seats?.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-zinc-500">Seats:</span>
                      {t.seats.map((s) => (
                        <span
                          key={s}
                          className="rounded-md border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-row items-center justify-between gap-2 border-t border-white/8 pt-4 sm:flex-col sm:items-end sm:border-none sm:pt-0">
                  <p className="font-mono text-lg font-extrabold text-white">
                    ${t.total.toFixed(2)}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveTicket(t)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#E50914] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#ff1e29] cursor-pointer"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      Show QR Pass
                    </button>
                    {t.status === 'upcoming' && (
                      <button
                        onClick={() => cancelTicket(t.bookingCode)}
                        title="Cancel Booking"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <TicketPassModal ticket={activeTicket} onClose={() => setActiveTicket(null)} />
    </div>
  )
}
