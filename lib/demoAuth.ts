import { hmacHex, safeEqual, safeEqualStrings } from './sessionToken'

export const DEMO_COOKIE_NAME = 'aipulse_demo_session'
export const DEMO_SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

const MIN_SECRET_LENGTH = 32

interface DemoConfig {
  username: string
  password: string
  secret: string
}

// All three values must come from the environment. There are no fallbacks:
// if anything is missing or the secret is weak, the demo portal stays locked.
function getDemoConfig(): DemoConfig | null {
  const username = (process.env.DEMO_USERNAME || '').trim().toLowerCase()
  const password = process.env.DEMO_PASSWORD || ''
  const secret = process.env.DEMO_SESSION_SECRET || ''
  if (!username || !password || secret.length < MIN_SECRET_LENGTH) return null
  return { username, password, secret }
}

export function isDemoConfigured(): boolean {
  return getDemoConfig() !== null
}

// The session token is bound to the current credentials: changing the
// password or the secret signs everyone out.
async function expectedToken(cfg: DemoConfig): Promise<string> {
  return hmacHex(cfg.secret, `demo-session:v1:${cfg.username}:${cfg.password}`)
}

export async function createDemoSessionToken(): Promise<string | null> {
  const cfg = getDemoConfig()
  return cfg ? expectedToken(cfg) : null
}

export async function isValidDemoSession(token: string | undefined): Promise<boolean> {
  const cfg = getDemoConfig()
  if (!cfg || !token) return false
  return safeEqual(token, await expectedToken(cfg))
}

export async function isValidDemoLogin(usernameInput: string, passwordInput: string): Promise<boolean> {
  const cfg = getDemoConfig()
  if (!cfg) return false
  const [userOk, passOk] = await Promise.all([
    safeEqualStrings(cfg.secret, usernameInput.trim().toLowerCase(), cfg.username),
    safeEqualStrings(cfg.secret, passwordInput, cfg.password),
  ])
  return userOk && passOk
}
