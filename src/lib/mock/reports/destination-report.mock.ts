import type {
  DestinationReportDto,
  DestinationReportListQueryParams,
  DestinationReportCreateRequestDto
} from '@/lib/api/services/reports/destination-report.service'
import type { ResponseDto, ResponsePagingDto } from '@/lib/api/types/common'

const STORAGE_KEY = 'destination_reports_v1'

const MOCK_DESTINATIONS = [
  'Di tích quốc gia đặc biệt đền Sóc',
  'Di tích quốc gia đình Dược Hạ',
  'Di tích quốc gia đền Sọ (Tam Tổng)',
  'Di tích Thành phố đình Liên Lý',
  'Di tích Thành phố đình Hoàng Dương',
  'Di tích thành phố đình Mai Nội'
]

export const initialDestinationReportMockData = Array.from({ length: 50 }).map((_, i) => {
  const name = MOCK_DESTINATIONS[i % MOCK_DESTINATIONS.length]

  const startDate = new Date('2025-10-01T08:00:00.000Z')

  const createdDate = new Date(startDate)

  createdDate.setDate(startDate.getDate() + i * 9)

  return {
    id: (i + 1).toString(),
    name: name,
    address: 'Sóc Sơn, Hà Nội',
    propagandaPosts: 10 + ((i * 3) % 40),
    interests: 1000 + ((i * 123) % 4000),
    feedbacks: (i * 7) % 20,
    status: i % 7 === 0 ? 'pending' : 'active',
    createdAt: createdDate.toISOString()
  } as DestinationReportDto
})

const getStorageData = (): DestinationReportDto[] => {
  if (typeof window === 'undefined') return initialDestinationReportMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) return JSON.parse(stored)
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialDestinationReportMockData)

  return initialDestinationReportMockData
}

const setStorageData = (data: DestinationReportDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const destinationReportMockService = {
  getStats: async (params?: DestinationReportListQueryParams): Promise<ResponsePagingDto<DestinationReportDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    let data = getStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => item.name.toLowerCase().includes(searchLower))
    }

    if (params?.status && params.status !== ('all' as any)) {
      data = data.filter(item => item.status === params.status)
    }

    // Date range filtering
    if (params?.fromDate || params?.toDate) {
      data = data.filter(item => {
        const itemDate = new Date(item.createdAt)
        const from = params.fromDate ? new Date(params.fromDate) : null
        const to = params.toDate ? new Date(params.toDate) : null

        if (from && to) {
          return itemDate >= from && itemDate <= to
        } else if (from) {
          return itemDate >= from
        } else if (to) {
          return itemDate <= to
        }

        return true
      })
    }

    data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const page = params?.page || 1
    const perPage = params?.perPage || 10
    const start = (page - 1) * perPage
    const end = start + perPage
    const paginatedData = data.slice(start, end)

    return {
      statusCode: 200,
      message: 'Success',
      data: paginatedData,
      _metadata: {
        pagination: {
          page,
          perPage,
          total: data.length,
          totalPage: Math.ceil(data.length / perPage),
          search: params?.search
        }
      }
    }
  },

  getById: async (id: string): Promise<ResponseDto<DestinationReportDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))
    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) throw new Error('Report not found')

    return { statusCode: 200, message: 'Success', data: item }
  },

  create: async (data: DestinationReportCreateRequestDto): Promise<ResponseDto<DestinationReportDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getStorageData()

    const newItem: DestinationReportDto = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      interests: data.interests || 0,
      feedbacks: data.feedbacks || 0,
      propagandaPosts: data.propagandaPosts || 0,
      status: data.status || 'active',
      createdAt: new Date().toISOString()
    } as DestinationReportDto

    setStorageData([newItem, ...storageData])

    return { statusCode: 201, message: 'Created successfully', data: newItem }
  },

  update: async (id: string, data: DestinationReportCreateRequestDto): Promise<ResponseDto<DestinationReportDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) throw new Error('Report not found')

    storageData[index] = { ...storageData[index], ...data }
    setStorageData(storageData)

    return { statusCode: 200, message: 'Updated successfully', data: storageData[index] }
  },

  delete: async (id: string): Promise<ResponseDto<void>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getStorageData()
    const filteredData = storageData.filter(item => item.id !== id)

    if (filteredData.length === storageData.length) throw new Error('Report not found')

    setStorageData(filteredData)

    return { statusCode: 200, message: 'Deleted successfully', data: undefined }
  },

  activate: async (id: string): Promise<ResponseDto<void>> => {
    await new Promise(resolve => setTimeout(resolve, 200))
    const storageData = getStorageData()
    const item = storageData.find(d => d.id === id)

    if (item) {
      item.status = 'active'
      setStorageData(storageData)
    }

    return { statusCode: 200, message: 'Activated', data: undefined }
  },

  suspend: async (id: string): Promise<ResponseDto<void>> => {
    await new Promise(resolve => setTimeout(resolve, 200))
    const storageData = getStorageData()
    const item = storageData.find(d => d.id === id)

    if (item) {
      item.status = 'inactive'
      setStorageData(storageData)
    }

    return { statusCode: 200, message: 'Suspended', data: undefined }
  }
}
