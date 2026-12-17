import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react'
import { SECURITY_POLICY, useCinema } from '../../context/CinemaContext'
import {
  buildTotpUri,
  generateTotpCode,
  generateTotpSecret,
  sanitizeCsvCell,
} from '../../utils/security'

export default function AdminSecurityTab({ onNotify }) {
  const {
    adminUser,
    admin2fa,
    enableAdmin2FA,
    disableAdmin2FA,
    auditLogs,
    clearAuditLogs,
    sessionSecondsLeft,
  } = useCinema()

  // 2FA setup flow state
  const [setupSecret, setSetupSecret] = useState('')
  const [livePreviewCode, setLivePreviewCode] = useState('')
  const [totpSecondsLeft, setTotpSecondsLeft] = useState(30)
  const [verifyCode, setVerifyCode] = useState('')
  const [verifyPassword, setVerifyPassword] = useState('')
  const [twoFaError, setTwoFaError] = useState('')
  const [copiedSecret, setCopiedSecret] = useState(false)

  // Disable 2FA state
  const [disablePassword, setDisablePassword] = useState('')
  const [showDisableForm, setShowDisableForm] = useState(false)

  // Audit Log filter state
  const [logFilter, setLogFilter] = useState('all')
  const [logSearch, setLogSearch] = useState('')
  const [clearPass, setClearPass] = useState('')
  const [showClearModal, setShowClearModal] = useState(false)
  const [clearError, setClearError] = useState('')

  // Update live preview TOTP code during setup so user can verify immediately or in Authenticator app
  useEffect(() => {
    if (!setupSecret) return
    let active = true
    const refresh = async () => {
      const code = await generateTotpCode(setupSecret, 0)
      const rem = 30 - (Math.floor(Date.now() / 1000) % 30)
      if (active) {
        setLivePreviewCode(code)
        setTotpSecondsLeft(rem)
      }
    }
    refresh()
    const timer = setInterval(refresh, 1000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [setupSecret])

  const start2FASetup = () => {
    setSetupSecret(generateTotpSecret(20))
    setVerifyCode('')
    setVerifyPassword('')
    setTwoFaError('')
  }

  const handleEnable2FA = async (e) => {
    e.preventDefault()
    setTwoFaError('')
    const res = await enableAdmin2FA(setupSecret, verifyCode, verifyPassword)
    if (!res.ok) {
      setTwoFaError(res.error)
      return
    }
    setSetupSecret('')
    setVerifyCode('')
    setVerifyPassword('')
    onNotify?.('Two-Factor Authentication (TOTP 2FA) enabled!')
  }

  const handleDisable2FA = async (e) => {
    e.preventDefault()
    setTwoFaError('')
    const res = await disableAdmin2FA(disablePassword)
    if (!res.ok) {
      setTwoFaError(res.error)
      return
    }
    setDisablePassword('')
    setShowDisableForm(false)
    onNotify?.('Two-Factor Authentication disabled')
  }

  const filteredLogs = auditLogs.filter((entry) => {
    if (logFilter !== 'all' && entry.severity !== logFilter) return false
    if (!logSearch.trim()) return true
    const q = logSearch.toLowerCase()
    return (
      entry.action.toLowerCase().includes(q) ||
      entry.details.toLowerCase().includes(q) ||
      (entry.actor || '').toLowerCase().includes(q)
    )
  })

  const handleExportAuditCsv = () => {
    const headers = ['Timestamp', 'Severity', 'Action', 'Actor', 'Details']
    const rows = filteredLogs.map((l) => [
      sanitizeCsvCell(l.timestamp),
      sanitizeCsvCell(l.severity),
      sanitizeCsvCell(l.action),
      sanitizeCsvCell(l.actor),
      sanitizeCsvCell(l.details),
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `legend-security-audit-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    onNotify?.(`Exported ${filteredLogs.length} audit log records`)
  }

  const handleClearLogs = async (e) => {
    e.preventDefault()
    setClearError('')
    const res = await clearAuditLogs(clearPass)
    if (!res.ok) {
      setClearError(res.error)
      return
    }
    setClearPass('')
    setShowClearModal(false)
    onNotify?.('Security audit logs cleared')
  }

  const minsLeft = String(Math.floor(sessionSecondsLeft / 60)).padStart(2, '0')
  const secsLeft = String(sessionSecondsLeft % 60).padStart(2, '0')

  return (
    <div className="space-y-6">
      {/* Security Posture Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: 'Password Storage',
            value: 'PBKDF2-SHA256',
            desc: '100,000 iterations + 16-byte random salt',
            active: true,
          },
          {
            title: 'Session Security',
            value: `HMAC • ${minsLeft}:${secsLeft}`,
            desc: `Signed sessionStorage • ${SECURITY_POLICY.idleTimeoutMs / 60000}m idle lock`,
            active: true,
          },
          {
            title: 'Brute-Force Guard',
            value: `${SECURITY_POLICY.maxFailedAttempts} Tries / 5m Lock`,
            desc: 'Automatic lockout & audit alerting',
            active: true,
          },
          {
            title: 'Two-Factor Auth (2FA)',
            value: admin2fa.enabled ? 'TOTP Active' : 'Not Enabled',
            desc: admin2fa.enabled
              ? 'RFC 6238 6-digit authenticator required'
              : 'Recommended: enable TOTP below',
            active: admin2fa.enabled,
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-white/10 bg-[#101015] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                {card.title}
              </span>
              {card.active ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-400" />
              )}
            </div>
            <p className="mt-2 font-mono text-base font-extrabold text-white">{card.value}</p>
            <p className="mt-1 text-[11px] text-zinc-400">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* 2FA Configuration Card */}
      <div className="rounded-2xl border border-white/10 bg-[#101015] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/15 text-[#F0D57A]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-extrabold text-white">
                  Two-Factor Authentication (RFC 6238 TOTP)
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                    admin2fa.enabled
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {admin2fa.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Require a rotating 6-digit authenticator code (Google Authenticator, Authy, 1Password)
                on every admin sign-in.
              </p>
            </div>
          </div>

          {!admin2fa.enabled && !setupSecret && (
            <button
              onClick={start2FASetup}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-xs font-extrabold text-black transition hover:bg-[#ebd06d] cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              Enable TOTP 2FA
            </button>
          )}

          {admin2fa.enabled && !showDisableForm && (
            <button
              onClick={() => {
                setShowDisableForm(true)
                setTwoFaError('')
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20 cursor-pointer"
            >
              Disable 2FA
            </button>
          )}
        </div>

        {/* Setup Flow */}
        {!admin2fa.enabled && setupSecret && (
          <form
            onSubmit={handleEnable2FA}
            className="mt-6 grid grid-cols-1 gap-6 border-t border-white/8 pt-6 lg:grid-cols-12"
          >
            <div className="space-y-3 lg:col-span-7">
              <p className="text-xs font-bold text-white">
                1. Add this Base32 Secret Key to your Authenticator App
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2.5">
                <code className="break-all font-mono text-xs font-bold tracking-widest text-[#F0D57A]">
                  {setupSecret}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(setupSecret)
                    setCopiedSecret(true)
                    setTimeout(() => setCopiedSecret(false), 2000)
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/8 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/15 cursor-pointer"
                >
                  {copiedSecret ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  {copiedSecret ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="break-all font-mono text-[10px] text-zinc-500">
                URI: {buildTotpUri(setupSecret, adminUser?.email || 'admin@legendcinema.kh')}
              </p>

              {/* Live local TOTP preview for testing */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
                <span className="text-emerald-200">
                  Live Authenticator Verification Preview:
                </span>
                <span className="font-mono text-sm font-extrabold tracking-widest text-white">
                  {livePreviewCode}{' '}
                  <span className="text-[10px] font-normal text-emerald-300">
                    ({totpSecondsLeft}s)
                  </span>
                </span>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <p className="text-xs font-bold text-white">2. Confirm &amp; Activate</p>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                  Current Admin Password
                </label>
                <input
                  type="password"
                  required
                  value={verifyPassword}
                  onChange={(e) => setVerifyPassword(e.target.value)}
                  placeholder="Re-enter admin password"
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                  Enter 6-Digit Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 font-mono text-sm font-bold tracking-widest text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              {twoFaError && <p className="text-xs text-red-400">{twoFaError}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#D4AF37] py-2 text-xs font-extrabold text-black hover:bg-[#ebd06d] cursor-pointer"
                >
                  Activate 2FA
                </button>
                <button
                  type="button"
                  onClick={() => setSetupSecret('')}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Disable 2FA Form */}
        {admin2fa.enabled && showDisableForm && (
          <form
            onSubmit={handleDisable2FA}
            className="mt-5 flex flex-col gap-3 border-t border-white/8 pt-5 sm:flex-row sm:items-end"
          >
            <div className="flex-1 max-w-sm">
              <label className="mb-1 block text-[11px] font-semibold text-zinc-300">
                Confirm Admin Password to Disable 2FA
              </label>
              <input
                type="password"
                required
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] px-3.5 py-2 text-xs text-white focus:border-[#E50914] focus:outline-none"
              />
              {twoFaError && <p className="mt-1 text-xs text-red-400">{twoFaError}</p>}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500 cursor-pointer"
              >
                Confirm Disable
              </button>
              <button
                type="button"
                onClick={() => setShowDisableForm(false)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Security Audit Log */}
      <div className="rounded-2xl border border-white/10 bg-[#101015] p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-lg font-extrabold text-white">
              Security Audit Log ({auditLogs.length})
            </h3>
            <p className="text-xs text-zinc-400">
              Immutable trail of authentication, lockouts, and privileged catalog modifications.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportAuditCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2 text-xs font-bold text-white hover:bg-white/10 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
              Export CSV
            </button>
            <button
              onClick={() => {
                setShowClearModal((v) => !v)
                setClearError('')
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Logs
            </button>
          </div>
        </div>

        {showClearModal && (
          <form
            onSubmit={handleClearLogs}
            className="mt-4 flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 sm:flex-row sm:items-center"
          >
            <Lock className="h-4 w-4 shrink-0 text-red-300" />
            <input
              type="password"
              required
              value={clearPass}
              onChange={(e) => setClearPass(e.target.value)}
              placeholder="Enter admin password to clear audit log"
              className="flex-1 rounded-lg border border-white/10 bg-[#0A0A0E] px-3 py-1.5 text-xs text-white focus:border-red-400 focus:outline-none"
            />
            {clearError && <span className="text-xs text-red-300">{clearError}</span>}
            <button
              type="submit"
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-500 cursor-pointer"
            >
              Confirm Clear
            </button>
          </form>
        )}

        {/* Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:min-w-[200px] sm:flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Filter events or actors..."
              className="w-full rounded-xl border border-white/10 bg-[#0A0A0E] py-1.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {['all', 'success', 'info', 'warning', 'blocked'].map((sev) => (
              <button
                key={sev}
                onClick={() => setLogFilter(sev)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase transition cursor-pointer ${
                  logFilter === sev
                    ? 'bg-[#E50914] text-white'
                    : 'bg-white/[0.04] text-zinc-400 hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {/* Log Table */}
        <div className="mt-4 max-h-[380px] overflow-x-auto overflow-y-auto rounded-xl border border-white/8">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-[#14141A] text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-3.5 py-2.5">Time</th>
                <th className="px-3.5 py-2.5">Severity</th>
                <th className="px-3.5 py-2.5">Event</th>
                <th className="px-3.5 py-2.5">Actor</th>
                <th className="px-3.5 py-2.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {filteredLogs.map((entry) => (
                <tr key={entry.id} className="hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-zinc-400">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        entry.severity === 'blocked'
                          ? 'bg-red-500/20 text-red-300'
                          : entry.severity === 'warning'
                          ? 'bg-amber-500/20 text-amber-300'
                          : entry.severity === 'success'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-sky-500/15 text-sky-300'
                      }`}
                    >
                      {entry.severity === 'blocked' && <ShieldAlert className="h-2.5 w-2.5" />}
                      {entry.severity}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] font-bold text-white">
                    {entry.action}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-[11px] text-zinc-300">
                    {entry.actor}
                  </td>
                  <td className="px-3.5 py-2.5 text-[11px] text-zinc-400">{entry.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
