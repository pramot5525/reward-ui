import { describe, expect, it, vi } from 'vitest'
import { buildCreateRewardPayload, buildUpdateRewardPayload } from './handleFormData'
import { handleRewardCode, parseRewardCodes } from './handleRewardCode'
import { mapRewardDetailFields } from '../hooks/useGetRewardDetail'
import { rewardInfoSchema, updateRewardInfoSchema } from '../reward.schema'
import type { FormDataReward } from '../types/reward.types'

const form = (overrides: Partial<FormDataReward> = {}): FormDataReward => ({
  rewardName: 'Coffee',
  rewardSubtitle: 'Free cup',
  rewardPoint: '100',
  startDateOfPointExchange: '2026-01-01',
  startTimeOfPointExchange: '00:00',
  endDateOfPointExchange: '2026-01-31',
  endTimeOfPointExchange: '23:59',
  rewardDescription: 'desc',
  rewardCondition: 'terms',
  isCodeDisplayed: false,
  isQrDisplayed: true,
  isBarcodeDisplayed: false,
  rewardImage: 'https://cdn/banner.png',
  rewardLogo: 'https://cdn/logo.png',
  rewardCodes: 'A1, A2',
  endDateRewardCode: '2026-02-01',
  endTimeRewardCode: '10:00',
  conditionBy: 'TIER',
  customerTiers: ['GOLD'],
  customerIds: [],
  customerIdsString: '',
  currentCustomerIds: [],
  isLimitRedeem: false,
  countLimitRedeem: 1,
  ...overrides,
})

describe('buildCreateRewardPayload', () => {
  it('sends tiers for a tier reward', () => {
    const payload = buildCreateRewardPayload(form(), vi.fn(), 'b', 'l')
    expect(payload).toMatchObject({
      redeemPoint: 100,
      startDate: '2026-01-01',
      endDate: '2026-01-31',
      conditionBy: 'tier',
      tiers: ['GOLD'],
      userIds: [],
      countLimitRedeem: 0,
      infoTH: { title: 'Coffee', bannerUrl: 'b', logoUrl: 'l', isCodeDisplayed: true, isQrDisplayed: true },
    })
    expect(payload?.infoEN).toEqual(payload?.infoTH)
  })

  it('sends user IDs with the API spelling of the condition', () => {
    const payload = buildCreateRewardPayload(
      form({ conditionBy: 'USER_ID', customerIds: [11, 22], customerTiers: ['GOLD'], isLimitRedeem: true, countLimitRedeem: 3 }),
      vi.fn(),
      'b',
      'l',
    )
    expect(payload).toMatchObject({ conditionBy: 'userId', userIds: ['11', '22'], tiers: [], countLimitRedeem: 3 })
  })

  it('rejects an end that is not after the start', () => {
    const setError = vi.fn()
    const payload = buildCreateRewardPayload(form({ endDateOfPointExchange: '2025-12-31' }), setError, 'b', 'l')
    expect(payload).toBeNull()
    expect(setError).toHaveBeenCalledWith('endDateOfPointExchange', expect.anything())
  })
})

describe('buildUpdateRewardPayload', () => {
  it('includes the edited content and images', () => {
    const payload = buildUpdateRewardPayload(form({ rewardName: 'Tea' }), vi.fn(), 7, 'new-banner', 'new-logo')
    expect(payload).toMatchObject({
      id: 7,
      tiers: ['GOLD'],
      infoTH: { title: 'Tea', bannerUrl: 'new-banner', logoUrl: 'new-logo' },
      infoEN: { title: 'Tea' },
    })
    expect(payload).not.toHaveProperty('userIds')
    expect(payload).not.toHaveProperty('conditionBy')
  })

  it('keeps existing user IDs when adding new ones', () => {
    const payload = buildUpdateRewardPayload(
      form({ conditionBy: 'USER_ID', currentCustomerIds: ['1', '2'], customerIds: [2, 3] }),
      vi.fn(),
      7,
      'b',
      'l',
    )
    expect(payload?.userIds).toEqual(['1', '2', '3'])
    expect(payload).not.toHaveProperty('tiers')
  })
})

describe('reward codes', () => {
  it('splits on commas and new lines and drops blanks', () => {
    expect(parseRewardCodes(' A1, A2\nA3 ,, ')).toEqual(['A1', 'A2', 'A3'])
  })

  it('returns nothing to create when no codes were entered', () => {
    expect(handleRewardCode(form({ rewardCodes: ' , ' }))).toBeUndefined()
  })
})

describe('mapRewardDetailFields', () => {
  const detail = {
    id: 1,
    redeemPoint: 50,
    startDate: '2026-01-01',
    endDate: '2026-01-31',
    state: 100,
    conditionBy: 'userId',
    isLimitRedeem: false,
    countLimitRedeem: 0,
    tiers: [],
    userIds: ['1', '2'],
    info: {
      title: 't', subtitle: '', description: '', termCondition: 'c', bannerUrl: 'b', logoUrl: 'l',
      isCodeDisplayed: true, isQrDisplayed: false, isBarcodeDisplayed: true,
    },
  }

  it('reads the API condition and the current user IDs', () => {
    expect(mapRewardDetailFields(detail)).toMatchObject({
      conditionBy: 'USER_ID',
      currentCustomerIds: ['1', '2'],
      rewardImage: 'b',
      countLimitRedeem: 1,
    })
  })
})

describe('schemas', () => {
  const issuePaths = (result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) =>
    result.success ? [] : result.error!.issues.map((i) => i.path.join('.'))

  it('accepts a valid new reward', () => {
    expect(rewardInfoSchema.safeParse(form()).success).toBe(true)
  })

  it('rejects zero points and an emptied limit count', () => {
    const result = rewardInfoSchema.safeParse(form({ rewardPoint: '0', isLimitRedeem: true, countLimitRedeem: NaN }))
    expect(issuePaths(result)).toEqual(expect.arrayContaining(['rewardPoint', 'countLimitRedeem']))
  })

  it('rejects duplicate codes and an out-of-range limit', () => {
    const result = rewardInfoSchema.safeParse(form({ rewardCodes: 'A1, A1', isLimitRedeem: true, countLimitRedeem: 0 }))
    expect(issuePaths(result)).toEqual(expect.arrayContaining(['rewardCodes', 'countLimitRedeem']))
  })

  it('lets an existing reward be saved without new codes', () => {
    const result = updateRewardInfoSchema.safeParse(
      form({ rewardCodes: '', endDateRewardCode: '', endTimeRewardCode: '' }),
    )
    expect(result.success).toBe(true)
  })
})
