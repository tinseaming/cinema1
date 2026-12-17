import { useState } from 'react'
import { Edit3, Plus, Popcorn, Trash2, X } from 'lucide-react'
import { useCinema } from '../../context/CinemaContext'

const CATEGORIES = ['Combos', 'Popcorn', 'Snacks', 'Drinks']
const FNB_IMAGES = [
  { label: 'Combo Set', url: '/images/fnb-combo.jpg' },
  { label: 'Nachos', url: '/images/fnb-nachos.jpg' },
  { label: 'Drinks', url: '/images/fnb-drinks.jpg' },
]

const EMPTY_FNB = {
  name: '',
  category: 'Combos',
  description: '',
  price: 6.5,
  originalPrice: '',
  badge: '',
  image: '/images/fnb-combo.jpg',
}

export default function AdminFnbTab({ onNotify }) {
  const { fnbItems, addFnbItem, updateFnbItem, deleteFnbItem } = useCinema()
  const [catFilter, setCatFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FNB)

  const filtered = fnbItems.filter((i) => catFilter === 'All' || i.category === catFilter)

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FNB)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      category: item.category,
      description: item.description || '',
      price: item.price,
      originalPrice: item.originalPrice ?? '',
      badge: item.badge || '',
      image: item.image || '/images/fnb-combo.jpg',
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return

    const payload = {
      id: editingId || `fnb-${Date.now().toString(36)}`,
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim() || 'Freshly prepared at the Legend Cinema concession bar.',
      price: Math.max(0.5, Number(form.price) || 1),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      badge: form.badge.trim() || null,
      image: form.image.trim() || '/images/fnb-combo.jpg',
    }

    if (editingId) {
      updateFnbItem(editingId, payload)
      onNotify?.(`Updated "${payload.name}"`)
    } else {
      addFnbItem(payload)
      onNotify?.(`Added "${payload.name}" to F&B menu`)
    }
    setModalOpen(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101015] p-4">
        <div className="flex flex-wrap gap-1.5">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                catFilter === cat
                  ? 'bg-[#E50914] text-white'
                  : 'bg-white/[0.04] text-zinc-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_20px_rgba(229,9,20,0.35)] transition hover:bg-[#ff1e29] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add F&amp;B Item
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101015]"
          >
            <div className="relative h-36 overflow-hidden">
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-transparent to-transparent" />
              <div className="absolute left-3 top-3 flex items-center gap-1.5">
                <span className="rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-bold text-zinc-200">
                  {item.category}
                </span>
                {item.badge && (
                  <span className="rounded-md bg-[#E50914] px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {item.badge}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-base font-extrabold text-white">{item.name}</h3>
                <div className="text-right">
                  <p className="font-mono text-sm font-extrabold text-[#F0D57A]">
                    ${Number(item.price).toFixed(2)}
                  </p>
                  {item.originalPrice && (
                    <p className="font-mono text-[10px] text-zinc-500 line-through">
                      ${Number(item.originalPrice).toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
              <p className="mt-1.5 flex-1 text-xs text-zinc-400">{item.description}</p>

              <div className="mt-4 flex items-center gap-2 border-t border-white/8 pt-3">
                <button
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-bold text-zinc-200 hover:bg-white/10 cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" /> Edit
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete "${item.name}"?`)) {
                      deleteFnbItem(item.id)
                      onNotify?.(`Removed "${item.name}"`)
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

      {filtered.length === 0 && (
        <div className="rounded-3xl border border-white/8 bg-[#101015] p-12 text-center">
          <Popcorn className="mx-auto h-10 w-10 text-zinc-600" />
          <p className="mt-3 font-display text-lg font-bold text-white">No Items in Category</p>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-white/12 bg-[#111116] p-6 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/8 pb-4">
              <h2 className="font-display text-xl font-extrabold text-white">
                {editingId ? 'Edit F&B Item' : 'Add F&B Item'}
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
                    Item Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., IMAX Mega Popcorn Bucket"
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
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Badge (optional)
                  </label>
                  <input
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="Best Seller / New"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Price (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    min="0.5"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Original Price (strike-through)
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Image Preset
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {FNB_IMAGES.map((img) => (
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
                  {editingId ? 'Save Item' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
