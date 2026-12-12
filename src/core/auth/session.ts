import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { SERVER_CONFIGS } from '@/configs/server-configs'

export const SESSION_COOKIE = 'session'
export const SESSION_DURATION_SECONDS = 60 * 60 * 8

const key = () => new TextEncoder().encode(SERVER_CONFIGS.AUTH_SECRET)

export const createSessionToken = (username: string): Promise<string> =>
  new SignJWT({ username })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(key())

/** Returns the signed-in username, or null when the token is missing or invalid. */
export const verifySessionToken = async (token: string | undefined): Promise<string | null> => {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] })
    return typeof payload.username === 'string' ? payload.username : null
  } catch {
    return null
  }
}
