export const DEMO_COOKIE_NAME = 'aipulse_demo_session'

export function getDemoCredentials() {
  return {
    username: (process.env.DEMO_USERNAME || 'demo@aipulse.ca').trim().toLowerCase(),
    password: process.env.DEMO_PASSWORD || 'AIPulse2026',
  }
}

export function getDemoSessionToken() {
  return process.env.DEMO_SESSION_SECRET || 'aipulse_demo_portal_authenticated_v1'
}

export function isValidDemoLogin(usernameInput: string, passwordInput: string): boolean {
  const { username, password } = getDemoCredentials()
  const normalizedUser = usernameInput.trim().toLowerCase()
  const acceptedUsers = new Set([username, 'demo', 'demo@aipulse.ca'])
  return acceptedUsers.has(normalizedUser) && passwordInput === password
}
