import useSWR from 'swr'
import { bffFetcher } from '@/core/api/bff/fetcher'
import type { BffLoyaltyGetTierListResponse } from '@/app/api/loyalty/tier-lists/route'

export const useTierList = () => {
  const { data, isLoading, error } = useSWR<BffLoyaltyGetTierListResponse>(
    '/api/loyalty/tier-lists',
    bffFetcher,
    { revalidateOnFocus: false, shouldRetryOnError: false },
  )

  return { tiers: data?.data, isLoading, error }
}
