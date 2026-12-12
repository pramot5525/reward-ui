import { rewardServiceAPI } from '@/core/api/reward/api-client'
import { backendErrorResponse, badRequest, readJson } from '@/core/api/bff/route-helpers'

export type BffPostRewardMasterResponse = {
  id: number
}

export async function POST(request: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(request)
    if (!body) return badRequest('invalid request body')

    const { data } = await rewardServiceAPI.post<BffPostRewardMasterResponse>(
      '/api/v1/reward',
      body,
    )

    return Response.json(data, { status: 201 })
  } catch (e) {
    return backendErrorResponse('create-reward', e)
  }
}
