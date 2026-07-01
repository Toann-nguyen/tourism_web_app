import { BaseApiService } from '../base.service'
import { dashboardMockService, type DashboardStatsDto } from '@/lib/mock/dashboard.mock'
import type { ResponseDto } from '../../types/common'

export class DashboardService extends BaseApiService {
  constructor() {
    super('/dashboard')
  }

  getStats = async (): Promise<ResponseDto<DashboardStatsDto>> => {
    return dashboardMockService.getStats()
  }
}

export const dashboardService = new DashboardService()
export type { DashboardStatsDto } from '@/lib/mock/dashboard.mock'
