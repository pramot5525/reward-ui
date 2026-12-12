import { createHash, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'
import { SERVER_CONFIGS } from '@/configs/server-configs'
import { SESSION_COOKIE, SESSION_DURATION_SECONDS, createSessionToken } from '@/core/auth/session'
import { readJson } from '@/core/api/bff/route-helpers'

// Compares digests so the check takes the same time whatever the input.
const safeEqual = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

export async function POST(request: NextRequest) {
  const body = await readJson<{ username?: unknown; password?: unknown }>(request)
  const username = typeof body?.username === 'string' ? body.username : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  const usernameOk = safeEqual(username, SERVER_CONFIGS.AUTH_USERNAME)
  const passwordOk = safeEqual(password, SERVER_CONFIGS.AUTH_PASSWORD)
  if (!usernameOk || !passwordOk) {
    return Response.json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' }, { status: 401 })
  }

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, await createSessionToken(username), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION_SECONDS,
    path: '/',
  })

  return Response.json({ username }, { status: 200 })
}
