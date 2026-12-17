import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  CINEMAS as DEFAULT_CINEMAS,
  FNB_ITEMS as DEFAULT_FNB_ITEMS,
  MOVIES as DEFAULT_MOVIES,
  PROMOTIONS as DEFAULT_PROMOTIONS,
} from '../data/cinemaData'
import {
  evaluatePasswordStrength,
  generateRandomHex,
  hashPassword,
  sanitizeImageUrl,
  sanitizeText,
  signPayload,
  verifyPassword,
  verifySignedSession,
  verifyTotpCode,
} from '../utils/security'

const CinemaContext = createContext(null)

const STORAGE_KEYS = {
  tickets: 'legend_cinema_tickets_v2',
  user: 'legend_cinema_user_v1',
  adminCred: 'legend_cinema_admin_cred_v2',
  admin2fa: 'legend_cinema_admin_2fa_v1',
  adminLockout: 'legend_cinema_admin_lockout_v1',
  auditLogs: 'legend_cinema_audit_v1',
  movies: 'legend_cinema_movies_v1',
  cinemas: 'legend_cinema_cinemas_v1',
  fnb: 'legend_cinema_fnb_v1',
  promotions: 'legend_cinema_promotions_v1',
}

const SESSION_KEYS = {
  adminSession: 'legend_cinema_admin_session_v2',
  signingKey: 'legend_cinema_session_key_v2',
}

// Security Policy Constants
export const SECURITY_POLICY = {
  maxFailedAttempts: 5,
  lockoutDurationMs: 5 * 60 * 1000, // 5 minutes
  idleTimeoutMs: 15 * 60 * 1000, // 15 minutes inactivity auto-lock
  sessionAbsoluteMs: 30 * 60 * 1000, // 30 minutes max session lifetime
  minPasswordLength: 10,
}

export const DEFAULT_ADMIN_ACCOUNT = {
  email: 'admin@legendcinema.kh',
  name: 'Rithy Sok (Admin)',
  role: 'Super Admin',
  // Used only once to bootstrap the salted PBKDF2-SHA256 hash in storage
  bootstrapPassword: 'Legend@Admin2026!',
}

function createInitialDemoBookings() {
  const now = Date.now()
  return [
    {
      type: 'movie',
      status: 'upcoming',
      isDemoSeed: true,
      bookingCode: 'LGD-84K2P9',
      movieId: 'eclipse-horizon',
      title: 'Eclipse Horizon',
      poster: '/images/poster-eclipse.jpg',
      cinemaName: 'Legend 271 Mega Mall',
      hallName: 'IMAX Laser Hall 2',
      format: 'IMAX',
      dateLabel: 'Today, 17 Dec',
      time: '6:30 PM',
      seats: ['F6', 'F7'],
      fnbItems: [{ id: 'combo-signature', name: 'Legend Signature Duo', price: 7.5, qty: 1 }],
      total: 29.5,
      paymentMethod: 'ABA PayWay QR',
      guestName: 'Dara Sok',
      createdAt: new Date(now - 1000 * 60 * 35).toISOString(),
    },
    {
      type: 'movie',
      status: 'completed',
      isDemoSeed: true,
      bookingCode: 'LGD-51M9Q4',
      movieId: 'dune-dynasty',
      title: 'Sands of Dynasty',
      poster: '/images/poster-dynasty.jpg',
      cinemaName: 'Fable by Legend',
      hallName: 'Diamond Lounge 1',
      format: 'Diamond Class',
      dateLabel: 'Today, 17 Dec',
      time: '1:00 PM',
      seats: ['B3', 'B4'],
      fnbItems: [{ id: 'combo-diamond-truffle', name: 'Diamond Truffle Feast', price: 9.5, qty: 1 }],
      total: 37.5,
      paymentMethod: 'Legend Wallet',
      guestName: 'Sreyneang Pov',
      createdAt: new Date(now - 1000 * 60 * 145).toISOString(),
    },
    {
      type: 'movie',
      status: 'upcoming',
      isDemoSeed: true,
      bookingCode: 'LGD-29R7X2',
      movieId: 'apex-zero',
      title: 'Apex Zero: Redline',
      poster: '/images/poster-apex.jpg',
      cinemaName: 'Legend Olympia',
      hallName: '4DX Motion Hall 4',
      format: '4DX',
      dateLabel: 'Today, 17 Dec',
      time: '7:15 PM',
      seats: ['E5', 'E6', 'E7'],
      fnbItems: [],
      total: 34.5,
      paymentMethod: 'KHQR',
      guestName: 'Vannak Lim',
      createdAt: new Date(now - 1000 * 60 * 220).toISOString(),
    },
    {
      type: 'fnb',
      status: 'completed',
      isDemoSeed: true,
      bookingCode: 'FNB-92C4T8',
      title: 'Express F&B Pickup',
      poster: '/images/fnb-combo.jpg',
      cinemaName: 'Legend Eden Garden',
      dateLabel: 'Today, 17 Dec',
      fnbItems: [
        { id: 'combo-eclipse-collector', name: 'Eclipse Collector Tin Set', price: 12.0, qty: 1 },
        { id: 'drink-yuzu-fizz', name: 'Sparkling Yuzu Berry Fizz', price: 3.5, qty: 2 },
      ],
      total: 19.0,
      paymentMethod: 'ABA PayWay QR',
      guestName: 'Bopha Chann',
      createdAt: new Date(now - 1000 * 60 * 310).toISOString(),
    },
  ]
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return typeof fallback === 'function' ? fallback() : fallback
    return JSON.parse(raw)
  } catch {
    return typeof fallback === 'function' ? fallback() : fallback
  }
}

