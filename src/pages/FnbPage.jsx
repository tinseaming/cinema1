import { useState } from 'react'
import { CheckCircle2, MapPin, Minus, Plus, Popcorn, ShoppingBag, Sparkles } from 'lucide-react'
import { useCinema } from '../context/CinemaContext'
import { generateSecureCode } from '../utils/security'
import TicketPassModal from '../components/TicketPassModal'

const FNB_CATS = ['All', 'Combos', 'Popcorn', 'Snacks', 'Drinks']

export default function FnbPage() {
  const { selectedCinema, user, addTicket, cinemas, fnbItems } = useCinema()
  const [pickupCinema, setPickupCinema] = useState(
    selectedCinema !== 'ALL' ? selectedCinema : cinemas[0]?.code || ''
  )
  const [activeCat, setActiveCat] = useState('All')
  const [cart, setCart] = useState({})
  const [createdOrder, setCreatedOrder] = useState(null)

  const branch = cinemas.find((c) => c.code === pickupCinema) || cinemas[0]

  const updateQty = (id, delta) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta
      if (next <= 0) {
        const copy = { ...prev }
        delete copy[id]
        return copy
      }
      return { ...prev, [id]: next }
    })
  }

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => {
      const item = fnbItems.find((i) => i.id === id)
      return item ? { ...item, qty } : null
    })
    .filter(Boolean)

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0)
  const memberDiscount = user ? subtotal * 0.1 : 0
  const total = Math.max(0, subtotal - memberDiscount)

  const handleCheckoutFnb = () => {
    if (cartItems.length === 0 || !branch) return
    const code = generateSecureCode('FNB', 6)
    const today = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    const order = {
      type: 'fnb',
      status: 'upcoming',
      bookingCode: code,
      title: 'Express F&B Pickup',
      poster: '/images/fnb-combo.jpg',
      cinemaName: branch.name,
      dateLabel: `Today, ${today}`,
      fnbItems: cartItems,
      total,
      paymentMethod: 'ABA PayWay QR',
      guestName: user?.name || 'Guest Patron',
      createdAt: new Date().toISOString(),
    }
    addTicket(order)
    setCreatedOrder(order)
    setCart({})
  }

  const displayed = fnbItems.filter((i) => activeCat === 'All' || i.category === activeCat)

  return (
    <div className={`mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 ${cartItems.length > 0 ? 'pb-28 lg:pb-10' : ''}`}>
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#101015] p-5 sm:p-10">
        <img
          src="/images/fnb-combo.jpg"
          alt="Cinema F&B"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/85 to-transparent" />
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E50914] px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-white">
              <Popcorn className="h-3.5 w-3.5" />
              Express Concession Pre-Order
            </span>
            <h1 className="mt-3 font-display text-3xl font-black text-white sm:text-5xl">
              Food & Beverages
            </h1>
            <p className="mt-2 text-sm text-zinc-300">
              Skip the lobby queue. Pre-order gourmet caramel popcorn, truffle snacks, and chilled
              drinks for express counter collection.
            </p>
          </div>

          {/* Pickup Branch Selector */}
          <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-black/65 p-3.5 backdrop-blur-md">
            <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              <MapPin className="h-3 w-3 text-[#E50914]" /> Pickup Cinema Branch
            </label>
            <select
              value={pickupCinema}
              onChange={(e) => setPickupCinema(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#121218] px-3 py-2 text-xs font-bold text-white focus:border-[#E50914] focus:outline-none"
            >
              {cinemas.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-8 flex flex-wrap gap-2">
        {FNB_CATS.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer ${
              activeCat === cat
                ? 'border-[#E50914] bg-[#E50914] text-white'
                : 'border-white/10 bg-[#101015] text-zinc-400 hover:border-white/25 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 2-Col Menu & Order Summary */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Menu Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
          {displayed.map((item) => {
            const qty = cart[item.id] || 0
            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101015] transition hover:border-white/20"
              >
                <div className="relative h-44 overflow-hidden">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-transparent to-black/25" />
                  {item.badge && (
                    <span
                      className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                        item.badge.includes('Diamond')
                          ? 'bg-[#D4AF37] text-black'
                          : 'bg-[#E50914] text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">{item.name}</h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-zinc-400">
                    {item.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-4">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-lg font-bold text-white">
                        ${item.price.toFixed(2)}
                      </span>
                      {item.originalPrice && (
                        <span className="font-mono text-xs text-zinc-500 line-through">
                          ${item.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {qty === 0 ? (
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#E50914] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#ff1e29] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 rounded-xl border border-[#E50914]/50 bg-[#E50914]/15 p-1">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/50 text-white hover:bg-black cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center font-mono text-xs font-bold text-white">
                          {qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E50914] text-white hover:bg-[#ff1e29] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Sticky Order Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-32 rounded-3xl border border-white/10 bg-[#101015] p-6">
            <div className="flex items-center justify-between border-b border-white/8 pb-4">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
                <ShoppingBag className="h-5 w-5 text-[#E50914]" />
                Express Order
              </h2>
              <span className="rounded-full bg-white/8 px-2.5 py-0.5 font-mono text-xs font-bold text-zinc-200">
                {cartItems.reduce((s, i) => s + i.qty, 0)} items
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5 text-xs">
              <span className="text-zinc-400">Pickup Location: </span>
              <strong className="text-white">{branch.name}</strong>
            </div>

            {cartItems.length === 0 ? (
              <div className="py-12 text-center">
                <Popcorn className="mx-auto h-10 w-10 text-zinc-700" />
                <p className="mt-3 text-sm font-semibold text-zinc-400">Your tray is empty</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Add popcorn, combos, or chilled drinks from the menu.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-white">{item.name}</p>
                        <p className="font-mono text-[11px] text-zinc-400">
                          {item.qty} × ${item.price.toFixed(2)}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-white">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-2 border-t border-white/8 pt-4 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-mono">${subtotal.toFixed(2)}</span>
                  </div>
                  {user && (
                    <div className="flex justify-between text-[#F0D57A]">
                      <span className="flex items-center gap-1">
                        <Sparkles className="h-3 w-3" /> Legend Club (10%)
                      </span>
                      <span className="font-mono">-${memberDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 font-display text-lg font-extrabold text-white">
                    <span>Total</span>
                    <span className="font-mono text-emerald-400">${total.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckoutFnb}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] py-3.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(229,9,20,0.4)] transition hover:bg-[#ff1e29] cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Express Pre-Order
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Express F&B Tray Bar */}
      {cartItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-[#0B0B10]/95 px-4 py-3 shadow-[0_-12px_36px_rgba(0,0,0,0.85)] backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                {cartItems.reduce((s, i) => s + i.qty, 0)} item(s) • {branch?.name}
              </p>
              <p className="font-mono text-lg font-black text-emerald-400">${total.toFixed(2)}</p>
            </div>
            <button
              onClick={handleCheckoutFnb}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-extrabold text-white shadow-lg cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Pre-Order Now
            </button>
          </div>
        </div>
      )}

      <TicketPassModal ticket={createdOrder} onClose={() => setCreatedOrder(null)} />
    </div>
  )
}
