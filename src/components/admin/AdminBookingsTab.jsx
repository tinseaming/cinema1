import { useState } from 'react'
import {
  CheckCircle2,
  Download,
  Popcorn,
  QrCode,
  RotateCcw,
  Search,
  Ticket,
  Trash2,
  XCircle,
} from 'lucide-react'
import { useCinema } from '../../context/CinemaContext'
import { sanitizeCsvCell } from '../../utils/security'
import TicketPassModal from '../TicketPassModal'

export default function AdminBookingsTab({ onNotify }) {
  const { allBookings, updateTicketStatus, deleteTicket } = useCinema()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [activeTicket, setActiveTicket] = useState(null)

  const filtered = allBookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false
    if (typeFilter !== 'all' && (b.type || 'movie') !== typeFilter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      (b.bookingCode || '').toLowerCase().includes(q) ||
      (b.title || '').toLowerCase().includes(q) ||
      (b.guestName || '').toLowerCase().includes(q) ||
      (b.cinemaName || '').toLowerCase().includes(q)
    )
  })

  const handleExportCsv = () => {
    const headers = [
      'Booking Code',
      'Type',
      'Status',
      'Title',
      'Guest',
      'Cinema',
      'Date',
      'Time',
      'Seats',
      'Payment',
      'Total USD',
    ]
    const rows = filtered.map((b) => [
      sanitizeCsvCell(b.bookingCode),
      sanitizeCsvCell(b.type || 'movie'),
      sanitizeCsvCell(b.status),
      sanitizeCsvCell(b.title || ''),
      sanitizeCsvCell(b.guestName || 'Guest'),
      sanitizeCsvCell(b.cinemaName || ''),
      sanitizeCsvCell(b.dateLabel || ''),
      sanitizeCsvCell(b.time || '-'),
      sanitizeCsvCell((b.seats || []).join(' ')),
      sanitizeCsvCell(b.paymentMethod || '-'),
      sanitizeCsvCell(Number(b.total || 0).toFixed(2)),
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `legend-bookings-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    onNotify?.(`Exported ${filtered.length} bookings to CSV`)
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#101015] p-4 lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="relative w-full sm:min-w-[220px] sm:flex-1 sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, guest, movie, branch..."
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] py-2 pl-10 pr-4 text-xs text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'completed', label: 'Checked In' },
              { id: 'cancelled', label: 'Cancelled' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setStatusFilter(s.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  statusFilter === s.id
                    ? 'bg-[#E50914] text-white'
                    : 'bg-white/[0.04] text-zinc-400 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-1.5 text-xs font-semibold text-zinc-200 focus:border-[#E50914] focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="movie">Movie Tickets</option>
            <option value="fnb">F&amp;B Orders</option>
          </select>
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2 text-xs font-bold text-white transition hover:border-white/25 hover:bg-white/10 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
          Export CSV
        </button>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#101015] p-8 text-center text-xs text-zinc-500">
            No bookings match the current filter.
          </div>
        ) : (
          filtered.map((b) => {
            const isFnb = b.type === 'fnb'
            return (
              <div
                key={b.bookingCode}
                className="rounded-2xl border border-white/10 bg-[#101015] p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={b.poster || '/images/fnb-combo.jpg'}
                    alt={b.title}
                    className="h-14 w-10 shrink-0 rounded-lg border border-white/10 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-zinc-400">
                        #{b.bookingCode}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          b.status === 'completed'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : b.status === 'cancelled'
                            ? 'bg-zinc-700/40 text-zinc-400'
                            : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {b.status === 'completed' ? 'Checked In' : b.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-display text-sm font-extrabold text-white">
                      {b.title}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {b.guestName || 'Guest'} • {b.cinemaName}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {b.dateLabel}
                      {b.time ? ` • ${b.time}` : ''} • {isFnb ? 'F&B' : b.format}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/8 pt-3">
                  <span className="font-mono text-base font-extrabold text-white">
                    ${Number(b.total || 0).toFixed(2)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setActiveTicket(b)}
                      title="View QR Pass"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 cursor-pointer"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                    </button>
                    {b.status === 'upcoming' && (
                      <button
                        onClick={() => {
                          updateTicketStatus(b.bookingCode, 'completed')
                          onNotify?.(`Checked in #${b.bookingCode}`)
                        }}
                        title="Check In"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {b.status === 'upcoming' ? (
                      <button
                        onClick={() => {
                          updateTicketStatus(b.bookingCode, 'cancelled')
                          onNotify?.(`Cancelled #${b.bookingCode}`)
                        }}
                        title="Cancel"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/15 text-amber-300 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          updateTicketStatus(b.bookingCode, 'upcoming')
                          onNotify?.(`Restored #${b.bookingCode}`)
                        }}
                        title="Restore"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-300 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (window.confirm(`Permanently delete booking #${b.bookingCode}?`)) {
                          deleteTicket(b.bookingCode)
                          onNotify?.(`Deleted booking #${b.bookingCode}`)
                        }
                      }}
                      title="Delete"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-[#101015] md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/8 bg-white/[0.02] text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <th className="px-4 py-3.5">Booking</th>
                <th className="px-4 py-3.5">Guest</th>
                <th className="px-4 py-3.5">Cinema &amp; Schedule</th>
                <th className="px-4 py-3.5">Seats / Items</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-zinc-500">
                    No bookings match the current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => {
                  const isFnb = b.type === 'fnb'
                  return (
                    <tr key={b.bookingCode} className="transition hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.poster || '/images/fnb-combo.jpg'}
                            alt={b.title}
                            className="h-11 w-8 shrink-0 rounded-md object-cover border border-white/10"
                          />
                          <div>
                            <p className="font-bold text-white">{b.title}</p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <span className="font-mono text-[11px] text-zinc-400">
                                #{b.bookingCode}
                              </span>
                              <span className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] font-bold uppercase text-zinc-300">
                                {isFnb ? (
                                  <span className="inline-flex items-center gap-0.5 text-[#F0D57A]">
                                    <Popcorn className="h-2.5 w-2.5" /> F&amp;B
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-0.5">
                                    <Ticket className="h-2.5 w-2.5 text-[#E50914]" /> {b.format}
                                  </span>
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-zinc-200">{b.guestName || 'Guest Patron'}</p>
                        <p className="text-[11px] text-zinc-500">{b.paymentMethod || 'ABA PayWay'}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-zinc-200">{b.cinemaName}</p>
                        <p className="text-[11px] text-zinc-400">
                          {b.dateLabel}
                          {b.time ? ` • ${b.time}` : ''}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        {b.seats?.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {b.seats.map((s) => (
                              <span
                                key={s}
                                className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-200"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] text-zinc-400">
                            {b.fnbItems?.reduce((sum, i) => sum + (i.qty || 1), 0) || 0} F&amp;B item(s)
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 font-mono font-bold text-white">
                        ${Number(b.total || 0).toFixed(2)}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                            b.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : b.status === 'cancelled'
                              ? 'bg-zinc-700/40 text-zinc-400'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {b.status === 'completed'
                            ? 'Checked In'
                            : b.status === 'cancelled'
                            ? 'Cancelled'
                            : 'Upcoming'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setActiveTicket(b)}
                            title="View QR Pass"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                          </button>

                          {b.status === 'upcoming' && (
                            <button
                              onClick={() => {
                                updateTicketStatus(b.bookingCode, 'completed')
                                onNotify?.(`Checked in #${b.bookingCode}`)
                              }}
                              title="Mark Checked In"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {b.status === 'upcoming' ? (
                            <button
                              onClick={() => {
                                updateTicketStatus(b.bookingCode, 'cancelled')
                                onNotify?.(`Cancelled #${b.bookingCode}`)
                              }}
                              title="Cancel Booking"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                updateTicketStatus(b.bookingCode, 'upcoming')
                                onNotify?.(`Restored #${b.bookingCode} to Upcoming`)
                              }}
                              title="Restore to Upcoming"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              if (window.confirm(`Permanently delete booking #${b.bookingCode}?`)) {
                                deleteTicket(b.bookingCode)
                                onNotify?.(`Deleted booking #${b.bookingCode}`)
                              }
                            }}
                            title="Delete Booking"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TicketPassModal ticket={activeTicket} onClose={() => setActiveTicket(null)} />
    </div>
  )
}
