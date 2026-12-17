import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Crown,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { DEFAULT_ADMIN_ACCOUNT, useCinema } from '../context/CinemaContext'
import { isValidEmail, isValidPhone } from '../utils/security'

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginMember, loginAdmin } = useCinema()
  const navigate = useNavigate()
  const [tab, setTab] = useState('login')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('+855 12 ')
  const [email, setEmail] = useState('')
  const [memberError, setMemberError] = useState('')

  // Admin state
  const [adminEmail, setAdminEmail] = useState(DEFAULT_ADMIN_ACCOUNT.email)
  const [adminPassword, setAdminPassword] = useState('')
  const [requires2FA, setRequires2FA] = useState(false)
  const [totpCode, setTotpCode] = useState('')
  const [adminError, setAdminError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!authModalOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (tab === 'admin') {
      if (submitting) return
      setSubmitting(true)
      setAdminError('')
      try {
        const res = await loginAdmin({
          email: adminEmail,
          password: adminPassword,
          totpCode: requires2FA ? totpCode : '',
        })
        if (res.ok) {
          setAdminPassword('')
          setTotpCode('')
          setRequires2FA(false)
          navigate('/admin')
        } else if (res.requires2FA) {
          setRequires2FA(true)
          if (res.error) setAdminError(res.error)
        } else {
          setAdminError(res.error || 'Invalid admin credentials.')
        }
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (!isValidPhone(phone)) {
      setMemberError('Please enter a valid phone number (7–15 digits).')
      return
    }
    if (email && !isValidEmail(email)) {
      setMemberError('Please enter a valid email address.')
      return
    }

    setMemberError('')
    loginMember({
      name: name.trim() || 'Legend Member',
      phone: phone.trim(),
      email: email.trim() || 'member@legendcinema.kh',
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-lg"
      onClick={() => setAuthModalOpen(false)}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/12 bg-[#101015] shadow-[0_32px_90px_rgba(0,0,0,0.9)] md:grid-cols-12 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Visual Perks Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden p-7 md:col-span-5 md:flex">
          <img
            src="/images/exp-diamond.jpg"
            alt="Diamond Class Lounge"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/70 to-[#E50914]/20" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F0D57A]">
              <Crown className="h-3 w-3" />
              Legend Diamond Club
            </span>
            <h3 className="mt-4 font-display text-2xl font-extrabold leading-tight text-white">
              Unlock VIP Perks on Every Screening.
            </h3>
          </div>

          <ul className="relative z-10 space-y-3 text-xs text-zinc-200">
            {[
              'Instant 10% OFF all tickets & IMAX screenings',
              '10% OFF signature popcorn & F&B combos',
              '5% bonus credit on every Legend Wallet top-up',
              'Priority access to Advance Ticket premieres',
            ].map((perk) => (
              <li key={perk} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="relative p-6 sm:p-8 md:col-span-7">
          <button
            onClick={() => setAuthModalOpen(false)}
            className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-white/6 text-zinc-400 transition hover:bg-white/12 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-6 flex w-fit rounded-full border border-white/10 bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => {
                setTab('login')
                setMemberError('')
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                tab === 'login' ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup')
                setMemberError('')
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                tab === 'signup' ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Join Free
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('admin')
                setAdminError('')
                setRequires2FA(false)
              }}
              className={`flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                tab === 'admin' ? 'bg-[#D4AF37] text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </button>
          </div>

          <h2 className="font-display text-xl font-bold text-white">
            {tab === 'admin'
              ? requires2FA
                ? 'Two-Factor Verification'
                : 'Protected Staff & Admin Sign-In'
              : tab === 'login'
              ? 'Welcome back to Legend'
              : 'Create your Legend Club Pass'}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {tab === 'admin'
              ? 'Protected by PBKDF2-SHA256 hashing, brute-force lockout, and HMAC signed sessions.'
              : 'Save your e-tickets and automatically apply 10% member discounts at checkout.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {tab === 'admin' ? (
              <>
                {!requires2FA ? (
                  <>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                        Admin Email
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                          type="email"
                          required
                          autoComplete="username"
                          value={adminEmail}
                          onChange={(e) => setAdminEmail(e.target.value)}
                          placeholder="admin@legendcinema.kh"
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                          type="password"
                          required
                          autoComplete="current-password"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="Enter strong admin password"
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300">
                      <Smartphone className="h-3.5 w-3.5 text-[#D4AF37]" />
                      6-Digit Authenticator Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoFocus
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full rounded-xl border border-[#D4AF37]/40 bg-white/[0.04] py-2.5 text-center font-mono text-xl font-bold tracking-[0.4em] text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                )}

                {adminError && (
                  <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {adminError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 w-full rounded-xl bg-[#D4AF37] py-3 text-sm font-extrabold text-black shadow-lg transition hover:bg-[#ebd06d] disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? 'Verifying...'
                    : requires2FA
                    ? 'Verify 2FA & Open Console'
                    : 'Sign In to Admin Console'}
                </button>
              </>
            ) : (
              <>
                {tab === 'signup' && (
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                      <input
                        required
                        maxLength={80}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Sophea Kim"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Phone Number (Cambodia +855)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+855 12 345 678"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                    Email (for E-Ticket receipt)
                  </label>
                  <input
                    type="email"
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
                  />
                </div>

                {memberError && (
                  <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {memberError}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-2 w-full rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(229,9,20,0.4)] transition hover:bg-[#ff1e29] cursor-pointer"
                >
                  {tab === 'login' ? 'Sign In & Activate 10% Off' : 'Create Legend Club Account'}
                </button>
              </>
            )}
          </form>

          {/* Bottom Bar */}
          <div className="mt-5 border-t border-white/8 pt-4">
            {tab === 'admin' ? (
              <p className="text-center text-[11px] text-zinc-500">
                One-click admin bypass is disabled for security. Visit{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalOpen(false)
                    navigate('/admin')
                  }}
                  className="font-semibold text-[#F0D57A] hover:underline cursor-pointer"
                >
                  /admin
                </button>{' '}
                for the full protected staff console.
              </p>
            ) : (
              <button
                type="button"
                onClick={() =>
                  loginMember({
                    name: 'Sophea Kim',
                    email: 'sophea@legendclub.kh',
                    phone: '+855 12 889 420',
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 py-2.5 text-xs font-bold text-[#F0D57A] transition hover:bg-[#D4AF37]/20 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Instant Demo Diamond Member Sign-In (10% OFF)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
