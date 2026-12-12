export type FormDataReward = {
  rewardName: string
  rewardSubtitle: string
  rewardPoint: string
  startDateOfPointExchange: string
  startTimeOfPointExchange: string
  endDateOfPointExchange: string
  endTimeOfPointExchange: string
  rewardDescription: string
  rewardCondition: string
  isCodeDisplayed: boolean
  isQrDisplayed: boolean
  isBarcodeDisplayed: boolean
  rewardImage: File | string
  rewardLogo: File | string
  rewardCodes: string
  endDateRewardCode: string
  endTimeRewardCode: string
  conditionBy: 'TIER' | 'USER_ID'
  customerTiers: string[]
  /** User IDs typed into the form on this visit. */
  customerIds: number[]
  customerIdsString: string
  /** User IDs the reward already has (edit page only). */
  currentCustomerIds: string[]
  isLimitRedeem: boolean
  countLimitRedeem: number
}

export const RewardConditionBy = {
  TIER: 'TIER',
  USER_ID: 'USER_ID',
} as const

export type RewardConditionBy = (typeof RewardConditionBy)[keyof typeof RewardConditionBy]

// reward-management's wire values for conditionBy.
const API_CONDITION_BY: Record<RewardConditionBy, string> = {
  TIER: 'tier',
  USER_ID: 'userId',
}

export const toApiConditionBy = (value: RewardConditionBy): string => API_CONDITION_BY[value]

export const fromApiConditionBy = (value: string): RewardConditionBy =>
  value === API_CONDITION_BY.USER_ID ? RewardConditionBy.USER_ID : RewardConditionBy.TIER
