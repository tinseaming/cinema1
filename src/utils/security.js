/**
 * Core client-side security utilities using Web Crypto API (crypto.subtle).
 * Includes PBKDF2-SHA256 password hashing, HMAC-SHA256 session signing,
 * RFC 6238 TOTP (2FA), input/URL/CSV sanitization, and secure ID generation.
 */

const textEncoder = new TextEncoder()

// ============================================================
// BYTE & ENCODING HELPERS
// ============================================================
function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex) {
  const clean = String(hex || '').replace(/[^0-9a-f]/gi, '')
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

export function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

// ============================================================
// CRYPTOGRAPHICALLY SECURE RANDOM CODES
// ============================================================
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateSecureCode(prefix = 'LGD', length = 6) {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  let token = ''
  for (let i = 0; i < length; i++) {
    token += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length]
  }
  return `${prefix}-${token}`
}

export function generateRandomHex(byteLength = 16) {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return bytesToHex(bytes)
}

// ============================================================
// PBKDF2-SHA256 PASSWORD HASHING (100,000 ITERATIONS)
// ============================================================
const PBKDF2_ITERATIONS = 100000

export async function hashPassword(password, saltHex) {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16))
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  )
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  )
  return {
    salt: bytesToHex(salt),
    hash: bytesToHex(new Uint8Array(derivedBits)),
    iterations: PBKDF2_ITERATIONS,
    algorithm: 'PBKDF2-SHA256',
  }
}

export async function verifyPassword(password, record) {
  if (!password || !record?.salt || !record?.hash) return false
  const computed = await hashPassword(password, record.salt)
  return constantTimeEqual(computed.hash, record.hash)
}

// ============================================================
// PASSWORD STRENGTH POLICY
// ============================================================
export function evaluatePasswordStrength(password) {
  const pwd = String(password || '')
  const checks = {
    minLength: pwd.length >= 10,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSymbol: /[^A-Za-z0-9]/.test(pwd),
  }
  const score = Object.values(checks).filter(Boolean).length
  const valid = Object.values(checks).every(Boolean)
  const label =
    score <= 2 ? 'Weak' : score === 3 ? 'Fair' : score === 4 ? 'Good' : 'Strong'
  return { score, valid, label, checks }
}

// ============================================================
// HMAC-SHA256 SESSION SIGNING & VERIFICATION
// ============================================================
export async function signPayload(payloadObj, secretHex) {
  const body = JSON.stringify(payloadObj)
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secretHex),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, textEncoder.encode(body))
  return bytesToHex(new Uint8Array(sig))
}

export async function verifySignedSession(signedEnvelope, secretHex) {
  if (!signedEnvelope?.payload || !signedEnvelope?.signature || !secretHex) return false
  const expected = await signPayload(signedEnvelope.payload, secretHex)
  if (!constantTimeEqual(expected, signedEnvelope.signature)) return false
  const now = Date.now()
  if (signedEnvelope.payload.expiresAt && now > signedEnvelope.payload.expiresAt) return false
  return true
}

// ============================================================
// RFC 6238 TOTP (GOOGLE AUTHENTICATOR / AUTHY COMPATIBLE 2FA)
// ============================================================
const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function generateTotpSecret(length = 20) {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  let secret = ''
  for (let i = 0; i < length; i++) {
    secret += BASE32_CHARS[bytes[i] % BASE32_CHARS.length]
  }
  return secret
}

function base32ToBytes(base32) {
  const clean = String(base32 || '')
    .toUpperCase()
    .replace(/=+$/, '')
    .replace(/[^A-Z2-7]/g, '')
  let bits = 0
  let value = 0
  const output = []
  for (let i = 0; i < clean.length; i++) {
    value = (value << 5) | BASE32_CHARS.indexOf(clean[i])
    bits += 5
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return new Uint8Array(output)
}

export async function generateTotpCode(secretBase32, windowOffset = 0) {
  const keyBytes = base32ToBytes(secretBase32)
  const counter = Math.floor(Date.now() / 1000 / 30) + windowOffset
  const msg = new Uint8Array(8)
  let tmp = counter
  for (let i = 7; i >= 0; i--) {
    msg[i] = tmp & 0xff
    tmp = Math.floor(tmp / 256)
  }

  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  )
  const hmac = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg))
  const offset = hmac[hmac.length - 1] & 0x0f
  const binCode =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)

  return String(binCode % 1000000).padStart(6, '0')
}

export async function verifyTotpCode(secretBase32, inputCode) {
  const clean = String(inputCode || '').replace(/\s+/g, '')
  if (!/^\d{6}$/.test(clean)) return false
  // Allow +/- 1 time step (30s) for clock drift
  for (const offset of [-1, 0, 1]) {
    const validCode = await generateTotpCode(secretBase32, offset)
    if (constantTimeEqual(clean, validCode)) return true
  }
  return false
}

export function buildTotpUri(secretBase32, accountEmail, issuer = 'Legend Cinema Admin') {
  const label = encodeURIComponent(`${issuer}:${accountEmail}`)
  const iss = encodeURIComponent(issuer)
  return `otpauth://totp/${label}?secret=${secretBase32}&issuer=${iss}&algorithm=SHA1&digits=6&period=30`
}

// ============================================================
// INPUT, URL, AND CSV FORMULA SANITIZATION
// ============================================================
export function sanitizeText(value, maxLength = 300) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLength)
}

export function sanitizeImageUrl(url, fallback = '/images/poster-eclipse.jpg') {
  const raw = String(url || '').trim()
  if (!raw) return fallback
  // Allow safe local relative paths under /images/
  if (/^\/images\/[a-zA-Z0-9._/-]+$/.test(raw) && !raw.includes('..')) {
    return raw
  }
  // Allow strict https:// URLs only (blocks javascript:, data:, vbscript:, file:)
  try {
    const parsed = new URL(raw)
    if (parsed.protocol === 'https:') {
      return parsed.href
    }
  } catch {
    return fallback
  }
  return fallback
}

export function sanitizeCsvCell(value) {
  let str = String(value ?? '').replace(/[\r\n]+/g, ' ')
  // Neutralize Excel / Sheets formula injection (=, +, -, @, tab)
  if (/^[=+\-@\t]/.test(str)) {
    str = `'${str}`
  }
  return `"${str.replace(/"/g, '""')}"`
}

export function isValidEmail(email) {
  if (!email) return true // optional where noted
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim())
}

export function isValidPhone(phone) {
  const cleaned = String(phone || '').replace(/[\s()-]/g, '')
  return /^\+?[0-9]{7,15}$/.test(cleaned)
}