function getOrCreateSigningKey() {
  try {
    let key = sessionStorage.getItem(SESSION_KEYS.signingKey)
    if (!key) {
      key = generateRandomHex(32)
      sessionStorage.setItem(SESSION_KEYS.signingKey, key)
    }
    return key
  } catch {
    return generateRandomHex(32)
  }
}

export function CinemaProvider({ children }) {
  const [selectedCinema, setSelectedCinema] = useState('ALL')
  const [language, setLanguage] = useState('EN')
  const [searchOpen, setSearchOpen] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [trailerMovie, setTrailerMovie] = useState(null)

  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.user, null))

  // Hardened Admin Auth State
  const [adminUser, setAdminUser] = useState(null)
  const [adminReady, setAdminReady] = useState(false)
  const [adminCredRecord, setAdminCredRecord] = useState(() =>
    readStorage(STORAGE_KEYS.adminCred, null)
  )
  const [admin2fa, setAdmin2fa] = useState(() =>
    readStorage(STORAGE_KEYS.admin2fa, { enabled: false, secret: null, enabledAt: null })
  )
  const [lockoutState, setLockoutState] = useState(() =>
    readStorage(STORAGE_KEYS.adminLockout, { failedAttempts: 0, lockedUntil: 0 })
  )
  const [auditLogs, setAuditLogs] = useState(() =>
    readStorage(STORAGE_KEYS.auditLogs, [
      {
        id: 'audit-init',
        timestamp: new Date().toISOString(),
        action: 'SECURITY_INIT',
        severity: 'info',
        actor: 'System',
        details: 'PBKDF2-SHA256 hashing, HMAC signed sessions, and CSP initialized.',
      },
    ])
  )
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState(0)
  const lastActivityRef = useRef(Date.now())

  // Catalog & Bookings State
  const [movies, setMovies] = useState(() => readStorage(STORAGE_KEYS.movies, DEFAULT_MOVIES))
  const [cinemas, setCinemas] = useState(() => readStorage(STORAGE_KEYS.cinemas, DEFAULT_CINEMAS))
  const [fnbItems, setFnbItems] = useState(() => readStorage(STORAGE_KEYS.fnb, DEFAULT_FNB_ITEMS))
  const [promotions, setPromotions] = useState(() =>
    readStorage(STORAGE_KEYS.promotions, DEFAULT_PROMOTIONS)
  )
  const [allBookings, setAllBookings] = useState(() => {
    const v2 = readStorage(STORAGE_KEYS.tickets, null)
    if (v2 !== null) return v2
    const legacy = readStorage('legend_cinema_tickets_v1', [])
    return [...legacy, ...createInitialDemoBookings()]
  })

  // Audit logger
  const logAudit = useCallback((action, details, severity = 'info', actorOverride = null) => {
    setAuditLogs((prev) => {
      const entry = {
        id: `aud-${Date.now().toString(36)}-${generateRandomHex(3)}`,
        timestamp: new Date().toISOString(),
        action,
        severity,
        actor: actorOverride || 'Admin',
        details: sanitizeText(details, 260),
      }
      return [entry, ...prev].slice(0, 200)
    })
  }, [])

  // Bootstrap salted PBKDF2 password hash & purge any legacy plaintext password storage
  useEffect(() => {
    let active = true
    async function initSecurity() {
      try {
        // Purge insecure legacy keys if present
        localStorage.removeItem('legend_cinema_admin_pass_v1')
        localStorage.removeItem('legend_cinema_admin_v1')

        // Ensure PBKDF2 credential record exists
        let cred = readStorage(STORAGE_KEYS.adminCred, null)
        if (!cred || !cred.hash || !cred.salt) {
          const hashed = await hashPassword(DEFAULT_ADMIN_ACCOUNT.bootstrapPassword)
          cred = {
            email: DEFAULT_ADMIN_ACCOUNT.email,
            name: DEFAULT_ADMIN_ACCOUNT.name,
            role: DEFAULT_ADMIN_ACCOUNT.role,
            ...hashed,
            updatedAt: new Date().toISOString(),
          }
          localStorage.setItem(STORAGE_KEYS.adminCred, JSON.stringify(cred))
        }
        if (active) setAdminCredRecord(cred)

        // Verify signed admin session from sessionStorage
        const rawSession = sessionStorage.getItem(SESSION_KEYS.adminSession)
        const signingKey = sessionStorage.getItem(SESSION_KEYS.signingKey)
        if (rawSession && signingKey) {
          const envelope = JSON.parse(rawSession)
          const valid = await verifySignedSession(envelope, signingKey)
          if (valid && active) {
            setAdminUser(envelope.payload)
            lastActivityRef.current = Date.now()
          } else {
            sessionStorage.removeItem(SESSION_KEYS.adminSession)
          }
        }
      } catch {
        sessionStorage.removeItem(SESSION_KEYS.adminSession)
      } finally {
        if (active) setAdminReady(true)
      }
    }
    initSecurity()
    return () => {
      active = false
    }
  }, [])

  // Persist non-secret data
  useEffect(() => {
    try {
      if (user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user))
      else localStorage.removeItem(STORAGE_KEYS.user)
    } catch {
      // ignore
    }
  }, [user])

  useEffect(() => {
    try {
      if (adminCredRecord) {
        localStorage.setItem(STORAGE_KEYS.adminCred, JSON.stringify(adminCredRecord))
      }
    } catch {
      // ignore
    }
  }, [adminCredRecord])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.admin2fa, JSON.stringify(admin2fa))
    } catch {
      // ignore
    }
  }, [admin2fa])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.adminLockout, JSON.stringify(lockoutState))
    } catch {
      // ignore
    }
  }, [lockoutState])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.auditLogs, JSON.stringify(auditLogs))
    } catch {
      // ignore
    }
  }, [auditLogs])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.movies, JSON.stringify(movies))
    } catch {
      // ignore
    }
  }, [movies])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cinemas, JSON.stringify(cinemas))
    } catch {
      // ignore
    }
  }, [cinemas])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.fnb, JSON.stringify(fnbItems))
    } catch {
      // ignore
    }
  }, [fnbItems])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.promotions, JSON.stringify(promotions))
    } catch {
      // ignore
    }
  }, [promotions])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(allBookings))
    } catch {
      // ignore
    }
  }, [allBookings])

  // Logout Admin helper
  const logoutAdmin = useCallback(
    (reason = 'Manual sign-out') => {
      const actor = adminUser?.email || 'Admin'
      setAdminUser(null)
      setSessionSecondsLeft(0)
      try {
        sessionStorage.removeItem(SESSION_KEYS.adminSession)
        sessionStorage.removeItem(SESSION_KEYS.signingKey)
      } catch {
        // ignore
      }
      logAudit(
        reason.includes('timeout') ? 'SESSION_TIMEOUT' : 'ADMIN_LOGOUT',
        `Admin session ended (${reason}).`,
        reason.includes('timeout') ? 'warning' : 'info',
        actor
      )
    },
    [adminUser, logAudit]
  )

  // Activity listener & Auto-Lock timer while admin is authenticated
  useEffect(() => {
    if (!adminUser) {
      setSessionSecondsLeft(0)
      return
    }

    const touchActivity = () => {
      lastActivityRef.current = Date.now()
    }
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach((ev) => window.addEventListener(ev, touchActivity, { passive: true }))

    const checkSession = () => {
      const now = Date.now()
      const absRemaining = (adminUser.expiresAt || now) - now
      const idleRemaining =
        SECURITY_POLICY.idleTimeoutMs - (now - lastActivityRef.current)
      const remainingMs = Math.min(absRemaining, idleRemaining)

      if (remainingMs <= 0) {
        const reason =
          absRemaining <= 0
            ? 'Maximum 30m session lifetime timeout'
            : 'Inactivity 15m auto-lock timeout'
        logoutAdmin(reason)
      } else {
        setSessionSecondsLeft(Math.ceil(remainingMs / 1000))
      }
    }

    checkSession()
    const timer = setInterval(checkSession, 1000)

    return () => {
      clearInterval(timer)
      events.forEach((ev) => window.removeEventListener(ev, touchActivity))
    }
  }, [adminUser, logoutAdmin])

  // Customer-visible tickets
  const tickets = useMemo(() => allBookings.filter((t) => !t.isDemoSeed), [allBookings])
  const upcomingCount = useMemo(
    () => tickets.filter((t) => t.status === 'upcoming').length,
    [tickets]
  )

  const promoCodesMap = useMemo(() => {
    const map = {}
    for (const p of promotions) {
      if (p.code) {
        map[p.code.trim().toUpperCase()] = {
          percent: Number(p.discountPercent) || 10,
          label: p.title,
        }
      }
    }
    return map
  }, [promotions])

  // ============================================================
  // HARDENED ADMIN AUTHENTICATION
  // ============================================================
  const loginAdmin = async ({ email, password, totpCode = '' }) => {
    const now = Date.now()

    // 1. Check Brute-Force Lockout
    if (lockoutState.lockedUntil && now < lockoutState.lockedUntil) {
      const secs = Math.ceil((lockoutState.lockedUntil - now) / 1000)
      logAudit(
        'LOGIN_BLOCKED',
        `Login attempt rejected during active lockout (${secs}s remaining).`,
        'blocked',
        sanitizeText(email, 80) || 'Unknown'
      )
      return {
        ok: false,
        locked: true,
        lockoutSeconds: secs,
        error: `Too many failed attempts. Account locked for ${Math.ceil(secs / 60)} min.`,
      }
    }

    const cleanEmail = sanitizeText(email, 120).toLowerCase()
    const expectedEmail = (adminCredRecord?.email || DEFAULT_ADMIN_ACCOUNT.email).toLowerCase()
    const emailMatches = cleanEmail === expectedEmail
    const passwordMatches = emailMatches && (await verifyPassword(password, adminCredRecord))

    if (!emailMatches || !passwordMatches) {
      const nextAttempts = (lockoutState.failedAttempts || 0) + 1
      const isNowLocked = nextAttempts >= SECURITY_POLICY.maxFailedAttempts
      const nextLockState = {
        failedAttempts: isNowLocked ? 0 : nextAttempts,
        lockedUntil: isNowLocked ? now + SECURITY_POLICY.lockoutDurationMs : 0,
      }
      setLockoutState(nextLockState)

      if (isNowLocked) {
        logAudit(
          'ACCOUNT_LOCKED',
          `5 consecutive failed login attempts for ${cleanEmail || 'unknown'}. Locked for 5 minutes.`,
          'blocked',
          cleanEmail || 'Unknown'
        )
        return {
          ok: false,
          locked: true,
          lockoutSeconds: SECURITY_POLICY.lockoutDurationMs / 1000,
          error: 'Maximum failed attempts reached. Admin sign-in locked for 5 minutes.',
        }
      }

      const remaining = SECURITY_POLICY.maxFailedAttempts - nextAttempts
      logAudit(
        'LOGIN_FAILED',
        `Invalid credentials for ${cleanEmail || 'unknown'} (${remaining} attempt(s) left).`,
        'warning',
        cleanEmail || 'Unknown'
      )
      return {
        ok: false,
        remainingAttempts: remaining,
        error: `Invalid email or password. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before lockout.`,
      }
    }

    // 2. Verify TOTP 2FA if enabled
    if (admin2fa.enabled && admin2fa.secret) {
      if (!totpCode.trim()) {
        return {
          ok: false,
          requires2FA: true,
          error: '',
        }
      }
      const validTotp = await verifyTotpCode(admin2fa.secret, totpCode)
      if (!validTotp) {
        logAudit(
          '2FA_FAILED',
          `Invalid 6-digit authenticator code for ${cleanEmail}.`,
          'warning',
          cleanEmail
        )
        return {
          ok: false,
          requires2FA: true,
          error: 'Invalid 6-digit verification code. Check your authenticator app and try again.',
        }
      }
    }

    // 3. Issue HMAC-SHA256 signed ephemeral session in sessionStorage
    const issuedAt = Date.now()
    const payload = {
      sessionId: generateRandomHex(12),
      email: adminCredRecord.email,
      name: adminCredRecord.name,
      role: adminCredRecord.role,
      twoFactorVerified: Boolean(admin2fa.enabled),
      issuedAt,
      expiresAt: issuedAt + SECURITY_POLICY.sessionAbsoluteMs,
    }
    const signingKey = getOrCreateSigningKey()
    const signature = await signPayload(payload, signingKey)

    try {
      sessionStorage.setItem(
        SESSION_KEYS.adminSession,
        JSON.stringify({ payload, signature })
      )
    } catch {
      // ignore
    }

    setLockoutState({ failedAttempts: 0, lockedUntil: 0 })
    lastActivityRef.current = issuedAt
    setAdminUser(payload)
    setAuthModalOpen(false)
    logAudit(
      'ADMIN_LOGIN',
      `Signed in with PBKDF2-SHA256${admin2fa.enabled ? ' + TOTP 2FA' : ''} (session #${payload.sessionId.slice(0, 6)}).`,
      'success',
      payload.email
    )
    return { ok: true }
  }

  const updateAdminPassword = async (currentPassword, newPassword) => {
    if (!adminUser) return { ok: false, error: 'Unauthorized.' }
    const currentValid = await verifyPassword(currentPassword, adminCredRecord)
    if (!currentValid) {
      logAudit('PASSWORD_CHANGE_DENIED', 'Incorrect current password provided.', 'warning', adminUser.email)
      return { ok: false, error: 'Current password is incorrect.' }
    }
    const strength = evaluatePasswordStrength(newPassword)
    if (!strength.valid) {
      return {
        ok: false,
        error: 'New password must be 10+ characters with uppercase, lowercase, number, and symbol.',
      }
    }
    const hashed = await hashPassword(newPassword)
    setAdminCredRecord((prev) => ({
      ...prev,
      ...hashed,
      updatedAt: new Date().toISOString(),
    }))
    logAudit('PASSWORD_CHANGED', 'Admin password updated and re-hashed with PBKDF2-SHA256.', 'success', adminUser.email)
    return { ok: true }
  }

  const enableAdmin2FA = async (secret, code, currentPassword) => {
    if (!adminUser) return { ok: false, error: 'Unauthorized.' }
    const currentValid = await verifyPassword(currentPassword, adminCredRecord)
    if (!currentValid) {
      return { ok: false, error: 'Current password verification failed.' }
    }
    const codeValid = await verifyTotpCode(secret, code)
    if (!codeValid) {
      return { ok: false, error: 'The 6-digit code does not match. Please try again.' }
    }
    setAdmin2fa({
      enabled: true,
      secret,
      enabledAt: new Date().toISOString(),
    })
    logAudit('2FA_ENABLED', 'RFC 6238 TOTP Two-Factor Authentication enabled.', 'success', adminUser.email)
    return { ok: true }
  }

  const disableAdmin2FA = async (currentPassword) => {
    if (!adminUser) return { ok: false, error: 'Unauthorized.' }
    const currentValid = await verifyPassword(currentPassword, adminCredRecord)
    if (!currentValid) {
      return { ok: false, error: 'Current password verification failed.' }
    }
    setAdmin2fa({ enabled: false, secret: null, enabledAt: null })
    logAudit('2FA_DISABLED', 'Two-Factor Authentication disabled by admin.', 'warning', adminUser.email)
    return { ok: true }
  }

  // ============================================================
  // SANITIZED TICKET & CATALOG CRUD ACTIONS
  // ============================================================
  const addTicket = (ticket) => {
    const clean = {
      ...ticket,
      title: sanitizeText(ticket.title, 120),
      guestName: sanitizeText(ticket.guestName || 'Guest Patron', 80),
      cinemaName: sanitizeText(ticket.cinemaName, 100),
      poster: sanitizeImageUrl(ticket.poster, '/images/fnb-combo.jpg'),
      isDemoSeed: false,
    }
    setAllBookings((prev) => [clean, ...prev])
  }

  const cancelTicket = (bookingCode) => {
    setAllBookings((prev) =>
      prev.map((t) => (t.bookingCode === bookingCode ? { ...t, status: 'cancelled' } : t))
    )
  }

  const updateTicketStatus = (bookingCode, status) => {
    if (!['upcoming', 'completed', 'cancelled'].includes(status)) return
    setAllBookings((prev) =>
      prev.map((t) => (t.bookingCode === bookingCode ? { ...t, status } : t))
    )
    if (adminUser) {
      logAudit('BOOKING_STATUS', `Booking #${bookingCode} set to "${status}".`, 'info', adminUser.email)
    }
  }

  const deleteTicket = (bookingCode) => {
    setAllBookings((prev) => prev.filter((t) => t.bookingCode !== bookingCode))
    if (adminUser) {
      logAudit('BOOKING_DELETED', `Permanently removed booking #${bookingCode}.`, 'warning', adminUser.email)
    }
  }

  const sanitizeMoviePayload = (movie) => ({
    ...movie,
    title: sanitizeText(movie.title, 120),
    tagline: sanitizeText(movie.tagline, 180),
    director: sanitizeText(movie.director, 80),
    releaseDate: sanitizeText(movie.releaseDate, 40),
    duration: sanitizeText(movie.duration, 24),
    synopsis: sanitizeText(movie.synopsis, 1200),
    poster: sanitizeImageUrl(movie.poster, '/images/poster-eclipse.jpg'),
    backdrop: sanitizeImageUrl(movie.backdrop, '/images/hero-eclipse.jpg'),
    genres: (movie.genres || []).map((g) => sanitizeText(g, 32)).filter(Boolean),
    cast: (movie.cast || []).map((c) => sanitizeText(c, 60)).filter(Boolean),
  })

  const addMovie = (movie) => {
    const clean = sanitizeMoviePayload(movie)
    setMovies((prev) => [clean, ...prev])
    if (adminUser) logAudit('MOVIE_CREATED', `Added movie "${clean.title}".`, 'info', adminUser.email)
  }

  const updateMovie = (id, updates) => {
    setMovies((prev) =>
      prev.map((m) => (m.id === id ? sanitizeMoviePayload({ ...m, ...updates }) : m))
    )
    if (adminUser) {
      logAudit('MOVIE_UPDATED', `Updated movie ID "${id}".`, 'info', adminUser.email)
    }
  }

  const deleteMovie = (id) => {
    const target = movies.find((m) => m.id === id)
    setMovies((prev) => prev.filter((m) => m.id !== id))
    if (adminUser) {
      logAudit('MOVIE_DELETED', `Deleted movie "${target?.title || id}".`, 'warning', adminUser.email)
    }
  }

  const sanitizeCinemaPayload = (c) => ({
    ...c,
    code: sanitizeText(c.code, 10).toUpperCase().replace(/[^A-Z0-9]/g, ''),
    name: sanitizeText(c.name, 100),
    city: sanitizeText(c.city, 60),
    tier: sanitizeText(c.tier, 40),
    address: sanitizeText(c.address, 220),
    openingHours: sanitizeText(c.openingHours, 60),
    phone: sanitizeText(c.phone, 40),
    parking: sanitizeText(c.parking, 160),
    image: sanitizeImageUrl(c.image, '/images/cinema-olympia.jpg'),
  })

  const addCinema = (cinema) => {
    const clean = sanitizeCinemaPayload(cinema)
    setCinemas((prev) => [...prev, clean])
    if (adminUser) logAudit('CINEMA_CREATED', `Added branch "${clean.name}".`, 'info', adminUser.email)
  }

  const updateCinema = (code, updates) => {
    setCinemas((prev) =>
      prev.map((c) => (c.code === code ? sanitizeCinemaPayload({ ...c, ...updates }) : c))
    )
    if (adminUser) logAudit('CINEMA_UPDATED', `Updated branch "${code}".`, 'info', adminUser.email)
  }

  const deleteCinema = (code) => {
    const target = cinemas.find((c) => c.code === code)
    setCinemas((prev) => prev.filter((c) => c.code !== code))
    if (selectedCinema === code) setSelectedCinema('ALL')
    if (adminUser) {
      logAudit('CINEMA_DELETED', `Removed branch "${target?.name || code}".`, 'warning', adminUser.email)
    }
  }

  const sanitizeFnbPayload = (item) => ({
    ...item,
    name: sanitizeText(item.name, 100),
    description: sanitizeText(item.description, 240),
    badge: item.badge ? sanitizeText(item.badge, 32) : null,
    image: sanitizeImageUrl(item.image, '/images/fnb-combo.jpg'),
  })

  const addFnbItem = (item) => {
    const clean = sanitizeFnbPayload(item)
    setFnbItems((prev) => [clean, ...prev])
    if (adminUser) logAudit('FNB_CREATED', `Added F&B item "${clean.name}".`, 'info', adminUser.email)
  }

  const updateFnbItem = (id, updates) => {
    setFnbItems((prev) =>
      prev.map((i) => (i.id === id ? sanitizeFnbPayload({ ...i, ...updates }) : i))
    )
    if (adminUser) logAudit('FNB_UPDATED', `Updated F&B item "${id}".`, 'info', adminUser.email)
  }

  const deleteFnbItem = (id) => {
    const target = fnbItems.find((i) => i.id === id)
    setFnbItems((prev) => prev.filter((i) => i.id !== id))
    if (adminUser) {
      logAudit('FNB_DELETED', `Deleted F&B item "${target?.name || id}".`, 'warning', adminUser.email)
    }
  }

  const sanitizePromoPayload = (promo) => ({
    ...promo,
    title: sanitizeText(promo.title, 120),
    code: sanitizeText(promo.code, 24).toUpperCase().replace(/[^A-Z0-9_-]/g, ''),
    highlight: sanitizeText(promo.highlight, 32),
    validUntil: sanitizeText(promo.validUntil, 40),
    summary: sanitizeText(promo.summary, 240),
    details: sanitizeText(promo.details, 400),
    image: sanitizeImageUrl(promo.image, '/images/exp-diamond.jpg'),
  })

  const addPromotion = (promo) => {
    const clean = sanitizePromoPayload(promo)
    setPromotions((prev) => [clean, ...prev])
    if (adminUser) logAudit('PROMO_CREATED', `Published promo code "${clean.code}".`, 'info', adminUser.email)
  }

  const updatePromotion = (id, updates) => {
    setPromotions((prev) =>
      prev.map((p) => (p.id === id ? sanitizePromoPayload({ ...p, ...updates }) : p))
    )
    if (adminUser) logAudit('PROMO_UPDATED', `Updated promo "${id}".`, 'info', adminUser.email)
  }

  const deletePromotion = (id) => {
    const target = promotions.find((p) => p.id === id)
    setPromotions((prev) => prev.filter((p) => p.id !== id))
    if (adminUser) {
      logAudit('PROMO_DELETED', `Deleted promo "${target?.code || id}".`, 'warning', adminUser.email)
    }
  }

  // Member Auth (sanitized)
  const loginMember = (memberData) => {
    setUser({
      name: sanitizeText(memberData.name, 80) || 'Sophea Kim',
      email: sanitizeText(memberData.email, 120) || 'sophea@legendclub.kh',
      phone: sanitizeText(memberData.phone, 30) || '+855 12 889 420',
      tier: 'Diamond Club',
      points: 1450,
      discountPercent: 10,
    })
    setAuthModalOpen(false)
  }

  const logoutMember = () => {
    setUser(null)
  }

  // Re-authenticated Reset Demo Data
  const resetDemoData = async (currentPassword) => {
    if (!adminUser) return { ok: false, error: 'Unauthorized.' }
    const currentValid = await verifyPassword(currentPassword, adminCredRecord)
    if (!currentValid) {
      logAudit('DATA_RESET_DENIED', 'Failed password confirmation for data reset.', 'warning', adminUser.email)
      return { ok: false, error: 'Incorrect admin password.' }
    }
    setMovies(DEFAULT_MOVIES)
    setCinemas(DEFAULT_CINEMAS)
    setFnbItems(DEFAULT_FNB_ITEMS)
    setPromotions(DEFAULT_PROMOTIONS)
    setAllBookings(createInitialDemoBookings())
    setSelectedCinema('ALL')
    logAudit('DATA_RESET', 'All cinema catalog & booking records restored to factory defaults.', 'warning', adminUser.email)
    return { ok: true }
  }

  const clearAuditLogs = async (currentPassword) => {
    if (!adminUser) return { ok: false, error: 'Unauthorized.' }
    const currentValid = await verifyPassword(currentPassword, adminCredRecord)
    if (!currentValid) return { ok: false, error: 'Incorrect admin password.' }
    setAuditLogs([
      {
        id: `aud-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        action: 'AUDIT_CLEARED',
        severity: 'warning',
        actor: adminUser.email,
        details: 'Previous audit log entries cleared after password re-verification.',
      },
    ])
    return { ok: true }
  }

  return (
    <CinemaContext.Provider
      value={{
        selectedCinema,
        setSelectedCinema,
        language,
        setLanguage,
        searchOpen,
        setSearchOpen,
        authModalOpen,
        setAuthModalOpen,
        trailerMovie,
        setTrailerMovie,
        // Member Auth
        user,
        loginMember,
        logoutMember,
        // Hardened Admin Auth & Security
        adminReady,
        adminUser,
        isAdmin: Boolean(adminUser),
        admin2fa,
        lockoutState,
        sessionSecondsLeft,
        auditLogs,
        logAudit,
        loginAdmin,
        logoutAdmin,
        updateAdminPassword,
        enableAdmin2FA,
        disableAdmin2FA,
        clearAuditLogs,
        // Live Catalog Data
        movies,
        addMovie,
        updateMovie,
        deleteMovie,
        cinemas,
        addCinema,
        updateCinema,
        deleteCinema,
        fnbItems,
        addFnbItem,
        updateFnbItem,
        deleteFnbItem,
        promotions,
        promoCodesMap,
        addPromotion,
        updatePromotion,
        deletePromotion,
        // Bookings & Tickets
        tickets,
        allBookings,
        addTicket,
        cancelTicket,
        updateTicketStatus,
        deleteTicket,
        upcomingCount,
        // Utilities
        resetDemoData,
      }}
    >
      {children}
    </CinemaContext.Provider>
  )
}

export function useCinema() {
  const ctx = useContext(CinemaContext)
  if (!ctx) throw new Error('useCinema must be used inside CinemaProvider')
  return ctx
}
