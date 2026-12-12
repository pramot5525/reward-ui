import 'server-only'
import axios from 'axios'
import { SERVER_CONFIGS } from '@/configs/server-configs'
import { generateServiceToken } from '../service-token'

export const rewardServiceAPI = axios.create({ timeout: 15_000 })

rewardServiceAPI.interceptors.request.use(async (config) => {
  config.baseURL = SERVER_CONFIGS.REWARD_SERVICE_BASE_URL
  config.headers.Authorization = `Bearer ${await generateServiceToken()}`
  return config
})
