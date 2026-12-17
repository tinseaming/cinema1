import { useState } from 'react'
import { Clock, Edit3, Film, MapPin, Phone, Plus, Trash2, X } from 'lucide-react'
import { ALL_FORMATS } from '../../data/cinemaData'
import { useCinema } from '../../context/CinemaContext'

const BRANCH_IMAGES = [
  { label: 'Olympia', url: '/images/cinema-olympia.jpg' },
  { label: 'Fable VIP', url: '/images/cinema-fable.jpg' },
  { label: 'Diamond Lounge', url: '/images/exp-diamond.jpg' },
  { label: 'ScreenX Hall', url: '/images/exp-screenx.jpg' },
  { label: '4DX Hall', url: '/images/exp-4dx.jpg' },
]

const EMPTY_CINEMA = {
  code: '',
  name: '',
  city: 'Phnom Penh',
  tier: 'Flagship',
  address: '',
  hallsCount: 6,
  openingHours: '09:30 AM – 11:30 PM',
  phone: '+855 23 992 888',
  parking: 'Mall underground parking available',
  image: '/images/cinema-olympia.jpg',
  experiences: ['Dolby Atmos', '2D'],
}

export default function AdminCinemasTab({ onNotify }) {
  const { cinemas, addCinema, updateCinema, deleteCinema } = useCinema()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCode, setEditingCode] = useState(null)
  const [form, setForm] = useState(EMPTY_CINEMA)

  const openAdd = () => {
    setEditingCode(null)
    setForm(EMPTY_CINEMA)
    setModalOpen(true)
  }

  const openEdit = (c) => {
    setEditingCode(c.code)
    setForm({
      code: c.code,
      name: c.name,
      city: c.city,
      tier: c.tier,
      address: c.address,
      hallsCount: c.hallsCount,
      openingHours: c.openingHours,
      phone: c.phone,
      parking: c.parking || '',
      image: c.image || '/images/cinema-olympia.jpg',
      experiences: c.experiences?.length ? c.experiences : ['2D'],
    })
    setModalOpen(true)
  }

  const toggleExp = (exp) => {
    setForm((prev) => {
      const exists = prev.experiences.includes(exp)
      if (exists && prev.experiences.length === 1) return prev
      return {
        ...prev,
        experiences: exists
          ? prev.experiences.filter((e) => e !== exp)
          : [...prev.experiences, exp],
      }
    })
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const code = (
      editingCode ||
      form.code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') ||
      `BR${Date.now().toString().slice(-3)}`
    )

    const payload = {
      code,
      name: form.name.trim(),
      city: form.city.trim() || 'Phnom Penh',
      tier: form.tier.trim() || 'Premium',
      address: form.address.trim() || 'Phnom Penh, Cambodia',
      hallsCount: Math.max(1, Number(form.hallsCount) || 4),
      openingHours: form.openingHours.trim() || '09:30 AM – 11:30 PM',
      phone: form.phone.trim() || '+855 23 992 888',
      parking: form.parking.trim() || 'Complimentary mall parking',
      image: form.image.trim() || '/images/cinema-olympia.jpg',
      experiences: form.experiences.length ? form.experiences : ['2D'],
      coords: { lat: '11.5564° N', lng: '104.9282° E' },
    }

    if (editingCode) {
      updateCinema(editingCode, payload)
      onNotify?.(`Updated branch "${payload.name}"`)
    } else {
      addCinema(payload)
      onNotify?.(`Added cinema branch "${payload.name}"`)
    }
    setModalOpen(false)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101015] p-4">
        <div>
          <p className="text-sm font-bold text-white">Cinema Locations ({cinemas.length})</p>
          <p className="text-xs text-zinc-400">
            Total active auditoriums: {cinemas.reduce((sum, c) => sum + (c.hallsCount || 0), 0)} halls
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_20px_rgba(229,9,20,0.35)] transition hover:bg-[#ff1e29] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Branch
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cinemas.map((c) => (
          <div
            key={c.code}
            className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101015]"
          >
            <div className="relative h-36 overflow-hidden">
              <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101015] via-[#101015]/40 to-transparent" />
              <div className="absolute left-3 top-3 flex items-center gap-1.5">
                <span className="rounded-md bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                  {c.code}
                </span>
                <span className="rounded-md bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-bold text-[#F0D57A]">
                  {c.tier}
                </span>
              </div>
              <span className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                <Film className="h-3 w-3 text-[#E50914]" /> {c.hallsCount} Halls
              </span>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <h3 className="font-display text-lg font-extrabold text-white">{c.name}</h3>
              <p className="mt-1 flex items-start gap-1.5 text-xs text-zinc-400">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E50914]" />
                <span className="line-clamp-2">{c.address}</span>
              </p>

              <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-400">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {c.openingHours}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3" /> {c.phone}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1">
                {(c.experiences || []).map((exp) => (
                  <span
                    key={exp}
                    className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300"
                  >
                    {exp}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-white/8 pt-3">
                <button
                  onClick={() => openEdit(c)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-bold text-zinc-200 hover:bg-white/10 cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" /> Edit
                </button>
                <button
                  onClick={() => {
                    if (cinemas.length <= 1) {
                      onNotify?.('At least one cinema branch is required.')
                      return
                    }
                    if (window.confirm(`Remove branch "${c.name}"?`)) {
                      deleteCinema(c.code)
                      onNotify?.(`Deleted "${c.name}"`)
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
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/12 bg-[#111116] p-6 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/8 pb-4">
              <h2 className="font-display text-xl font-extrabold text-white">
                {editingCode ? 'Edit Cinema Branch' : 'Add Cinema Branch'}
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
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Branch Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Legend Sen Sok"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Branch Code *
                  </label>
                  <input
                    required
                    disabled={Boolean(editingCode)}
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="SSK"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 font-mono text-xs text-white disabled:opacity-50 focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">City</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Tier Label
                  </label>
                  <input
                    value={form.tier}
                    onChange={(e) => setForm({ ...form, tier: e.target.value })}
                    placeholder="Flagship / IMAX Flagship / Ultra Luxury"
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Number of Halls
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={form.hallsCount}
                    onChange={(e) => setForm({ ...form, hallsCount: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Address
                  </label>
                  <input
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Opening Hours
                  </label>
                  <input
                    value={form.openingHours}
                    onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold text-zinc-300">
                    Available Formats &amp; Halls
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_FORMATS.map((exp) => {
                      const active = form.experiences.includes(exp)
                      return (
                        <button
                          key={exp}
                          type="button"
                          onClick={() => toggleExp(exp)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                            active
                              ? 'border-[#E50914] bg-[#E50914]/20 text-white'
                              : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {exp}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Branch Image
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {BRANCH_IMAGES.map((img) => (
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
                  {editingCode ? 'Save Branch' : 'Create Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
