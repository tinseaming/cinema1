import { useState } from 'react'
import { Check, Download, KeyRound, Lock, RotateCcw, ShieldCheck, X } from 'lucide-react'
import { useCinema } from '../../context/CinemaContext'
import { evaluatePasswordStrength } from '../../utils/security'

export default function AdminSettingsTab({ onNotify }) {
  const {
    adminUser,
    updateAdminPassword,
    resetDemoData,
    movies,
    cinemas,
    fnbItems,
    promotions,
    allBookings,
  } = useCinema()

  const [currentPass, setCurrentPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [passError, setPassError] = useState('')
  const [savingPass, setSavingPass] = useState(false)

  // Re-auth reset state
  const [resetOpen, setResetOpen] = useState(false)
  const [resetPass, setResetPass] = useState('')
  const [resetError, setResetError] = useState('')

  const strength = evaluatePasswordStrength(newPass)

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setPassError('')
    if (!currentPass) {
      setPassError('Please enter your current password.')
      return
    }
    if (!strength.valid) {
      setPassError('Password must meet all 5 security requirements below.')
      return
    }
    if (newPass !== confirmPass) {
      setPassError('New passwords do not match.')
      return
    }

    setSavingPass(true)
    try {
      const res = await updateAdminPassword(currentPass, newPass)
      if (!res.ok) {
        setPassError(res.error || 'Could not update password.')
        return
      }
      setCurrentPass('')
      setNewPass('')
      setConfirmPass('')
      onNotify?.('Admin password re-hashed with PBKDF2-SHA256')
    } finally {
      setSavingPass(false)
    }
  }

  const handleExportBackup = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      movies,
      cinemas,
      fnbItems,
      promotions,
      bookings: allBookings,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `legend-cinema-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    onNotify?.('Exported full cinema database backup (JSON)')
  }

  const handleConfirmReset = async (e) => {
    e.preventDefault()
    setResetError('')
    const res = await resetDemoData(resetPass)
    if (!res.ok) {
      setResetError(res.error || 'Verification failed.')
      return
    }
    setResetPass('')
    setResetOpen(false)
    onNotify?.('Restored all cinema data to factory defaults')
  }

  const barColors = [
    'bg-zinc-700',
    'bg-red-500',
    'bg-red-500',
    'bg-amber-400',
    'bg-sky-400',
    'bg-emerald-400',
  ]

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Admin Account & Strong Password Update */}
      <div className="rounded-2xl border border-white/10 bg-[#101015] p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#F0D57A]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-extrabold text-white">
              {adminUser?.name || 'Super Admin'}
            </h3>
            <p className="text-xs text-zinc-400">
              {adminUser?.email} • {adminUser?.role || 'Super Admin'}
            </p>
          </div>
        </div>

        <form
          onSubmit={handlePasswordChange}
          className="mt-6 space-y-3.5 border-t border-white/8 pt-5"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            Update Admin Password (Re-Authentication Required)
          </p>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
              Current Password *
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              placeholder="Verify current password"
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
              New Strong Password *
            </label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Min 10 chars, upper, lower, number, symbol"
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
            />

            {/* Strength Meter */}
            {newPass.length > 0 && (
              <div className="mt-2 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Password Strength</span>
                  <span className="font-bold text-zinc-200">{strength.label}</span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= idx ? barColors[strength.score] : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 text-[10px] text-zinc-400">
                  {[
                    { ok: strength.checks.minLength, text: '10+ characters' },
                    { ok: strength.checks.hasUpper, text: 'Uppercase (A-Z)' },
                    { ok: strength.checks.hasLower, text: 'Lowercase (a-z)' },
                    { ok: strength.checks.hasNumber, text: 'Number (0-9)' },
                    { ok: strength.checks.hasSymbol, text: 'Special symbol (!@#)' },
                  ].map((rule) => (
                    <span
                      key={rule.text}
                      className={`flex items-center gap-1 ${
                        rule.ok ? 'text-emerald-400' : 'text-zinc-500'
                      }`}
                    >
                      {rule.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                      {rule.text}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
              Confirm New Password *
            </label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
            />
          </div>

          {passError && <p className="text-xs text-red-400">{passError}</p>}

          <button
            type="submit"
            disabled={savingPass}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#ff1e29] disabled:opacity-50 cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            {savingPass ? 'Hashing Password...' : 'Save Strong Password'}
          </button>
        </form>
      </div>

      {/* Data Backup & Protected Reset */}
      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#101015] p-6">
        <div>
          <h3 className="font-display text-lg font-extrabold text-white">Data Management</h3>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            All admin edits are sanitized against XSS &amp; URL injection before saving and synced
            live to the Legend Cinema storefront.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-white/8 bg-[#0A0A0E] p-3">
              <p className="text-zinc-500">Movies</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-white">{movies.length}</p>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#0A0A0E] p-3">
              <p className="text-zinc-500">Branches</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-white">{cinemas.length}</p>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#0A0A0E] p-3">
              <p className="text-zinc-500">F&amp;B Items</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-white">
                {fnbItems.length}
              </p>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#0A0A0E] p-3">
              <p className="text-zinc-500">Bookings</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-white">
                {allBookings.length}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-white/8 pt-5">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleExportBackup}
              className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
              Export JSON Backup
            </button>

            <button
              onClick={() => {
                setResetOpen((v) => !v)
                setResetError('')
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-300 hover:bg-red-500/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>

          {resetOpen && (
            <form
              onSubmit={handleConfirmReset}
              className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 space-y-2.5"
            >
              <p className="flex items-center gap-1.5 text-xs font-bold text-red-200">
                <Lock className="h-3.5 w-3.5" /> Re-enter Admin Password to Confirm Reset
              </p>
              <input
                type="password"
                required
                value={resetPass}
                onChange={(e) => setResetPass(e.target.value)}
                placeholder="Current admin password"
                className="w-full rounded-lg border border-white/10 bg-[#0A0A0E] px-3 py-2 text-xs text-white focus:border-red-400 focus:outline-none"
              />
              {resetError && <p className="text-xs text-red-300">{resetError}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-500 cursor-pointer"
                >
                  Confirm Factory Reset
                </button>
                <button
                  type="button"
                  onClick={() => setResetOpen(false)}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
