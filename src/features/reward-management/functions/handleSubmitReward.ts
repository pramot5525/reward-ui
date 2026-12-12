import { UseFormSetError } from 'react-hook-form'
import { mutate } from 'swr'
import { FormDataReward } from '../types/reward.types'
import { buildCreateRewardPayload, buildUpdateRewardPayload } from './handleFormData'
import { handleRewardCode } from './handleRewardCode'
import { bffAPI } from '@/core/api/bff/api-client'
import { bffErrorMessage } from '@/core/api/bff/api-error'
import type { BffPostRewardMasterResponse } from '@/app/api/reward/create-reward/route'
import type { BffRewardCreateRewardCodeRequest } from '@/app/api/reward/create-reward-code/route'
import type { BffUploadImageResponse } from '@/app/api/reward/upload-image/route'

export const ADD_REWARD_ID = 'add-reward'
/** Query flag on the edit page: the reward was created but its codes were not. */
export const CODES_FAILED_PARAM = 'codesFailed'

const uploadImageIfFile = async (image: File | string): Promise<string> => {
  if (typeof image === 'string') return image
  const fd = new FormData()
  fd.append('file', image)
  const res = await bffAPI.post<BffUploadImageResponse>('/api/reward/upload-image', fd)
  return res.data.url
}

// Drops every cached reward response (list, details, codes) so pages opened
// after a save load fresh data instead of what they showed before it.
const invalidateRewardCache = () =>
  mutate((key) => typeof key === 'string' && key.startsWith('/api/reward/'), undefined, {
    revalidate: true,
  })

const createRewardCode = (payload: BffRewardCreateRewardCodeRequest) =>
  bffAPI.post('/api/reward/create-reward-code', payload)

/**
 * Saves the form. Throws an Error whose message can be shown to the admin.
 * Returns without navigating when the form has a validation error to fix.
 */
export const handleSubmitRewardForm = async (
  data: FormDataReward,
  setError: UseFormSetError<FormDataReward>,
  rewardId: string,
  push: (path: string) => void,
) => {
  const rewardCodeData = handleRewardCode(data)

  try {
    const [bannerUrl, logoUrl] = await Promise.all([
      uploadImageIfFile(data.rewardImage),
      uploadImageIfFile(data.rewardLogo),
    ])

    if (rewardId === ADD_REWARD_ID) {
      const payload = buildCreateRewardPayload(data, setError, bannerUrl, logoUrl)
      if (!payload) return

      const res = await bffAPI.post<BffPostRewardMasterResponse>('/api/reward/create-reward', payload)
      const newRewardId = res.data.id

      if (rewardCodeData) {
        try {
          await createRewardCode({ ...rewardCodeData, rewardId: newRewardId })
        } catch {
          // The reward now exists. Saving this form again would create a second
          // one, so continue on the new reward's edit page instead.
          await invalidateRewardCache()
          push(`/reward-management/${newRewardId}?${CODES_FAILED_PARAM}=1`)
          return
        }
      }
    } else {
      const rewardIdNumber = Number(rewardId)
      const payload = buildUpdateRewardPayload(data, setError, rewardIdNumber, bannerUrl, logoUrl)
      if (!payload) return

      await bffAPI.put('/api/reward/update-reward', payload)

      if (rewardCodeData) {
        await createRewardCode({ ...rewardCodeData, rewardId: rewardIdNumber })
      }
    }
  } catch (e) {
    throw new Error(bffErrorMessage(e))
  }

  await invalidateRewardCache()
  push('/reward-management')
}
