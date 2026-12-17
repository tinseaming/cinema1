import { useState } from 'react'
import { Calendar, Edit3, Plus, Tag, Trash2, X } from 'lucide-react'
import { useCinema } from '../../context/CinemaContext'

const PROMO_CATS = ['Membership', 'Partners', 'Tickets', 'F&B']
const PROMO_IMAGES = [
  { label: 'Diamond Lounge', url: '/images/exp-diamond.jpg' },
  { label: 'ScreenX', url: '/images/exp-screenx.jpg' },
  { label: 'Fable', url: '/images/cinema-fable.jpg' },
  { label: 'F&B Combo', url: '/images/fnb-combo.jpg' },
]

const EMPTY_PROMO = {
  title: '',
  category: 'Tickets',
  code: '',
  discountPercent: 15,
  validUntil: '31 Dec 2027',
  highlight: '15% OFF',
  summary: '',
  details: '',
  image: '/images/exp-diamond.jpg',
}

export default function AdminPromosTab({ onNotify }) {
  const { promotions, addPromotion, updatePromotion, deletePromotion } = useCinema()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_PROMO)

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_PROMO)
    setModalOpen(true)
  }

  const openEdit = (p) => {
    setEditingId(p.id)
    setForm({
      title: p.title,
      category: p.category,
      code: p.code,
      discountPercent: p.discountPercent,
      validUntil: p.validUntil,
      highlight: p.highlight,
      summary: p.summary,
      details: p.details,
      image: p.image || '/images/exp-diamond.jpg',
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.code.trim()) return

    const cleanCode = form.code.trim().toUpperCase().replace(/\s+/g, '')
    const pct = Math.min(50, Math.max(1, Number(form.discountPercent) || 10))
    const payload = {
      id: editingId || `promo-${Date.now().toString(36)}`,
      title: form.title.trim(),
      category: form.category,
      code: cleanCode,
      discountPercent: pct,
      validUntil: form.validUntil.trim() || '31 Dec 2027',
      highlight: form.highlight.trim() || `${pct}% OFF`,
      summary: form.summary.trim() || `Save ${pct}% using code ${cleanCode} at checkout.`,
      details:
        form.details.trim() ||
        form.summary.trim() ||
        `Apply promo code ${cleanCode} at checkout for ${pct}% off your total order.`,
      image: form.image || '/images/exp-diamond.jpg',
    }

    if (editingId) {
      updatePromotion(editingId, payload)
      onNotify?.(`Updated promo "${payload.code}"`)
    } else {
      addPromotion(payload)
      onNotify?.(`Created promo code "${payload.code}" (live at checkout!)`)
    }
    setModalOpen(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101015] p-4">
        <div>
          <p className="text-sm font-bold text-white">Active Promotions ({promotions.length})</p>
          <p className="text-xs text-zinc-400">
            Promo codes created here work immediately on the Offers page and Booking Checkout.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_20px_rgba(229,9,20,0.35)] transition hover:bg-[#ff1e29] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Promo Code
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {promotions.map((p) => (
          <div
            key={p.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101015]"
          >
            <div className="relative h-36 overflow-hidden">
              <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-[#101015]/30 to-transparent" />
              <div className="absolute left-3 top-3 flex items-center gap-1.5">
                <span className="rounded-md bg-[#E50914] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                  {p.highlight}
                </span>
                <span className="rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                  {p.category}
                </span>
              </div>
              <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-black/80 px-2.5 py-1 font-mono text-xs font-extrabold text-[#F0D57A]">
                <Tag className="h-3 w-3" /> {p.code}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <h3 className="font-display text-lg font-extrabold text-white">{p.title}</h3>
              <p className="mt-1 flex-1 text-xs text-zinc-400">{p.summary}</p>

              <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> Valid until {p.validUntil}
                </span>
                <span className="font-mono font-bold text-emerald-300">
                  {p.discountPercent}% Discount
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-white/8 pt-3">
                <button
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-bold text-zinc-200 hover:bg-white/10 cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" /> Edit
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete promo code "${p.code}"?`)) {
                      deletePromotion(p.id)
                      onNotify?.(`Deleted promo "${p.code}"`)
                    }
                  }}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-bold text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/12 bg-[#111116] p-6 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/8 pb-4">
              <h2 className="font-display text-xl font-extrabold text-white">
                {editingId ? 'Edit Promotion' : 'Create Promo Code'}
              </h2>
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
                    Promotion Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Holiday Blockbuster 20% Off"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Promo Code *
                  </label>
                  <input
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="HOLIDAY20"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 font-mono text-xs font-bold text-[#F0D57A] focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Discount Percent (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={form.discountPercent}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        discountPercent: e.target.value,
                        highlight: `${e.target.value}% OFF`,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  >
                    {PROMO_CATS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Valid Until
                  </label>
                  <input
                    value={form.validUntil}
                    onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                    placeholder="31 Dec 2027"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Summary
                  </label>
                  <textarea
                    rows={2}
                    value={form.summary}
                    onChange={(e) => setForm({ ...form, summary: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Banner Image
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PROMO_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setForm({ ...form, image: img.url })}
                        className={`rounded-md border px-2.5 py-1 text-[10px] font-semibold cursor-pointer ${
                          form.image === img.url
                            ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F0D57A]'
                            : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {img.label}
                      </button>
                    ))}
                  </div>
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
                  className="rounded-xl bg-[#E50914] px-5 py-2 text-xs font-bold text-white hover:bg-[#ff1e29] cursor-pointer"
                >
                  {editingId ? 'Save Promotion' : 'Publish Promo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
