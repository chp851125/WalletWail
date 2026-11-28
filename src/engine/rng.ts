const SEED_PREFIX = 'WAIL-'
const SEED_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const SEED_LENGTH = 4

// FNV-1a 32 位元
export function hashString(s: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function rand(...keys: (string | number)[]): number {
  return mulberry32(hashString(keys.join('|')))()
}

// 唯一允許使用 Math.random 的地方：產生新局種子
export function makeSeedCode(): string {
  const code = Array.from({ length: SEED_LENGTH }, () =>
    SEED_CHARS.charAt(Math.floor(Math.random() * SEED_CHARS.length)),
  )
  return SEED_PREFIX + code.join('')
}

export function parseSeedCode(input: string): string | null {
  const text = input.trim().toUpperCase()
  const code = text.startsWith(SEED_PREFIX) ? text.slice(SEED_PREFIX.length) : text
  const valid = code.length === SEED_LENGTH && [...code].every((c) => SEED_CHARS.includes(c))
  return valid ? SEED_PREFIX + code : null
}
