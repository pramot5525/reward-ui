import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE, verifySessionToken } from '@/core/auth/session'

// Guards the admin pages and the BFF routes behind them. The BFF routes call
// reward-management with a service token, so without this check anyone who
// can reach this app could manage rewards without signing in.
export async function proxy(request: NextRequest) {
  const username = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  if (username) return NextResponse.next()

  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return NextResponse.redirect(new URL('/', request.url))
}

export const config = {
  matcher: ['/reward-management/:path*', '/api/reward/:path*', '/api/loyalty/:path*'],
}
