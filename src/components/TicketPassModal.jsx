import { Calendar, Clock, MapPin, Popcorn, Printer, Ticket, X } from 'lucide-react'

// Deterministic visual QR matrix based on booking code
function QRCodeSvg({ code = 'LGD-0000' }) {
  const cells = []
  let seed = 0
  for (let i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 99991

  const size = 15
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTL = x < 4 && y < 4
      const inTR = x >= size - 4 && y < 4
      const inBL = x < 4 && y >= size - 4
      let filled = false
      if (inTL || inTR || inBL) {
        const lx = inTR ? x - (size - 4) : x
        const ly = inBL ? y - (size - 4) : y
        filled = lx === 0 || lx === 3 || ly === 0 || ly === 3 || (lx === 1 && ly === 1) || (lx === 2 && ly === 2)
      } else {
        filled = ((seed + x * 17 + y * 37 + x * y * 7) % 11) < 5
      }
      if (filled) cells.push({ x, y })
    }
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-28 w-28 rounded-xl bg-white p-2">
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x} y={c.y} width={0.92} height={0.92} rx={0.14} fill="#09090B" />
      ))}
    </svg>
  )
}

export default function TicketPassModal({ ticket, onClose }) {
  if (!ticket) return null

  const isFnbOnly = ticket.type === 'fnb'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-lg"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/15 bg-[#121218] shadow-[0_32px_90px_rgba(0,0,0,0.95)] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Banner */}
        <div className="relative h-32 overflow-hidden">
          <img
            src={ticket.poster || '/images/fnb-combo.jpg'}
            alt={ticket.title}
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-[#121218]/65 to-black/30" />
          <button
            onClick={onClose}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-zinc-200 backdrop-blur-md transition hover:bg-black cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E50914] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                {isFnbOnly ? <Popcorn className="h-3 w-3" /> : <Ticket className="h-3 w-3" />}
                {isFnbOnly ? 'F&B Express Pass' : ticket.format || 'Digital E-Ticket'}
              </span>
              <h3 className="mt-1.5 font-display text-xl font-extrabold text-white">
                {ticket.title}
              </h3>
            </div>
          </div>
        </div>

        {/* Details Body */}
        <div className="px-6 py-5">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Cinema</p>
              <p className="mt-0.5 flex items-center gap-1 font-semibold text-zinc-100">
                <MapPin className="h-3 w-3 text-[#E50914]" />
                {ticket.cinemaName}
              </p>
            </div>
            {!isFnbOnly && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Hall</p>
                <p className="mt-0.5 font-semibold text-[#F0D57A]">{ticket.hallName}</p>
              </div>
            )}
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">Date</p>
              <p className="mt-0.5 flex items-center gap-1 font-semibold text-zinc-100">
                <Calendar className="h-3 w-3 text-zinc-400" />
                {ticket.dateLabel}
              </p>
            </div>
            {!isFnbOnly && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-500">Showtime</p>
                <p className="mt-0.5 flex items-center gap-1 font-mono font-bold text-white">
                  <Clock className="h-3 w-3 text-[#E50914]" />
                  {ticket.time}
                </p>
              </div>
            )}
          </div>

          {!isFnbOnly && ticket.seats?.length > 0 && (
            <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.03] p-3">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                Selected Seats ({ticket.seats.length})
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ticket.seats.map((s) => (
                  <span
                    key={s}
                    className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {ticket.fnbItems?.length > 0 && (
            <div className="mt-3 rounded-2xl border border-white/8 bg-white/[0.03] p-3 text-xs">
              <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                Food & Beverage Pickup
              </p>
              <div className="mt-1.5 space-y-1">
                {ticket.fnbItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-zinc-200">
                    <span>
                      {item.qty}× {item.name}
                    </span>
                    <span className="font-mono text-zinc-400">
                      ${(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Perforated Divider */}
        <div className="relative flex items-center px-4">
          <div className="-ml-7 h-6 w-6 rounded-full bg-[#070709]" />
          <div className="flex-1 border-t border-dashed border-white/15" />
          <div className="-mr-7 h-6 w-6 rounded-full bg-[#070709]" />
        </div>

        {/* QR Footer */}
        <div className="flex flex-col-reverse items-center justify-between gap-4 px-5 py-5 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Booking Code</p>
            <p className="mt-1 font-mono text-lg font-bold tracking-wider text-white">
              {ticket.bookingCode}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Paid: <span className="font-mono font-bold text-emerald-400">${ticket.total.toFixed(2)}</span> via{' '}
              {ticket.paymentMethod}
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-zinc-200 transition hover:bg-white/10 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
          <QRCodeSvg code={ticket.bookingCode} />
        </div>
      </div>
    </div>
  )
}
