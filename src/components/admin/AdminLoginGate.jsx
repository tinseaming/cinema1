import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { DEFAULT_ADMIN_ACCOUNT, useCinema } from '../../context/CinemaContext'
import { BrandLogo } from '../Navbar'

export default function AdminLoginGate() {
  const { loginAdmin, lockoutState } = useCinema()
  const [email, setEmail] = useState(DEFAULT_ADMIN_ACCOUNT.email)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [requires2FA, setRequires2FA] = useState(false)
  const [totpCode, setTotpCode] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [lockSeconds, setLockSeconds] = useState(0)

  // Live brute-force lockout countdown
  useEffect(() => {
    const tick = () => {
      if (lockoutState?.lockedUntil && Date.now() < lockoutState.lockedUntil) {
        setLockSeconds(Math.ceil((lockoutState.lockedUntil - Date.now()) / 1000))
      } else {
        setLockSeconds(0)
      }
    }
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [lockoutState])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (lockSeconds > 0 || submitting) return
    setSubmitting(true)
    setError('')
    try {
      const res = await loginAdmin({
        email,
        password,
        totpCode: requires2FA ? totpCode : '',
      })
      if (!res.ok) {
        if (res.requires2FA) {
          setRequires2FA(true)
          if (res.error) setError(res.error)
        } else {
          setError(res.error || 'Authentication failed.')
        }
      }
    } finally {
      setSubmitting(false)
    }
  }

  const lockMins = String(Math.floor(lockSeconds / 60)).padStart(2, '0')
  const lockRemSecs = String(lockSeconds % 60).padStart(2, '0')

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070709] px-4 py-12">
      <div className="pointer-events-none absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-[#E50914]/15 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full bg-[#D4AF37]/12 blur-[130px]" />

      <div className="relative w-full max-w-md animate-fade-up">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
            <ShieldCheck className="h-3 w-3" />
            Protected Console
          </span>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#101015]/95 p-7 shadow-[0_32px_90px_rgba(0,0,0,0.88)] backdrop-blur-xl sm:p-8">
          <div className="flex justify-center">
            <BrandLogo />
          </div>

          <div className="mt-6 text-center">
            <h1 className="font-display text-2xl font-extrabold text-white">
              {requires2FA ? 'Two-Factor Verification' : 'Cinema Admin Console'}
            </h1>
            <p className="mt-1.5 text-xs text-zinc-400">
              {requires2FA
                ? 'Enter the 6-digit TOTP code from your authenticator app to continue.'
                : 'Authenticated staff access protected by PBKDF2-SHA256 & signed sessions.'}
            </p>
          </div>

          {lockSeconds > 0 && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/40 bg-red-500/15 p-3.5 text-xs text-red-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div>
                <p className="font-bold text-red-300">Account Temporarily Locked</p>
                <p className="mt-0.5 text-[11px] text-red-200/80">
                  Too many failed login attempts. Try again in{' '}
                  <span className="font-mono font-bold text-white">
                    {lockMins}:{lockRemSecs}
                  </span>
                  .
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {!requires2FA ? (
              <>
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-zinc-300">
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="email"
                      required
                      autoComplete="username"
                      disabled={lockSeconds > 0}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@legendcinema.kh"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 disabled:opacity-50 focus:border-[#E50914] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-zinc-300">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      disabled={lockSeconds > 0}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-10 text-sm text-white placeholder-zinc-500 disabled:opacity-50 focus:border-[#E50914] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300">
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
                  className="w-full rounded-xl border border-[#D4AF37]/40 bg-white/[0.04] py-3 text-center font-mono text-2xl font-bold tracking-[0.45em] text-white placeholder-zinc-600 focus:border-[#D4AF37] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setRequires2FA(false)
                    setTotpCode('')
                    setError('')
                  }}
                  className="mt-2 text-[11px] font-semibold text-zinc-400 hover:text-white cursor-pointer"
                >
                  ← Use a different account
                </button>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={lockSeconds > 0 || submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(229,9,20,0.4)] transition hover:bg-[#ff1e29] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
              {submitting
                ? 'Verifying Cryptography...'
                : requires2FA
                ? 'Verify 2FA & Enter Console'
                : 'Sign In Securely'}
            </button>
          </form>

          {/* Security Indicators */}
          <div className="mt-6 border-t border-white/8 pt-5">
            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-semibold text-zinc-400">
              <div className="rounded-lg border border-white/6 bg-white/[0.02] px-2 py-1.5">
                PBKDF2-SHA256
              </div>
              <div className="rounded-lg border border-white/6 bg-white/[0.02] px-2 py-1.5">
                HMAC Session
              </div>
              <div className="rounded-lg border border-white/6 bg-white/[0.02] px-2 py-1.5">
                5-Try Lockout
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-white/8 bg-white/[0.02] p-3 text-center text-[11px] text-zinc-400">
              <p className="font-semibold text-zinc-300">Initial Setup Credentials</p>
              <p className="mt-1 font-mono text-[11px] text-zinc-300">
                {DEFAULT_ADMIN_ACCOUNT.email}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#F0D57A]">
                {DEFAULT_ADMIN_ACCOUNT.bootstrapPassword}
              </p>
              <p className="mt-1 text-[10px] text-zinc-500">
                Stored salted &amp; hashed. Change password &amp; enable 2FA in Security settings.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
