import type { ResponseDto } from '../api/types/common'

export interface DashboardStatsDto {
  overview: {
    totalVisits: number
    itinerariesCreated: number
    newUsers: number
    activeUsers: number
  }
  tour360: {
    total: number
    categories: string[]
    data: number[]
  }
  ocop: {
    total: number
    categories: string[]
    data: number[]
  }
  khac: {
    total: number
    categories: string[]
    data: number[]
  }
  userGrowth: {
    thisYear: number[]
    lastYear: number[]
  }
  touristActivities: {
    categories: string[]
    data: number[]
  }
  tourismTypes: {
    categories: string[]
    data: number[]
  }
}

const STORAGE_KEY = 'dashboard_stats'

export const initialDashboardMockData: DashboardStatsDto = {
  overview: {
    totalVisits: 10540265,
    itinerariesCreated: 53265,
    newUsers: 6265,
    activeUsers: 16350265
  },
  tour360: {
    total: 15420,
    categories: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6'],
    data: [1200, 1500, 1800, 2200, 2600, 3120]
  },
  ocop: {
    total: 8920,
    categories: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6'],
    data: [800, 950, 1100, 1450, 1800, 2820]
  },
  khac: {
    total: 6230,
    categories: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6'],
    data: [600, 720, 850, 980, 1150, 1930]
  },
  userGrowth: {
    thisYear: [10000, 12000, 15000, 25000, 22000, 23000],
    lastYear: [8000, 9000, 11000, 13000, 12000, 18000]
  },
  touristActivities: {
    categories: [
      'Lưu trú du lịch',
      'Lưu trú khác',
      'Lựa chọn điểm',
      'Lựa nhà vệ OCOP',
      'Lựa hệ ngành',
      'Trải nghiệm SG',
      'Đánh giá',
      'Hỏi nữa',
      'Phản ánh'
    ],
    data: [18000, 30000, 35000, 12000, 25000, 17000, 33000, 38000]
  },
  tourismTypes: {
    categories: ['Lễ hội', 'Nghỉ dưỡng', 'Tầm linh'],
    data: [35000, 12000, 28000]
  }
}

const getStorageData = (): DashboardStatsDto => {
  if (typeof window === 'undefined') return initialDashboardMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialDashboardMockData)

  return initialDashboardMockData
}

const setStorageData = (data: DashboardStatsDto): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const dashboardMockService = {
  getStats: async (): Promise<ResponseDto<DashboardStatsDto>> => {
    await new Promise(resolve => setTimeout(resolve, 500)) // Simulate network delay

    const data = getStorageData()

    return {
      statusCode: 200,
      message: 'Success',
      data: data
    }
  }
}
