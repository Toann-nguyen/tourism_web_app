import type {
  TouristDestinationDto,
  TouristDestinationCreateRequestDto,
  TouristDestinationUpdateRequestDto,
  TouristDestinationListQueryParams
} from '../api/services/category/tourism/tourist-destination.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'
import { Status } from '../api/utils/enum'

const STORAGE_KEY = 'tourist_destinations'

// Mock initial data
export const initialMockData: TouristDestinationDto[] = [
  {
    id: '1',
    name: 'Đền Trần Thái Bình',
    address: 'Xã Tiến Đức, Huyện Hưng Hà, Thái Bình',
    province: 'Thái Bình',
    ward: 'Tiến Đức',
    description: 'Khu di tích Lịch sử Văn hóa Quốc gia, nơi thờ cúng các vị vua triều Trần.',
    images: [],
    status: Status.ACTIVE,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: '2',
    name: 'Bãi biển Đồng Châu',
    address: 'Xã Đông Minh, Huyện Tiền Hải, Thái Bình',
    province: 'Thái Bình',
    ward: 'Đông Minh',
    description: 'Địa điểm du lịch biển nổi tiếng của tỉnh Thái Bình, nơi có rừng phi lao và cồn Vành.',
    images: [],
    status: Status.DRAFT,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: '3',
    name: 'Công viên 30/6 Thái Bình',
    address: 'Phường Lê Hồng Phong, TP Thái Bình, Thái Bình',
    province: 'Thái Bình',
    ward: 'Lê Hồng Phong',
    description: 'Công viên trung tâm thành phố, nơi vui chơi, thư giãn của người dân.',
    images: [],
    status: Status.ACTIVE,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: '4',
    name: 'Đèo Hải Vân',
    address: 'Thị trấn Lăng Cô, Huyện Phú Lộc, Thừa Thiên Huế',
    province: 'Thừa Thiên Huế',
    ward: 'Lăng Cô',
    description: 'Thiên hạ đệ nhất hùng quan, có đường hầm xuyên núi hiện đại.',
    images: [],
    status: Status.ACTIVE,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: '5',
    name: 'Bảo tàng Lịch sử Quốc gia',
    address: 'Phường Tràng Tiền, Quận Hoàn Kiếm, Hà Nội',
    province: 'Hà Nội',
    ward: 'Tràng Tiền',
    description: 'Nơi lưu giữ và trưng bày hiện vật lịch sử Việt Nam từ thời tiền sử đến hiện đại.',
    images: [],
    status: Status.ACTIVE,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: '6',
    name: 'Dinh Độc Lập',
    address: 'Phường Bến Thành, Quận 1, TP. Hồ Chí Minh',
    province: 'TP. Hồ Chí Minh',
    ward: 'Bến Thành',
    description: 'Di tích lịch sử quan trọng, chứng nhân của nhiều sự kiện lịch sử.',
    images: [],
    status: Status.ACTIVE,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: '7',
    name: 'Quần thể danh thắng Tràng An',
    address: 'Xã Trường Yên, Huyện Hoa Lư, Ninh Bình',
    province: 'Ninh Bình',
    ward: 'Trường Yên',
    description: 'Di sản thế giới kép đầu tiên của Việt Nam, nổi tiếng với hệ thống hang động và cảnh quan núi đá vôi.',
    images: [],
    status: Status.DRAFT,
    createdAt: '2025-10-30T00:00:00Z',
    updatedAt: '2025-10-30T00:00:00Z'
  },
  {
    id: '8',
    name: 'Chợ nổi Cái Răng',
    address: 'Phường Lê Bình, Quận Cái Răng, Cần Thơ',
    province: 'Cần Thơ',
    ward: 'Lê Bình',
    description: 'Chợ nổi lớn và nổi tiếng nhất vùng Đồng bằng sông Cửu Long.',
    images: [],
    status: Status.ACTIVE,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: '9',
    name: 'Vườn Quốc gia Phong Nha - Kẻ Bàng',
    address: 'Thị trấn Phong Nha, Huyện Bố Trạch, Quảng Bình',
    province: 'Quảng Bình',
    ward: 'Phong Nha',
    description: 'Di sản Thiên nhiên Thế giới với hệ thống hang động đá vôi ngoạn mục.',
    images: [],
    status: Status.ACTIVE,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  },
  {
    id: '10',
    name: 'Thác Prenn',
    address: 'Phường 3, TP Đà Lạt, Lâm Đồng',
    province: 'Lâm Đồng',
    ward: 'Phường 3',
    description: 'Thác nước đẹp nằm ngay cửa ngõ vào thành phố Đà Lạt.',
    images: [],
    status: Status.ACTIVE,
    createdAt: '2025-10-25T00:00:00Z',
    updatedAt: '2025-10-25T00:00:00Z'
  }
]

// Helper functions for sessionStorage
const getStorageData = (): TouristDestinationDto[] => {
  if (typeof window === 'undefined') return initialMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  // Initialize with mock data if empty
  setStorageData(initialMockData)

  return initialMockData
}

