import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  Minus,
  Plus,
  Popcorn,
  QrCode,
  ShieldCheck,
  Sparkles,
  Tag,
  Ticket,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import {
  generateSeatMap,
  getSessionById,
} from '../data/cinemaData'
import { useCinema } from '../context/CinemaContext'
import { generateSecureCode } from '../utils/security'
import TicketPassModal from '../components/TicketPassModal'

const STEPS = [
  { num: 1, label: 'Showtime', shortLabel: 'Time' },
  { num: 2, label: 'Choose Seats', shortLabel: 'Seats' },
  { num: 3, label: 'Food & Drinks', shortLabel: 'F&B' },
  { num: 4, label: 'Checkout', shortLabel: 'Pay' },
]

const PAYMENT_METHODS = [
  { id: 'ABA PayWay QR', label: 'ABA PayWay QR', tag: 'Instant', desc: 'Scan via ABA Mobile App' },
  { id: 'KHQR', label: 'Bakong KHQR', tag: 'All Banks', desc: 'Scan with any Cambodian banking app' },
  { id: 'Visa / Mastercard', label: 'Visa / Mastercard', tag: 'Card', desc: 'Credit or Debit card' },
  { id: 'Legend Wallet', label: 'Legend Club Wallet', tag: '+5% Bonus', desc: 'Instant member balance' },
]

