import dayjs from 'dayjs'
import { UseFormSetError } from 'react-hook-form'
import { FormDataReward, RewardConditionBy, toApiConditionBy } from '../types/reward.types'

type RewardInfoPayload = {
  title: string
  subtitle: string
  description: string
  termCondition: string
  bannerUrl: string
  logoUrl: string
  isCodeDisplayed: boolean
  isQrDisplayed: boolean
  isBarcodeDisplayed: boolean
}

export type CreateRewardPayload = {
  redeemPoint: number
  startDate: string
  endDate: string
  conditionBy: string
  isLimitRedeem: boolean
  countLimitRedeem: number
  tiers: string[]
  userIds: string[]
  infoTH: RewardInfoPayload
  infoEN: RewardInfoPayload
}

// conditionBy and the redeem limit cannot be changed after creation, so they
// are not sent on update.
export type UpdateRewardPayload = {
  id: number
  redeemPoint: number
  startDate: string
  endDate: string
  tiers?: string[]
  userIds?: string[]
  infoTH: RewardInfoPayload
  infoEN: RewardInfoPayload
}

const validateDates = (
  data: FormDataReward,
  setError: UseFormSetError<FormDataReward>,
): boolean => {
  const start = dayjs(`${data.startDateOfPointExchange} ${data.startTimeOfPointExchange}`)
  const end = dayjs(`${data.endDateOfPointExchange} ${data.endTimeOfPointExchange}`)
  if (end.isBefore(start) || end.isSame(start)) {
    setError('startDateOfPointExchange', { message: 'ข้อมูลไม่ถูกต้อง' })
    setError('endDateOfPointExchange', { message: 'ข้อมูลไม่ถูกต้อง' })
    return false
  }
  return true
}

// The form has a single language, so the same content is stored for TH and EN.
const buildInfo = (data: FormDataReward, bannerUrl: string, logoUrl: string): RewardInfoPayload => ({
  title: data.rewardName,
  subtitle: data.rewardSubtitle ?? '',
  description: convertRGBToHex(data.rewardDescription ?? ''),
  termCondition: convertRGBToHex(data.rewardCondition),
  bannerUrl,
  logoUrl,
  isCodeDisplayed: true,
  isQrDisplayed: data.isQrDisplayed,
  isBarcodeDisplayed: data.isBarcodeDisplayed,
})

export const buildCreateRewardPayload = (
  data: FormDataReward,
  setError: UseFormSetError<FormDataReward>,
  bannerUrl: string,
  logoUrl: string,
): CreateRewardPayload | null => {
  if (!validateDates(data, setError)) return null

  const byTier = data.conditionBy === RewardConditionBy.TIER
  const info = buildInfo(data, bannerUrl, logoUrl)

  return {
    redeemPoint: Number(data.rewardPoint),
    startDate: data.startDateOfPointExchange,
    endDate: data.endDateOfPointExchange,
    conditionBy: toApiConditionBy(data.conditionBy),
    isLimitRedeem: data.isLimitRedeem,
    countLimitRedeem: data.isLimitRedeem ? data.countLimitRedeem : 0,
    tiers: byTier ? data.customerTiers : [],
    userIds: byTier ? [] : data.customerIds.map(String),
    infoTH: info,
    infoEN: info,
  }
}

export const buildUpdateRewardPayload = (
  data: FormDataReward,
  setError: UseFormSetError<FormDataReward>,
  rewardId: number,
  bannerUrl: string,
  logoUrl: string,
): UpdateRewardPayload | null => {
  if (!validateDates(data, setError)) return null

  const info = buildInfo(data, bannerUrl, logoUrl)
  // The API replaces the whole list, so new user IDs are sent together with
  // the ones the reward already has.
  const audience =
    data.conditionBy === RewardConditionBy.TIER
      ? { tiers: data.customerTiers }
      : { userIds: [...new Set([...data.currentCustomerIds, ...data.customerIds.map(String)])] }

  return {
    id: rewardId,
    redeemPoint: Number(data.rewardPoint),
    startDate: data.startDateOfPointExchange,
    endDate: data.endDateOfPointExchange,
    ...audience,
    infoTH: info,
    infoEN: info,
  }
}

const convertRGBToHex = (htmlString: string) =>
  htmlString.replace(
    /rgb\((\d+),\s*(\d+),\s*(\d+)\)/g,
    (_match, r: string, g: string, b: string) => {
      const toHex = (n: string) => parseInt(n).toString(16).padStart(2, '0')
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`
    },
  )
