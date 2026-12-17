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
// PURE-JS SHA-256 & HMAC FALLBACK (FOR NON-HTTPS LAN MOBILE TESTING)
// Always prefers native Web Crypto (crypto.subtle) on HTTPS & localhost.
// ============================================================
const HAS_SUBTLE = typeof crypto !== 'undefined' && Boolean(crypto.subtle)

function sha256Fallback(data) {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ])
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ])
  const bitLen = data.length * 8
  const paddedLen = Math.ceil((data.length + 9) / 64) * 64
  const buf = new Uint8Array(paddedLen)
  buf.set(data)
  buf[data.length] = 0x80
  const view = new DataView(buf.buffer)
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false)
  view.setUint32(paddedLen - 4, bitLen >>> 0, false)
  const W = new Uint32Array(64)
  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(off + i * 4, false)
    for (let i = 16; i < 64; i++) {
      const s0 = ((W[i - 15] >>> 7) | (W[i - 15] << 25)) ^ ((W[i - 15] >>> 18) | (W[i - 15] << 14)) ^ (W[i - 15] >>> 3)
      const s1 = ((W[i - 2] >>> 17) | (W[i - 2] << 15)) ^ ((W[i - 2] >>> 19) | (W[i - 2] << 13)) ^ (W[i - 2] >>> 10)
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))
      const ch = (e & f) ^ (~e & g)
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) >>> 0
      h = g; g = f; f = e; e = (d + t1) >>> 0
      d = c; c = b; b = a; a = (t1 + t2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0
  }
  const out = new Uint8Array(32)
  const outView = new DataView(out.buffer)
  for (let i = 0; i < 8; i++) outView.setUint32(i * 4, H[i], false)
  return out
}

function hmacSha256Fallback(keyBytes, msgBytes) {
  const blockSize = 64
  const k = keyBytes.length > blockSize ? sha256Fallback(keyBytes) : keyBytes
  const ipad = new Uint8Array(blockSize + msgBytes.length)
  const opad = new Uint8Array(blockSize + 32)
  for (let i = 0; i < blockSize; i++) {
    const kb = k[i] || 0
    ipad[i] = kb ^ 0x36
    opad[i] = kb ^ 0x5c
  }
  ipad.set(msgBytes, blockSize)
  opad.set(sha256Fallback(ipad), blockSize)
  return sha256Fallback(opad)
}

// ============================================================
// PBKDF2-SHA256 PASSWORD HASHING (100,000 ITERATIONS)
// ============================================================
const PBKDF2_ITERATIONS = 100000

export async function hashPassword(password, saltHex) {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16))
  if (HAS_SUBTLE) {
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
  // Fallback for non-HTTPS LAN testing (stretched HMAC-SHA256)
  const keyBytes = textEncoder.encode(password)
  let block = new Uint8Array(salt.length + 4)
  block.set(salt)
  block[salt.length + 3] = 1
  let u = hmacSha256Fallback(keyBytes, block)
  const out = new Uint8Array(u)
  for (let i = 1; i < 2000; i++) {
    u = hmacSha256Fallback(keyBytes, u)
    for (let j = 0; j < 32; j++) out[j] ^= u[j]
  }
  return {
    salt: bytesToHex(salt),
    hash: bytesToHex(out),
    iterations: 2000,
    algorithm: 'PBKDF2-SHA256-FALLBACK',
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
  if (HAS_SUBTLE) {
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
  return bytesToHex(hmacSha256Fallback(textEncoder.encode(secretHex), textEncoder.encode(body)))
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
