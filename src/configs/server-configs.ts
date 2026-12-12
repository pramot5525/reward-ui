import 'server-only'

// Settings are read when used, not at import, so `next build` works without
// them. In production every secret must be set explicitly: the development
// fallbacks are public knowledge and would let anyone forge a session.
const secret = (name: string, devFallback: string): string => {
  const value = process.env[name]
  if (value) return value
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`${name} must be set in production`)
  }
  return devFallback
}

export const SERVER_CONFIGS = {
  get REWARD_SERVICE_BASE_URL() {
    return process.env.REWARD_SERVICE_BASE_URL || 'http://reward-service:8080'
  },
  /** Shared with reward-management; signs the tokens sent to it. */
  get APP_JWT_SECRET() {
    return secret('APP_JWT_SECRET', 'local-secret-change-in-production')
  },
  /** Signs this app's own session cookie. */
  get AUTH_SECRET() {
    return secret('AUTH_SECRET', 'change-me-in-production-min-32-chars!!')
  },
  get AUTH_USERNAME() {
    return secret('AUTH_USERNAME', 'admin')
  },
  get AUTH_PASSWORD() {
    return secret('AUTH_PASSWORD', 'admin')
  },
}
