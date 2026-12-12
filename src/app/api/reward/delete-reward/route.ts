import { rewardServiceAPI } from '@/core/api/reward/api-client'
import { backendErrorResponse, badRequest, parseRewardId, readJson } from '@/core/api/bff/route-helpers'
import { NextRequest } from 'next/server'

export type BffRewardDeleteRewardRequest = {
  rewardId: number
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await readJson<BffRewardDeleteRewardRequest>(request)
    const rewardId = parseRewardId(body?.rewardId)
    if (rewardId === null) return badRequest('rewardId is required')

    await rewardServiceAPI.delete(`/api/v1/reward/${rewardId}`)

    return Response.json(null, { status: 200 })
  } catch (e) {
    return backendErrorResponse('delete-reward', e)
  }
}
