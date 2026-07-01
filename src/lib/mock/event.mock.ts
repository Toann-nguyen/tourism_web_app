import type {
  EventDto,
  EventCreateRequestDto,
  EventUpdateRequestDto,
  EventListQueryParams
} from '@/lib/api/services/category/events/event.service'
import type { ResponseDto, ResponsePagingDto } from '@/lib/api/types/common'
import { Status } from '@/lib/api/utils/enum'

const STORAGE_KEY = 'festivals_events'

// Mock initial data
export const initialMockEvents: EventDto[] = [
  {
    id: '1',
    name: 'Lễ hội Chùa Keo 2026',
    address: 'Xã Duy Nhất, Huyện Vũ Thư, Thái Bình',
    province: 'Thái Bình',
    ward: 'Duy Nhất',
    description: 'Lễ hội truyền thống lớn nhất tỉnh Thái Bình, tôn vinh Thiền sư Dương Không Lộ.',
    topic: 'tam-linh',
    googleMapLink: 'https://maps.google.com/?q=Chua+Keo',
    operatingTime: '08:00 AM - 05:00 PM',
    amenities: ['Bãi đậu xe', 'Nhà hàng'],
    contactPhone: '0123456789',
    managementPhone: '0123456789',
    securityPhone: '0123456788',
    medicalPhone: '0123456787',
    startDate: '2026-10-25T00:00:00Z',
    endDate: '2026-10-30T00:00:00Z',
    images: [],
    status: Status.ACTIVE,
    longitude: 21.044778,
    latitude: 105.847839,
    createdAt: '2025-12-29T00:00:00Z',
    updatedAt: '2025-12-29T00:00:00Z'
  },
  {
    id: '2',
    name: 'Festival Biển Đồng Châu 2026',
    address: 'Bãi biển Đồng Châu, Tiền Hải, Thái Bình',
    province: 'Thái Bình',
    ward: 'Đông Minh',
    description: 'Sự kiện văn hóa du lịch biển với nhiều hoạt động nghệ thuật và thể thao.',
    topic: 'van-hoa',
    googleMapLink: 'https://maps.google.com/?q=Dong+Chau',
    operatingTime: '06:00 AM - 10:00 PM',
    amenities: ['Bãi đậu xe', 'Wifi miễn phí'],
    contactPhone: '0987654321',
    managementPhone: '0987654321',
    securityPhone: '0987654320',
    medicalPhone: '0987654319',
    startDate: '2026-06-15T00:00:00Z',
    endDate: '2026-06-20T00:00:00Z',
    images: [],
    status: Status.DRAFT,
    longitude: 21.044778,
    latitude: 105.847839,
    createdAt: '2025-12-29T00:00:00Z',
    updatedAt: '2025-12-29T00:00:00Z'
  }
]

const getEventStorageData = (): EventDto[] => {
  if (typeof window === 'undefined') return initialMockEvents

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setEventStorageData(initialMockEvents)

  return initialMockEvents
}

const setEventStorageData = (data: EventDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const eventMockService = {
  list: async (params?: EventListQueryParams): Promise<ResponsePagingDto<EventDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    let data = getEventStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(
        item => item.name.toLowerCase().includes(searchLower) || item.address?.toLowerCase().includes(searchLower)
      )
    }

    if (params?.status && params.status !== 'all') {
      data = data.filter(item => item.status === params.status)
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
          totalPage: Math.ceil(data.length / perPage)
        }
      }
    }
  },

  getById: async (id: string): Promise<ResponseDto<EventDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))
    const data = getEventStorageData()
    const item = data.find(d => d.id === id)

    if (!item) throw new Error('Event not found')

    return { statusCode: 200, message: 'Success', data: item }
  },

  create: async (data: EventCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getEventStorageData()
    const newId = String(Date.now())

    const newItem: EventDto = {
      ...data,
      id: newId,
      images: data.images ?? [],
      status: data.status ?? Status.ACTIVE,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as EventDto

    storageData.push(newItem)
    setEventStorageData(storageData)

    return { statusCode: 201, message: 'Created successfully', data: { id: newId } }
  },

  createDraft: async (data: EventCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getEventStorageData()
    const newId = String(Date.now())

    const newItem: EventDto = {
      ...data,
      id: newId,
      images: data.images ?? [],
      status: Status.DRAFT,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } as EventDto

    storageData.push(newItem)
    setEventStorageData(storageData)

    return { statusCode: 201, message: 'Created draft successfully', data: { id: newId } }
  },

  bulkCreate: async (dataList: EventCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getEventStorageData()

    const newItems = dataList.map((data, index) => {
      const newId = String(Date.now() + index)

      return {
        ...data,
        id: newId,
        images: data.images ?? [],
        status: data.status ?? Status.ACTIVE,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as EventDto
    })

    storageData.push(...newItems)
    setEventStorageData(storageData)

    return { statusCode: 201, message: 'Created successfully', data: { count: newItems.length } }
  },

  update: async (id: string, data: EventUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getEventStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) throw new Error('Event not found')
    storageData[index] = {
      ...storageData[index],
      ...data,
      updatedAt: new Date().toISOString()
    } as EventDto
    setEventStorageData(storageData)

    return { statusCode: 200, message: 'Updated successfully', data: { id } }
  },

  deleteById: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getEventStorageData()
    const filteredData = storageData.filter(item => item.id !== id)

    setEventStorageData(filteredData)

    return { statusCode: 200, message: 'Deleted successfully', data: { id } }
  },

  activate: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getEventStorageData()
    const item = storageData.find(d => d.id === id)

    if (item) {
      item.status = Status.ACTIVE
      setEventStorageData(storageData)
    }

    return { statusCode: 200, message: 'Activated successfully', data: { id } }
  },

  suspend: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getEventStorageData()
    const item = storageData.find(d => d.id === id)

    if (item) {
      item.status = Status.INACTIVE
      setEventStorageData(storageData)
    }

    return { statusCode: 200, message: 'Suspended successfully', data: { id } }
  }
}
