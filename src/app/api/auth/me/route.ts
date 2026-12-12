import { cookies } from 'next/headers'
import { SESSION_COOKIE, verifySessionToken } from '@/core/auth/session'

export async function GET() {
  const cookieStore = await cookies()
  const username = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value)

  if (!username) {
    return Response.json({ message: 'Unauthorized' }, { status: 401 })
  }
  return Response.json({ username }, { status: 200 })
}
