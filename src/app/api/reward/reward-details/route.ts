import { rewardServiceAPI } from '@/core/api/reward/api-client'
import { backendErrorResponse, badRequest, parseRewardId } from '@/core/api/bff/route-helpers'
import { NextRequest } from 'next/server'

export type RewardDetailInfo = {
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

export type RewardDetail = {
  id: number
  redeemPoint: number
  startDate: string
  endDate: string
  state: number
  conditionBy: string
  isLimitRedeem: boolean
  countLimitRedeem: number
  tiers: string[]
  userIds: string[]
  info: RewardDetailInfo
}

export type BffGetRewardDetailsResponse = RewardDetail

export async function GET(request: NextRequest) {
  try {
    const rewardId = parseRewardId(request.nextUrl.searchParams.get('rewardId'))
    if (rewardId === null) return badRequest('rewardId is required')

    const { data } = await rewardServiceAPI.get<RewardDetail>(`/api/v1/reward/${rewardId}`, {
      headers: { 'Accept-Language': 'th' },
    })

    return Response.json(data, { status: 200 })
  } catch (e) {
    return backendErrorResponse('reward-details', e)
  }
}
