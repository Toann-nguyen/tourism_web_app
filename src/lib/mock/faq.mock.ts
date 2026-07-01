import type {
  FaqCreateRequestDto,
  FaqDto,
  FaqListQueryParams,
  FaqUpdateRequestDto
} from '../api/services/faq/faq.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'

const STORAGE_KEY = 'faqs'

export const initialFaqMockData: FaqDto[] = [
  {
    id: 'faq1',
    question: 'Sóc Sơn nằm ở đâu và cách trung tâm Hà Nội bao xa?',
    answer:
      'Sóc Sơn là xã phía Bắc Hà Nội, cách trung tâm khoảng 35-40 km (khoảng 1 giờ đi xe). Đây là vùng đất có nhiều di tích lịch sử và cảnh quan thiên nhiên đẹp.',
    order: 1,
    createdAt: '2025-10-20T00:00:00Z',
    updatedAt: '2025-10-20T00:00:00Z'
  },
  {
    id: 'faq2',
    question: 'Có thể đi Sóc Sơn bằng phương tiện công cộng không?',
    answer:
      'Có, bạn có thể đi bằng xe buýt từ bến xe Mỹ Đình hoặc bến xe Yên Nghĩa. Ngoài ra còn có các tuyến xe khách đi qua Sóc Sơn.',
    order: 2,
    createdAt: '2025-10-21T00:00:00Z',
    updatedAt: '2025-10-21T00:00:00Z'
  },
  {
    id: 'faq3',
    question: 'Sóc Sơn có những điểm du lịch nào nổi tiếng?',
    answer:
      'Sóc Sơn có nhiều điểm du lịch như Đền Sóc (Đền Gióng), Chùa Non Nước, Hồ Đồng Quan, và các làng nghề truyền thống.',
    order: 3,
    createdAt: '2025-10-22T00:00:00Z',
    updatedAt: '2025-10-22T00:00:00Z'
  },
  {
    id: 'faq4',
    question: 'Thời gian tốt nhất để tham quan Sóc Sơn là khi nào?',
    answer:
      'Mùa xuân (tháng 2-4) và mùa thu (tháng 9-11) là thời điểm lý tưởng nhất. Đặc biệt là dịp Lễ hội Gióng vào tháng Giêng âm lịch.',
    order: 4,
    createdAt: '2025-10-23T00:00:00Z',
    updatedAt: '2025-10-23T00:00:00Z'
  },
  {
    id: 'faq5',
    question: 'Sóc Sơn có lễ hội truyền thống nào nổi bật?',
    answer:
      'Có Lễ hội Gióng (Đền Sóc) vào ngày 6 tháng Giêng âm lịch - di sản phi vật thể đại diện của nhân loại được UNESCO công nhận.',
    order: 5,
    createdAt: '2025-10-24T00:00:00Z',
    updatedAt: '2025-10-24T00:00:00Z'
  },
  {
    id: 'faq6',
    question: 'Có chỗ lưu trú nào ở Sóc Sơn không?',
    answer:
      'Sóc Sơn có một số homestay và nhà nghỉ. Bạn có thể tìm thông tin chi tiết về các địa điểm lưu trú trên website này.',
    order: 6,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: 'faq7',
    question: 'Sóc Sơn nằm ở đâu và cách trung tâm Hà Nội bao xa?',
    answer:
      'Sóc Sơn là xã phía Bắc Hà Nội, cách trung tâm khoảng 35-40 km (khoảng 1 giờ đi xe). Đây là vùng đất có nhiều di tích lịch sử và cảnh quan thiên nhiên đẹp.',
    order: 1,
    createdAt: '2025-10-20T00:00:00Z',
    updatedAt: '2025-10-20T00:00:00Z'
  }
]

const getStorageData = (): FaqDto[] => {
  if (typeof window === 'undefined') return initialFaqMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialFaqMockData)

  return initialFaqMockData
}

const setStorageData = (data: FaqDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const faqMockService = {
  list: async (params?: FaqListQueryParams): Promise<ResponsePagingDto<FaqDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    let data = getStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => {
        return item.question.toLowerCase().includes(searchLower) || item.answer.toLowerCase().includes(searchLower)
      })
    }

    if (params?.orderBy) {
      data.sort((a, b) => {
        let aValue: any = a[params.orderBy as keyof FaqDto]
        let bValue: any = b[params.orderBy as keyof FaqDto]

        if (params.orderBy === 'order') {
          aValue = a.order ?? 999
          bValue = b.order ?? 999
        }

        if (aValue < bValue) return params.orderDirection === 'asc' ? -1 : 1
        if (aValue > bValue) return params.orderDirection === 'asc' ? 1 : -1

        return 0
      })
    } else {
      // Default sort by order
      data.sort((a, b) => {
        const aOrder = a.order ?? 999
        const bOrder = b.order ?? 999

        return aOrder - bOrder
      })
    }

    const page = params?.page || 1
    const perPage = params?.perPage || 10
    const startIndex = (page - 1) * perPage
    const endIndex = startIndex + perPage
    const paginatedData = data.slice(startIndex, endIndex)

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
          search: params?.search,
          orderBy: params?.orderBy,
          orderDirection: params?.orderDirection
        }
      }
    }
  },

  getById: async (id: string): Promise<ResponseDto<FaqDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('FAQ not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  create: async (data: FaqCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const newId = String(Date.now())
    const maxOrder = Math.max(...storageData.map(item => item.order ?? 0), 0)

    const newItem: FaqDto = {
      id: newId,
      question: data.question,
      answer: data.answer,
      order: data.order ?? maxOrder + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    storageData.push(newItem)
    setStorageData(storageData)

    return {
      statusCode: 201,
      message: 'Created successfully',
      data: { id: newId }
    }
  },

  update: async (id: string, data: FaqUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('FAQ not found')
    }

    storageData[index] = {
      ...storageData[index],
      ...data,
      question: data.question ?? storageData[index].question,
      answer: data.answer ?? storageData[index].answer,
      order: data.order ?? storageData[index].order,
      updatedAt: new Date().toISOString()
    }

    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Updated successfully',
      data: { id }
    }
  },

  deleteById: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const filteredData = storageData.filter(item => item.id !== id)

    if (filteredData.length === storageData.length) {
      throw new Error('FAQ not found')
    }

    setStorageData(filteredData)

    return {
      statusCode: 200,
      message: 'Deleted successfully',
      data: { id }
    }
  }
}
