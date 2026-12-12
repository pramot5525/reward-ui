import { rewardServiceAPI } from '@/core/api/reward/api-client'
import { backendErrorResponse, badRequest, parseRewardId, readJson } from '@/core/api/bff/route-helpers'

export async function PUT(request: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(request)
    if (!body || parseRewardId(body.id) === null) return badRequest('id is required')

    const { data } = await rewardServiceAPI.put<{ id: number }>('/api/v1/reward', body)

    return Response.json(data, { status: 200 })
  } catch (e) {
    return backendErrorResponse('update-reward', e)
  }
}
