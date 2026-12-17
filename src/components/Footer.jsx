import { Link } from 'react-router-dom'
import { Camera, Mail, MapPin, Phone, PlayCircle, Send, Smartphone } from 'lucide-react'
import { BrandLogo } from './Navbar'

export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-white/8 bg-[#050507]">
      {/* Subtle Crimson Top Edge Glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E50914]/60 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/">
              <BrandLogo />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              Cambodia’s premier theatrical destination featuring IMAX with Laser, ScreenX 270°, 4DX
              Motion, Dolby Atmos, and bespoke Diamond Class lounges.
            </p>
            <div className="mt-5 space-y-2 text-xs text-zinc-400">
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#E50914]" />
                <span>Hotline: +855 23 992 888 (09:00 AM – 10:00 PM)</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#E50914]" />
                <span>concierge@legendcinema.kh</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#E50914]" />
                <span>Phnom Penh • Siem Reap</span>
              </p>
            </div>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-zinc-200">
              Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link to="/cinemas" className="transition hover:text-white">
                  Our Cinemas
                </Link>
              </li>
              <li>
                <Link to="/offers" className="transition hover:text-white">
                  Promotions & Deals
                </Link>
              </li>
              <li>
                <Link to="/fnb" className="transition hover:text-white">
                  Food & Beverages
                </Link>
              </li>
              <li>
                <Link to="/tickets" className="transition hover:text-white">
                  My E-Tickets
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition hover:text-[#F0D57A]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Experiences */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-zinc-200">
              Experiences
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link to="/cinemas/FBL" className="transition hover:text-[#F0D57A]">
                  Diamond Class
                </Link>
              </li>
              <li>
                <Link to="/cinemas/271" className="transition hover:text-white">
                  IMAX with Laser
                </Link>
              </li>
              <li>
                <Link to="/cinemas/OL" className="transition hover:text-white">
                  ScreenX 270°
                </Link>
              </li>
              <li>
                <Link to="/cinemas/271" className="transition hover:text-white">
                  4DX Motion
                </Link>
              </li>
            </ul>
          </div>

          {/* App & Payments */}
          <div className="lg:col-span-4">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-zinc-200">
              Legend Mobile App
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              Book seats in seconds, unlock Diamond Club rewards, and scan express e-tickets right
              at the hall door.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-left transition hover:border-white/25 hover:bg-white/[0.08] cursor-pointer"
              >
                <Smartphone className="h-4 w-4 text-white" />
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-zinc-400">Download on</p>
                  <p className="text-xs font-bold text-white">App Store</p>
                </div>
              </button>
              <button
                type="button"
                className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-left transition hover:border-white/25 hover:bg-white/[0.08] cursor-pointer"
              >
                <Smartphone className="h-4 w-4 text-[#E50914]" />
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-zinc-400">Get it on</p>
                  <p className="text-xs font-bold text-white">Google Play</p>
                </div>
              </button>
            </div>

            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Accepted Payments
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 font-display text-[11px] font-bold tracking-wider text-sky-300">
                  ABA PAYWAY
                </span>
                <span className="rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 font-display text-[11px] font-bold tracking-wider text-white">
                  KHQR
                </span>
                <span className="rounded-lg border border-white/12 bg-white/5 px-2.5 py-1 font-display text-[11px] font-bold italic tracking-wider text-zinc-200">
                  VISA
                </span>
                <span className="rounded-lg border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 font-display text-[11px] font-bold tracking-wider text-amber-300">
                  Mastercard
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Socials */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/8 pt-6 sm:flex-row">
          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} Legend Cinema Cambodia. Elevated Theatrical Experience.
          </p>
          <div className="flex items-center gap-2.5">
            {[
              { label: 'Instagram', icon: Camera },
              { label: 'YouTube', icon: PlayCircle },
              { label: 'Telegram', icon: Send },
            ].map(({ label, icon: Icon }) => (
              <a
                key={label}
                href="#top"
                onClick={(e) => {
                  e.preventDefault()
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                aria-label={label}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 transition hover:border-[#E50914]/50 hover:bg-[#E50914]/15 hover:text-white"
              >
                <Icon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
