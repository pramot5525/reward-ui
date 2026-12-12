import 'server-only'
import { isAxiosError } from 'axios'

export type BffErrorBody = {
  error: string
  /** reward-management application error code, when it sent one */
  code?: number
}

/**
 * Turns a failed reward-management call into the BFF response. Client errors
 * (4xx) are passed through so the UI can explain them; everything else is
 * logged and reported as a generic 500.
 */
export const backendErrorResponse = (label: string, e: unknown): Response => {
  if (isAxiosError(e) && e.response && e.response.status >= 400 && e.response.status < 500) {
    const data = e.response.data as Partial<BffErrorBody> | undefined
    const body: BffErrorBody = {
      error: typeof data?.error === 'string' ? data.error : 'Request failed',
      ...(typeof data?.code === 'number' ? { code: data.code } : {}),
    }
    // A 401 here means the service token was rejected, not the user's session.
    const status = e.response.status === 401 ? 502 : e.response.status
    return Response.json(body, { status })
  }

  console.error(`${label} error`, isAxiosError(e) ? e.message : e)
  return Response.json({ error: 'Internal error' } satisfies BffErrorBody, { status: 500 })
}

export const badRequest = (message: string): Response =>
  Response.json({ error: message } satisfies BffErrorBody, { status: 400 })

/** Reads a reward id that will be placed in a backend URL; only positive integers pass. */
export const parseRewardId = (value: unknown): number | null => {
  const text = typeof value === 'number' ? String(value) : value
  if (typeof text !== 'string' || !/^[1-9]\d{0,9}$/.test(text)) return null
  return Number(text)
}

/** Parses a JSON body, returning null instead of throwing on malformed input. */
export const readJson = async <T>(request: Request): Promise<T | null> => {
  try {
    return (await request.json()) as T
  } catch {
    return null
  }
}
