// HMAC-SHA256 helpers built on Web Crypto, so they work in both the Edge
// middleware and Node route handlers.

const encoder = new TextEncoder()

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message))
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

// Constant-time comparison for equal-length strings (lengths are not secret here).
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

// Compare two arbitrary strings in constant time by comparing their HMACs.
export async function safeEqualStrings(secret: string, a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([hmacHex(secret, a), hmacHex(secret, b)])
  return safeEqual(ha, hb)
}
