import dayjs from 'dayjs'
import { FormDataReward } from '../types/reward.types'

export const parseRewardCodes = (value: string | undefined): string[] =>
  (value ?? '')
    .split(/[,\n]/)
    .map((c) => c.trim())
    .filter(Boolean)

export const handleRewardCode = (data: FormDataReward) => {
  const codes = parseRewardCodes(data.rewardCodes)
  if (!codes.length) return undefined

  const expiredDate = `${data.endDateRewardCode} ${data.endTimeRewardCode}`
  const isoExpiredDate = dayjs(expiredDate).second(59).toISOString()

  return { codes, expiredDate: isoExpiredDate }
}