const setStorageData = (data: TouristDestinationDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

// Mock service functions
export const touristDestinationMockService = {
  list: async (params?: TouristDestinationListQueryParams): Promise<ResponsePagingDto<TouristDestinationDto>> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300))

    let data = getStorageData()

    // Apply search filter
    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(
        item =>
          item.name.toLowerCase().includes(searchLower) ||
          item.address?.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower)
      )
    }

    // Apply status filter
    if (params?.status && params.status !== ('all' as 'active' | 'inactive' | 'pending' | 'draft')) {
      data = data.filter(item => item.status === params.status)
    }

    // Apply sorting
    if (params?.orderBy) {
      data.sort((a, b) => {
        const aValue = a[params.orderBy as keyof TouristDestinationDto] as string
        const bValue = b[params.orderBy as keyof TouristDestinationDto] as string

        if (aValue < bValue) return params.orderDirection === 'asc' ? -1 : 1
        if (aValue > bValue) return params.orderDirection === 'asc' ? 1 : -1

        return 0
      })
    }

    // Apply pagination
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

  getById: async (id: string): Promise<ResponseDto<TouristDestinationDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('Tourist destination not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  create: async (data: TouristDestinationCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const newId = String(Date.now())

    const newItem: TouristDestinationDto = {
      id: newId,
      name: data.name,
      address: data.address,
      province: data.province,
      ward: data.ward,
      topic: data.topic,
      description: data.description,
      images: data.images ?? [],
      googleMapLink: (data as any).googleMapLink,
      operatingTime: (data as any).operatingTime,
      price: (data as any).price,
      amenities: (data as any).amenities,
      contactPhone: (data as any).contactPhone,
      managementPhone: (data as any).managementPhone,
      securityPhone: (data as any).securityPhone,
      medicalPhone: (data as any).medicalPhone,
      latitude: (data as any).latitude,
      longitude: (data as any).longitude,
      tour360Link: (data as any).tour360Link,
      tour360Description: (data as any).tour360Description,
      tour360GuideLink: (data as any).tour360GuideLink,
      status: data.status || Status.ACTIVE,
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

  createDraft: async (data: TouristDestinationCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const newId = String(Date.now())

    const newItem: TouristDestinationDto = {
      id: newId,
      name: data.name,
      address: data.address,
      province: data.province,
      ward: data.ward,
      topic: data.topic,
      description: data.description,
      images: data.images ?? [],
      googleMapLink: (data as any).googleMapLink,
      operatingTime: (data as any).operatingTime,
      price: (data as any).price,
      amenities: (data as any).amenities,
      contactPhone: (data as any).contactPhone,
      managementPhone: (data as any).managementPhone,
      securityPhone: (data as any).securityPhone,
      medicalPhone: (data as any).medicalPhone,
      latitude: (data as any).latitude,
      longitude: (data as any).longitude,
      tour360Link: (data as any).tour360Link,
      tour360Description: (data as any).tour360Description,
      tour360GuideLink: (data as any).tour360GuideLink,
      status: data.status || Status.DRAFT,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    storageData.push(newItem)
    setStorageData(storageData)

    return {
      statusCode: 201,
      message: 'Draft saved successfully',
      data: { id: newId }
    }
  },

  update: async (id: string, data: TouristDestinationUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Tourist destination not found')
    }

    storageData[index] = {
      ...storageData[index],
      ...data,
      province: data.province ?? storageData[index].province ?? '',
      ward: data.ward ?? storageData[index].ward ?? '',
      images: data.images ?? storageData[index].images ?? [],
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
      throw new Error('Tourist destination not found')
    }

    setStorageData(filteredData)

    return {
      statusCode: 200,
      message: 'Deleted successfully',
      data: { id }
    }
  },

  activate: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const item = storageData.find(d => d.id === id)

    if (!item) {
      throw new Error('Tourist destination not found')
    }

    item.status = Status.ACTIVE
    item.updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Activated successfully',
      data: { id }
    }
  },

  suspend: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const item = storageData.find(d => d.id === id)

    if (!item) {
      throw new Error('Tourist destination not found')
    }

    item.status = Status.INACTIVE
    item.updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Suspended successfully',
      data: { id }
    }
  },

  bulkCreate: async (dataList: TouristDestinationCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const storageData = getStorageData()

    const newItems: TouristDestinationDto[] = dataList.map(data => ({
      id: String(Date.now()) + Math.random().toString(36).substr(2, 5),
      name: data.name,
      address: data.address,
      province: data.province,
      ward: data.ward,
      topic: data.topic,
      description: data.description,
      images: data.images ?? [],
      googleMapLink: data.googleMapLink,
      operatingTime: data.operatingTime,
      price: data.price,
      amenities: data.amenities,
      contactPhone: data.contactPhone,
      managementPhone: (data as any).managementPhone,
      securityPhone: (data as any).securityPhone,
      medicalPhone: (data as any).medicalPhone,
      latitude: (data as any).latitude,
      longitude: (data as any).longitude,
      tour360Link: (data as any).tour360Link,
      tour360Description: (data as any).tour360Description,
      tour360GuideLink: (data as any).tour360GuideLink,
      status: data.status || Status.DRAFT,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }))

    setStorageData([...newItems, ...storageData])

    return {
      statusCode: 201,
      message: 'Bulk created successfully',
      data: { count: newItems.length }
    }
  }
}
