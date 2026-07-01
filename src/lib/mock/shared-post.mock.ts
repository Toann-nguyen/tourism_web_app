import type {
  SharedPostCreateRequestDto,
  SharedPostDto,
  SharedPostListQueryParams,
  SharedPostUpdateRequestDto,
} from '../api/services/category/shared-post/shared-post.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'

const STORAGE_KEY = 'sharedPosts'

export const initialSharedPostMockData: SharedPostDto[] = [
  {
    id: 'sp1',
    topic: 'noi-luu-tru',
    title: 'Trải nghiệm nghỉ dưỡng tại resort ven biển',
    coverImage: '',
    content: '<p>Một trải nghiệm tuyệt vời tại resort ven biển với không gian thoáng đãng và dịch vụ chuyên nghiệp.</p>',
    status: 'active',
    createdAt: '2025-10-20T00:00:00Z',
    updatedAt: '2025-10-20T00:00:00Z',
  },
  {
    id: 'sp2',
    topic: 'am-thuc',
    title: 'Khám phá ẩm thực địa phương',
    coverImage: '',
    content: '<p>Những món ăn đặc sắc của vùng đất này sẽ làm bạn nhớ mãi.</p>',
    status: 'pending',
    createdAt: '2025-10-22T00:00:00Z',
    updatedAt: '2025-10-22T00:00:00Z',
  },
  {
    id: 'sp3',
    topic: 'van-hoa',
    title: 'Lễ hội truyền thống hàng năm',
    coverImage: '',
    content: '<p>Lễ hội mang đậm bản sắc văn hóa dân tộc, thu hút hàng nghìn du khách.</p>',
    status: 'active',
    createdAt: '2025-10-23T00:00:00Z',
    updatedAt: '2025-10-23T00:00:00Z',
  },
  {
    id: 'sp4',
    topic: 'tham-quan',
    title: 'Hành trình khám phá danh lam thắng cảnh',
    coverImage: '',
    content: '<p>Những địa điểm du lịch nổi tiếng không thể bỏ qua trong chuyến đi của bạn.</p>',
    status: 'active',
    createdAt: '2025-10-24T00:00:00Z',
    updatedAt: '2025-10-24T00:00:00Z',
  },
  {
    id: 'sp5',
    topic: 'noi-luu-tru',
    title: 'Homestay giữa thiên nhiên',
    coverImage: '',
    content: '<p>Trải nghiệm sống gần gũi với thiên nhiên tại các homestay địa phương.</p>',
    status: 'inactive',
    createdAt: '2025-10-18T00:00:00Z',
    updatedAt: '2025-10-18T00:00:00Z',
  },
  {
    id: 'sp6',
    topic: 'am-thuc',
    title: 'Đặc sản vùng miền',
    coverImage: '',
    content: '<p>Những món ăn đặc trưng chỉ có tại vùng đất này.</p>',
    status: 'active',
    createdAt: '2025-10-19T00:00:00Z',
    updatedAt: '2025-10-19T00:00:00Z',
  },
  {
    id: 'sp7',
    topic: 'van-hoa',
    title: 'Nghệ thuật truyền thống',
    coverImage: '',
    content: '<p>Khám phá các loại hình nghệ thuật truyền thống độc đáo.</p>',
    status: 'pending',
    createdAt: '2025-10-21T00:00:00Z',
    updatedAt: '2025-10-21T00:00:00Z',
  },
  {
    id: 'sp8',
    topic: 'tham-quan',
    title: 'Di tích lịch sử quan trọng',
    coverImage: '',
    content: '<p>Tham quan các di tích lịch sử có giá trị văn hóa cao.</p>',
    status: 'active',
    createdAt: '2025-10-17T00:00:00Z',
    updatedAt: '2025-10-17T00:00:00Z',
  },
]

const getStorageData = (): SharedPostDto[] => {
  if (typeof window === 'undefined') return initialSharedPostMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialSharedPostMockData)

  return initialSharedPostMockData
}

const setStorageData = (data: SharedPostDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const sharedPostMockService = {
  list: async (
    params?: SharedPostListQueryParams
  ): Promise<ResponsePagingDto<SharedPostDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    let data = getStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => {
        return (
          item.title.toLowerCase().includes(searchLower) ||
          item.content?.toLowerCase().includes(searchLower) ||
          item.topic.toLowerCase().includes(searchLower)
        )
      })
    }

    if (params?.topic) {
      data = data.filter(item => item.topic === params.topic)
    }

    if (params?.status && params.status !== 'all' as 'active' | 'inactive' | 'pending') {
      data = data.filter(item => item.status === params.status)
    }

    if (params?.orderBy) {
      data.sort((a, b) => {
        const aValue = a[params.orderBy as keyof SharedPostDto] as string
        const bValue = b[params.orderBy as keyof SharedPostDto] as string

        if (aValue < bValue) return params.orderDirection === 'asc' ? -1 : 1
        if (aValue > bValue) return params.orderDirection === 'asc' ? 1 : -1

        return 0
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
          orderDirection: params?.orderDirection,
        },
      },
    }
  },

  getById: async (id: string): Promise<ResponseDto<SharedPostDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('Shared post not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item,
    }
  },

  create: async (
    data: SharedPostCreateRequestDto
  ): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const newId = String(Date.now())

    const newItem: SharedPostDto = {
      id: newId,
      topic: data.topic,
      title: data.title,
      coverImage: data.coverImage,
      content: data.content,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    storageData.push(newItem)
    setStorageData(storageData)

    return {
      statusCode: 201,
      message: 'Created successfully',
      data: { id: newId },
    }
  },

  update: async (
    id: string,
    data: SharedPostUpdateRequestDto
  ): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Shared post not found')
    }

    storageData[index] = {
      ...storageData[index],
      ...data,
      topic: data.topic ?? storageData[index].topic,
      title: data.title ?? storageData[index].title,
      coverImage: data.coverImage ?? storageData[index].coverImage,
      content: data.content ?? storageData[index].content,
      updatedAt: new Date().toISOString(),
    }

    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Updated successfully',
      data: { id },
    }
  },

  deleteById: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const filteredData = storageData.filter(item => item.id !== id)

    if (filteredData.length === storageData.length) {
      throw new Error('Shared post not found')
    }

    setStorageData(filteredData)

    return {
      statusCode: 200,
      message: 'Deleted successfully',
      data: { id },
    }
  },

  activate: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const item = storageData.find(d => d.id === id)

    if (!item) {
      throw new Error('Shared post not found')
    }

    item.status = 'active'
    item.updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Activated successfully',
      data: { id },
    }
  },

  suspend: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const item = storageData.find(d => d.id === id)

    if (!item) {
      throw new Error('Shared post not found')
    }

    item.status = 'inactive'
    item.updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Suspended successfully',
      data: { id },
    }
  },
}

