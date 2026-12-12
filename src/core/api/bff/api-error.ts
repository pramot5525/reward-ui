import { isAxiosError } from 'axios'

const GENERIC = 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง'

// reward-management error codes (pkg/errs/errors.go) that the admin can act on.
const MESSAGES_BY_CODE: Record<number, string> = {
  400000: 'ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง',
  404001: 'ไม่พบรางวัลนี้ อาจถูกลบไปแล้ว',
  409001: 'มีโค้ดรางวัลนี้อยู่แล้ว กรุณาตรวจสอบโค้ดที่ซ้ำ',
}

/** Thai message for a failed BFF call, for showing to the admin. */
export const bffErrorMessage = (e: unknown): string => {
  if (!isAxiosError(e) || !e.response) return GENERIC
  if (e.response.status === 401) return 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่'

  const code = (e.response.data as { code?: unknown } | undefined)?.code
  return (typeof code === 'number' && MESSAGES_BY_CODE[code]) || GENERIC
}
