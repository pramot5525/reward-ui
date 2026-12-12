import { rewardServiceAPI } from '@/core/api/reward/api-client'
import { backendErrorResponse } from '@/core/api/bff/route-helpers'

export type BffUploadImageResponse = {
  url: string
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()

    const { data } = await rewardServiceAPI.post<BffUploadImageResponse>(
      '/bucket/image',
      formData,
    )

    return Response.json(data, { status: 201 })
  } catch (e) {
    return backendErrorResponse('upload-image', e)
  }
}
