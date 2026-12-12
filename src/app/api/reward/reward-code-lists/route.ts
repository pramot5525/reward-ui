import { rewardServiceAPI } from '@/core/api/reward/api-client'
import { backendErrorResponse, badRequest, parseRewardId } from '@/core/api/bff/route-helpers'
import { NextRequest } from 'next/server'

export type RewardCodeListResponse = {
  id: number
  code: string
  isAvailable: boolean
  expiredDate: string | null
}

export type BffGetRewardCodeListResponse = RewardCodeListResponse[]

export async function GET(request: NextRequest) {
  try {
    const rewardId = parseRewardId(request.nextUrl.searchParams.get('rewardId'))
    if (rewardId === null) return badRequest('rewardId is required')

    const { data } = await rewardServiceAPI.get<RewardCodeListResponse[]>('/api/v1/reward/code', {
      params: { rewardId },
    })

    return Response.json(data, { status: 200 })
  } catch (e) {
    return backendErrorResponse('reward-code-lists', e)
  }
}