export default function BookingFlowPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const { user, addTicket, setAuthModalOpen, movies, cinemas, fnbItems, promoCodesMap } = useCinema()

  const decodedId = decodeURIComponent(sessionId || '')
  const session = useMemo(
    () => getSessionById(decodedId, movies, cinemas),
    [decodedId, movies, cinemas]
  )
  const seatRows = useMemo(() => (session ? generateSeatMap(session) : []), [session])

  const [step, setStep] = useState(2)
  const [selectedSeats, setSelectedSeats] = useState([])
  const [zoom, setZoom] = useState(1)
  const [secondsLeft, setSecondsLeft] = useState(300) // 5:00 hold timer
  const [fnbCart, setFnbCart] = useState({})

  // Checkout state
  const [guestName, setGuestName] = useState(user?.name || '')
  const [guestPhone, setGuestPhone] = useState(user?.phone || '+855 12 889 420')
  const [guestEmail, setGuestEmail] = useState(user?.email || '')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [promoError, setPromoError] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('ABA PayWay QR')
  const [isProcessing, setIsProcessing] = useState(false)
  const [confirmedTicket, setConfirmedTicket] = useState(null)
  const [showQrModal, setShowQrModal] = useState(false)

  // Countdown timer
  useEffect(() => {
    if (confirmedTicket) return
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [confirmedTicket])

  if (!session || !session.movie) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Ticket className="mx-auto h-12 w-12 text-zinc-600" />
        <h1 className="mt-4 font-display text-2xl font-bold text-white">Showtime Not Found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          This screening link may have expired. Please select a fresh showtime.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-[#E50914] px-6 py-3 text-xs font-bold text-white"
        >
          Back to Now Showing
        </Link>
      </div>
    )
  }

  const toggleSeat = (seat) => {
    if (seat.occupied) return
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.id === seat.id)
      if (exists) return prev.filter((s) => s.id !== seat.id)
      if (prev.length >= 8) return prev
      return [...prev, seat]
    })
  }

  const updateFnb = (id, delta) => {
    setFnbCart((prev) => {
      const next = (prev[id] || 0) + delta
      if (next <= 0) {
        const copy = { ...prev }
        delete copy[id]
        return copy
      }
      return { ...prev, [id]: next }
    })
  }

  const fnbItemsList = Object.entries(fnbCart)
    .map(([id, qty]) => {
      const item = fnbItems.find((f) => f.id === id)
      return item ? { ...item, qty } : null
    })
    .filter(Boolean)

  const seatsTotal = selectedSeats.reduce((sum, s) => sum + s.price, 0)
  const fnbTotal = fnbItemsList.reduce((sum, i) => sum + i.price * i.qty, 0)
  const subtotal = seatsTotal + fnbTotal
  const memberDiscountPct = user ? 10 : 0
  const promoDiscountPct = appliedPromo ? appliedPromo.percent : 0
  // Apply highest single discount or stack sensibly (cap at 25%)
  const totalDiscountPct = Math.min(25, Math.max(memberDiscountPct, promoDiscountPct))
  const discountAmount = (subtotal * totalDiscountPct) / 100
  const grandTotal = Math.max(0, subtotal - discountAmount)

  const handleApplyPromo = (codeOverride) => {
    const raw = (codeOverride ?? promoInput).trim().toUpperCase()
    if (!raw) return
    const match = promoCodesMap[raw]
    if (match) {
      setAppliedPromo({ code: raw, ...match })
      setPromoInput(raw)
      setPromoError('')
    } else {
      setAppliedPromo(null)
      setPromoError('Invalid promo code. Try LEGEND10, ABAPAY15, or DIAMOND20.')
    }
  }

  const handleConfirmPayment = () => {
    if (selectedSeats.length === 0) return
    setIsProcessing(true)
    setTimeout(() => {
      const bookingCode = generateSecureCode('LGD', 6)
      const ticketObj = {
        type: 'movie',
        status: 'upcoming',
        bookingCode,
        movieId: session.movie.id,
        title: session.movie.title,
        poster: session.movie.poster,
        cinemaName: session.cinemaName,
        hallName: session.hallName,
        format: session.format,
        dateLabel: session.dateShort,
        time: session.time,
        seats: selectedSeats.map((s) => s.id),
        fnbItems: fnbItemsList,
        total: grandTotal,
        paymentMethod,
        guestName: guestName || user?.name || 'Guest Patron',
        createdAt: new Date().toISOString(),
      }
      addTicket(ticketObj)
      setConfirmedTicket(ticketObj)
      setIsProcessing(false)
    }, 850)
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  // =========================================================
  // CONFIRMED E-TICKET SUCCESS VIEW
  // =========================================================
  if (confirmedTicket) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 animate-fade-up">
        <div className="rounded-3xl border border-emerald-500/30 bg-[#101016] p-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-400">
            Booking Confirmed
          </p>
          <h1 className="mt-1 font-display text-3xl font-black text-white">
            Your Seats Are Locked In!
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Your digital QR pass has been saved to <strong>My Tickets</strong>. Scan directly at{' '}
            {confirmedTicket.hallName}.
          </p>

          {/* Compact Summary Card */}
          <div className="mx-auto mt-7 max-w-md rounded-2xl border border-white/10 bg-[#0A0A0E] p-5 text-left">
            <div className="flex gap-4">
              <img
                src={confirmedTicket.poster}
                alt={confirmedTicket.title}
                className="h-24 w-16 rounded-xl object-cover"
              />
              <div className="flex-1">
                <span className="rounded bg-[#E50914] px-2 py-0.5 text-[10px] font-bold text-white">
                  {confirmedTicket.format}
                </span>
                <h2 className="mt-1 font-display text-lg font-extrabold text-white">
                  {confirmedTicket.title}
                </h2>
                <p className="text-xs text-zinc-400">
                  {confirmedTicket.cinemaName} • {confirmedTicket.hallName}
                </p>
                <p className="mt-1 font-mono text-xs font-bold text-zinc-200">
                  {confirmedTicket.dateLabel} at {confirmedTicket.time}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3 text-xs">
              <div>
                <span className="text-zinc-500">Seats: </span>
                <strong className="font-mono text-emerald-300">
                  {confirmedTicket.seats.join(', ')}
                </strong>
              </div>
              <div className="font-mono text-sm font-extrabold text-white">
                ${confirmedTicket.total.toFixed(2)}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
              <span>Booking Code</span>
              <span className="font-mono font-bold text-zinc-200">
                {confirmedTicket.bookingCode}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#E50914] px-6 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-[#ff1e29] cursor-pointer"
            >
              <QrCode className="h-4 w-4" />
              Open Full QR E-Ticket
            </button>
            <Link
              to="/tickets"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-xs font-bold text-white transition hover:bg-white/10"
            >
              Go to My Tickets
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold text-zinc-400 hover:text-white"
            >
              Back to Home
            </Link>
          </div>
        </div>

        <TicketPassModal
          ticket={showQrModal ? confirmedTicket : null}
          onClose={() => setShowQrModal(false)}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 pb-28 sm:px-6 sm:py-6 lg:px-8 lg:pb-10">
      {/* =================================================== */}
      {/* 4-STEP PROGRESS STEPPER                             */}
      {/* =================================================== */}
      <div className="mb-6 flex items-center justify-center sm:mb-8">
        <div className="flex w-full max-w-2xl items-center justify-between">
          {STEPS.map((st, idx) => {
            const isDone = st.num < step
            const isActive = st.num === step
            return (
              <div key={st.num} className="flex flex-1 items-center last:flex-none">
                <button
                  type="button"
                  disabled={st.num === 1 || st.num > step}
                  onClick={() => {
                    if (st.num >= 2 && st.num < step) setStep(st.num)
                  }}
                  className="flex flex-col items-center gap-1 disabled:cursor-default sm:gap-1.5 cursor-pointer"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[11px] font-bold transition sm:h-8 sm:w-8 sm:text-xs ${
                      isDone
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : isActive
                        ? 'border-[#E50914] bg-[#E50914] text-white shadow-[0_0_20px_rgba(229,9,20,0.5)]'
                        : 'border-white/15 bg-white/5 text-zinc-500'
                    }`}
                  >
                    {isDone ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : st.num}
                  </span>
                  <span
                    className={`whitespace-nowrap text-[10px] font-semibold sm:text-[11px] ${
                      isActive ? 'text-white' : isDone ? 'text-zinc-300' : 'text-zinc-500'
                    }`}
                  >
                    <span className="sm:hidden">{st.shortLabel}</span>
                    <span className="hidden sm:inline">{st.label}</span>
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`mx-1.5 mb-5 h-0.5 flex-1 rounded-full sm:mx-2 ${
                      st.num < step ? 'bg-[#E50914]' : 'bg-white/10'
                    }`}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Main 2-Column Checkout Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* =================================================== */}
        {/* LEFT PANEL: STEP CONTENT                            */}
        {/* =================================================== */}
        <div className="lg:col-span-8">
          {/* ---------------- STEP 2: SEAT MAP ---------------- */}
          {step === 2 && (
            <div className="rounded-2xl border border-white/10 bg-[#101016] p-4 sm:rounded-3xl sm:p-7">
              {/* Top Controls Bar: Hold Timer + Zoom */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E50914]/35 bg-[#E50914]/12 px-3.5 py-1.5 font-mono text-xs font-bold text-[#ff5a62]">
                  <Clock className="h-3.5 w-3.5" />
                  Seat Hold: {mins}:{secs}
                </div>

                <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 cursor-pointer"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-2 font-mono text-[11px] text-zinc-300">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 cursor-pointer"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Curved Perspective Cinema Screen */}
              <div className="mx-auto mt-6 max-w-xl text-center sm:mt-8">
                <div className="cinema-screen-arc mx-auto h-2 w-11/12 rounded-full" />
                <p className="mt-3 font-display text-[10px] font-bold uppercase tracking-[0.26em] text-zinc-400 sm:text-[11px] sm:tracking-[0.45em]">
                  {session.format} SCREEN — {session.hallName}
                </p>
                <p className="mt-1 text-[10px] text-zinc-500 sm:hidden">
                  Swipe left or right to view all seats
                </p>
              </div>

              {/* Interactive Seat Grid */}
              <div className="mt-6 overflow-x-auto pb-4 sm:mt-8">
                <div
                  className="mx-auto flex w-fit flex-col gap-1.5 px-1 transition-transform duration-200 origin-top-left sm:gap-2.5 sm:origin-top"
                  style={{ transform: `scale(${zoom})` }}
                >
                  {seatRows.map((row) => (
                    <div key={row.rowLabel} className="flex items-center justify-center gap-1.5 sm:gap-2">
                      <span className="w-4 text-center font-mono text-[10px] font-bold text-zinc-500 sm:w-5 sm:text-xs">
                        {row.rowLabel}
                      </span>

                      <div className="flex items-center gap-1 sm:gap-1.5">
                        {row.seats.map((seat) => {
                          const isSelected = selectedSeats.some((s) => s.id === seat.id)
                          const tierClasses = seat.occupied
                            ? 'cursor-not-allowed border-zinc-800 bg-zinc-800/70 text-zinc-600'
                            : isSelected
                            ? 'border-emerald-400 bg-emerald-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.55)] scale-105'
                            : seat.tier === 'diamond' || seat.tier === 'sweetbox'
                            ? 'border-[#D4AF37]/60 bg-[#D4AF37]/12 text-[#F0D57A] hover:border-[#D4AF37] hover:bg-[#D4AF37]/25'
                            : seat.tier === 'vip'
                            ? 'border-purple-400/50 bg-purple-500/12 text-purple-200 hover:border-purple-300 hover:bg-purple-500/25'
                            : 'border-[#E50914]/55 bg-[#17171F] text-zinc-200 hover:border-[#E50914] hover:bg-[#E50914]/20'

                          return (
                            <div key={seat.id} className="flex items-center">
                              <button
                                type="button"
                                disabled={seat.occupied}
                                onClick={() => toggleSeat(seat)}
                                title={
                                  seat.occupied
                                    ? `${seat.id} — Occupied`
                                    : `${seat.id} • ${seat.tierName} ($${seat.price.toFixed(2)})`
                                }
                                className={`flex items-center justify-center rounded-t-md rounded-b-sm border font-mono text-[9px] font-bold transition-all sm:rounded-t-lg sm:rounded-b-md sm:text-[10px] cursor-pointer ${
                                  seat.tier === 'diamond'
                                    ? 'h-8 w-8 sm:h-10 sm:w-10'
                                    : seat.tier === 'sweetbox'
                                    ? 'h-7 w-7 sm:h-9 sm:w-9'
                                    : 'h-6 w-6 sm:h-8 sm:w-8'
                                } ${tierClasses}`}
                              >
                                {isSelected ? (
                                  <Check className="h-3 w-3 stroke-[3] sm:h-3.5 sm:w-3.5" />
                                ) : seat.occupied ? (
                                  '×'
                                ) : (
                                  seat.number
                                )}
                              </button>
                              {seat.aisleAfter && <div className="w-2.5 sm:w-6" />}
                            </div>
                          )
                        })}
                      </div>

                      <span className="w-4 text-center font-mono text-[10px] font-bold text-zinc-500 sm:w-5 sm:text-xs">
                        {row.rowLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Seat Legend & Pricing Key */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 border-t border-white/8 pt-5 text-xs text-zinc-300">
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded border border-zinc-800 bg-zinc-800/80" />
                  Occupied
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded border border-emerald-400 bg-emerald-500" />
                  Selected
                </span>
                {session.format === 'Diamond Class' ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded border border-[#D4AF37] bg-[#D4AF37]/20" />
                    Diamond Recliner (${session.basePrice.toFixed(2)})
                  </span>
                ) : (
                  <>
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded border border-[#E50914]/70 bg-[#17171F]" />
                      Standard (${session.basePrice.toFixed(2)})
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded border border-purple-400/70 bg-purple-500/15" />
                      VIP Prime (${(session.basePrice + 1.5).toFixed(2)})
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 rounded border border-[#D4AF37]/70 bg-[#D4AF37]/15" />
                      Sweetbox (${(session.basePrice + 3.0).toFixed(2)})
                    </span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ---------------- STEP 3: F&B UPSELL ---------------- */}
          {step === 3 && (
            <div className="rounded-3xl border border-white/10 bg-[#101016] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#E50914]">
                    <Popcorn className="h-3.5 w-3.5" /> Optional Add-Ons
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                    Add Popcorn & Signature Combos
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-xs font-semibold text-zinc-400 hover:text-white cursor-pointer"
                >
                  Skip to Checkout →
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {fnbItems.slice(0, 6).map((item) => {
                  const qty = fnbCart[item.id] || 0
                  return (
                    <div
                      key={item.id}
                      className="flex gap-3.5 rounded-2xl border border-white/8 bg-[#15151C] p-3.5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-white">{item.name}</h3>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-400">
                            {item.description}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="font-mono text-sm font-bold text-white">
                            ${item.price.toFixed(2)}
                          </span>
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => updateFnb(item.id, 1)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#E50914] px-3 py-1 text-xs font-bold text-white hover:bg-[#ff1e29] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Add
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5 rounded-lg border border-[#E50914]/50 bg-[#E50914]/15 p-0.5">
                              <button
                                type="button"
                                onClick={() => updateFnb(item.id, -1)}
                                className="flex h-6 w-6 items-center justify-center rounded bg-black/50 text-white cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-4 text-center font-mono text-xs font-bold text-white">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateFnb(item.id, 1)}
                                className="flex h-6 w-6 items-center justify-center rounded bg-[#E50914] text-white cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ---------------- STEP 4: CHECKOUT & PAYMENT ---------------- */}
          {step === 4 && (
            <div className="space-y-5">
              {/* Contact / Member Panel */}
              <div className="rounded-3xl border border-white/10 bg-[#101016] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-extrabold text-white">
                    1. Ticket Holder Details
                  </h2>
                  {!user && (
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3 py-1 text-[11px] font-bold text-[#F0D57A] cursor-pointer"
                    >
                      <Crown className="h-3 w-3" /> Sign In for 10% Member Discount
                    </button>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">Full Name</label>
                    <input
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Guest Patron"
                      className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">Phone Number</label>
                    <input
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+855 12 345 678"
                      className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-zinc-400">Email Receipt</label>
                    <input
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Promo Code Panel */}
              <div className="rounded-2xl border border-white/10 bg-[#101016] p-4 sm:rounded-3xl sm:p-6">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
                  <Tag className="h-4 w-4 text-[#D4AF37]" /> 2. Promo Code
                </h2>
                <div className="mt-3 flex gap-2">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter promo code..."
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2.5 font-mono text-xs uppercase text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none sm:px-4"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className="shrink-0 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#E50914] sm:px-5 cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="text-zinc-500">Quick try:</span>
                  {['LEGEND10', 'ABAPAY15', 'DIAMOND20'].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleApplyPromo(code)}
                      className="rounded-md border border-dashed border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F0D57A] hover:bg-[#D4AF37]/20 cursor-pointer"
                    >
                      {code}
                    </button>
                  ))}
                </div>
                {appliedPromo && (
                  <p className="mt-2 text-xs font-semibold text-emerald-400">
                    ✓ Applied {appliedPromo.code}: {appliedPromo.label}
                  </p>
                )}
                {promoError && <p className="mt-2 text-xs text-rose-400">{promoError}</p>}
              </div>

              {/* Payment Method Panel */}
              <div className="rounded-3xl border border-white/10 bg-[#101016] p-6">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
                  <CreditCard className="h-4 w-4 text-[#E50914]" /> 3. Payment Method
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const active = paymentMethod === pm.id
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`flex items-start justify-between rounded-2xl border p-4 text-left transition cursor-pointer ${
                          active
                            ? 'border-[#E50914] bg-[#E50914]/12'
                            : 'border-white/8 bg-[#15151C] hover:border-white/20'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-white">{pm.label}</p>
                          <p className="mt-0.5 text-[11px] text-zinc-400">{pm.desc}</p>
                        </div>
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-zinc-200">
                          {pm.tag}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* =================================================== */}
        {/* RIGHT PANEL: STICKY ORDER SUMMARY                   */}
        {/* =================================================== */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-white/10 bg-[#101016] p-6 shadow-2xl">
            <h2 className="border-b border-white/8 pb-3 font-display text-lg font-extrabold text-white">
              Order Details
            </h2>

            {/* Movie Info */}
            <div className="mt-4 flex gap-3.5">
              <img
                src={session.movie.poster}
                alt={session.movie.title}
                className="h-24 w-16 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <span className="rounded bg-[#E50914] px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                  {session.format}
                </span>
                <h3 className="mt-1 truncate font-display text-base font-extrabold text-white">
                  {session.movie.title}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">{session.cinemaName}</p>
                <p className="text-xs text-zinc-400">{session.hallName}</p>
              </div>
            </div>

            {/* Session Details */}
            <div className="mt-4 space-y-2 border-y border-white/8 py-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Date</span>
                <span className="font-semibold text-white">{session.dateShort}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Showtime</span>
                <span className="font-mono font-bold text-[#ff4d56]">{session.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Seats ({selectedSeats.length})</span>
                <span className="max-w-[160px] text-right font-mono font-bold text-emerald-300">
                  {selectedSeats.length > 0
                    ? selectedSeats.map((s) => s.id).join(', ')
                    : 'None selected'}
                </span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-300">
                <span>Tickets ({selectedSeats.length})</span>
                <span className="font-mono font-semibold">${seatsTotal.toFixed(2)}</span>
              </div>
              {fnbItemsList.length > 0 && (
                <div className="flex justify-between text-zinc-300">
                  <span>
                    Food & Drinks ({fnbItemsList.reduce((s, i) => s + i.qty, 0)})
                  </span>
                  <span className="font-mono font-semibold">${fnbTotal.toFixed(2)}</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#F0D57A]">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> Discount ({totalDiscountPct}%)
                  </span>
                  <span className="font-mono font-bold">-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between border-t border-white/8 pt-3">
                <span className="font-display text-base font-bold text-white">Total</span>
                <span className="font-mono text-2xl font-black text-white">
                  ${grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (step > 2) setStep((s) => s - 1)
                  else navigate(`/movie/${session.movie.id}`)
                }}
                className="rounded-xl border border-white/12 bg-white/5 px-4 py-3 text-xs font-bold text-zinc-300 transition hover:bg-white/10 cursor-pointer"
              >
                Back
              </button>

              {step === 2 && (
                <button
                  type="button"
                  disabled={selectedSeats.length === 0}
                  onClick={() => setStep(3)}
                  className="flex-1 rounded-xl bg-[#E50914] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_8px_24px_rgba(229,9,20,0.4)] transition hover:bg-[#ff1e29] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  {selectedSeats.length === 0 ? 'Select a Seat' : 'Continue to F&B'}
                </button>
              )}

              {step === 3 && (
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="flex-1 rounded-xl bg-[#E50914] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_8px_24px_rgba(229,9,20,0.4)] transition hover:bg-[#ff1e29] cursor-pointer"
                >
                  Continue to Checkout
                </button>
              )}

              {step === 4 && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleConfirmPayment}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E50914] py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_8px_24px_rgba(229,9,20,0.45)] transition hover:bg-[#ff1e29] disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {isProcessing ? 'Processing...' : `Pay $${grandTotal.toFixed(2)}`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-[#0B0B10]/95 px-4 py-3 shadow-[0_-12px_36px_rgba(0,0,0,0.85)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              {selectedSeats.length > 0
                ? `${selectedSeats.length} seat${selectedSeats.length > 1 ? 's' : ''}: ${selectedSeats.map((s) => s.id).join(', ')}`
                : 'Select seats above'}
            </p>
            <p className="font-mono text-lg font-black leading-tight text-white">
              ${grandTotal.toFixed(2)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {step > 2 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="rounded-xl border border-white/12 bg-white/5 px-3 py-2.5 text-xs font-bold text-zinc-200 cursor-pointer"
              >
                Back
              </button>
            )}
            {step === 2 && (
              <button
                type="button"
                disabled={selectedSeats.length === 0}
                onClick={() => setStep(3)}
                className="rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg disabled:opacity-40 cursor-pointer"
              >
                {selectedSeats.length === 0 ? 'Pick Seat' : 'Next: F&B'}
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                onClick={() => setStep(4)}
                className="rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg cursor-pointer"
              >
                Checkout
              </button>
            )}
            {step === 4 && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleConfirmPayment}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {isProcessing ? 'Paying...' : `Pay $${grandTotal.toFixed(2)}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
