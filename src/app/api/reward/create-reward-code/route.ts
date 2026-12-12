import { rewardServiceAPI } from '@/core/api/reward/api-client'
import { backendErrorResponse, badRequest, parseRewardId, readJson } from '@/core/api/bff/route-helpers'

export type BffRewardCreateRewardCodeRequest = {
  rewardId: number
  codes: string[]
  expiredDate?: string
}

export async function POST(request: Request) {
  try {
    const body = await readJson<BffRewardCreateRewardCodeRequest>(request)
    if (!body || parseRewardId(body.rewardId) === null || !Array.isArray(body.codes)) {
      return badRequest('rewardId and codes are required')
    }

    const { data } = await rewardServiceAPI.post<{ count: number }>('/api/v1/reward/code', {
      rewardId: body.rewardId,
      codes: body.codes,
      expiredDate: body.expiredDate,
    })

    return Response.json(data, { status: 201 })
  } catch (e) {
    return backendErrorResponse('create-reward-code', e)
  }
}
