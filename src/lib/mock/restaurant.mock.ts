import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../api/types/common'
import { Status } from '../api/utils/enum'

export interface RestaurantDto {
  latitude: number
  longitude: number
  id: string
  name: string
  type: string
  phoneNumber?: string
  address?: string
  description?: string
  images?: string[]
  googleMapLink?: string
  operatingTime?: string
  price?: string
  amenities?: string[]
  status: Status
  createdAt?: string
  updatedAt?: string
}

const STORAGE_KEY = 'category_restaurants'

const getRestaurants = (): RestaurantDto[] => {
  if (typeof window === 'undefined') {
    return []
  }

  const stored = localStorage.getItem(STORAGE_KEY)

  return stored ? JSON.parse(stored) : []
}

const saveRestaurants = (items: RestaurantDto[]) => {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

// Initial mock data
if (typeof window !== 'undefined' && !localStorage.getItem(STORAGE_KEY)) {
  const initialData: RestaurantDto[] = [
    {
      id: '1',
      name: 'Nhà hàng Sen Tây Hồ',
      type: 'nha_hang',
      phoneNumber: '02437199242',
      address: '614 Lạc Long Quân, Tây Hồ, Hà Nội',
      description: 'Nhà hàng buffet nổi tiếng tại Hà Nội với view hồ Tây tuyệt đẹp.',
      images: [],
      googleMapLink: 'https://goo.gl/maps/abc123',
      operatingTime: '08:00 AM - 10:00 PM',
      price: '200.000 - 500.000đ',
      amenities: ['Đỗ xe', 'Wifi', 'Máy lạnh', 'Phòng VIP'],
      status: Status.ACTIVE,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      latitude: 21.044778,
      longitude: 105.847839
    },
    {
      id: '2',
      name: 'Nhà hàng Ngon',
      type: 'quan_an',
      phoneNumber: '02439428162',
      address: '18 Phan Bội Châu, Hoàn Kiếm, Hà Nội',
      description: 'Nơi hội tụ tinh hoa ẩm thực ba miền.',
      images: [],
      googleMapLink: 'https://goo.gl/maps/def456',
      operatingTime: '07:00 AM - 11:00 PM',
      price: '50.000 - 200.000đ',
      amenities: ['Wifi', 'Máy lạnh'],
      status: Status.ACTIVE,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      latitude: 21.044778,
      longitude: 105.847839
    }
  ]

  saveRestaurants(initialData)
}

export const restaurantMockService = {
  list: async (
    params?: PaginationRequest & { search?: string; status?: string }
  ): Promise<ResponsePagingDto<RestaurantDto>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    let items = getRestaurants()

    if (params?.search) {
      const search = params.search.toLowerCase()

      items = items.filter(i => i.name.toLowerCase().includes(search) || i.address?.toLowerCase().includes(search))
    }

    if (params?.status && params.status !== 'all') {
      items = items.filter(i => i.status === params.status)
    }

    const page = params?.page || 1
    const perPage = params?.perPage || 10
    const total = items.length
    const data = items.slice((page - 1) * perPage, page * perPage)

    return {
      statusCode: 200,
      message: 'Success',
      data,
      _metadata: {
        pagination: {
          page,
          perPage,
          total,
          totalPage: Math.ceil(total / perPage)
        }
      }
    }
  },

  getById: async (id: string): Promise<ResponseDto<RestaurantDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const items = getRestaurants()
    const item = items.find(i => i.id === id)

    if (!item) {
      throw new Error('Not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  create: async (data: any): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const items = getRestaurants()
    const newId = Math.random().toString(36).substring(7)

    // Handle rawFiles - create fake URLs
    let imageUrls: string[] = []

    if (data.rawFiles && data.rawFiles.length > 0) {
      imageUrls = data.rawFiles.map((file: File) => URL.createObjectURL(file))
    } else if (data.images && data.images.length > 0) {
      imageUrls = data.images
    }

    const newItem: RestaurantDto = {
      ...data,
      id: newId,
      images: imageUrls,
      status: 'active',
      createdAt: new Date().toISOString()
    }

    items.unshift(newItem)
    saveRestaurants(items)

    return {
      statusCode: 201,
      message: 'Created',
      data: { id: newId }
    }
  },

  createDraft: async (data: any): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const items = getRestaurants()
    const newId = Math.random().toString(36).substring(7)

    // Handle rawFiles - create fake URLs
    let imageUrls: string[] = []

    if (data.rawFiles && data.rawFiles.length > 0) {
      imageUrls = data.rawFiles.map((file: File) => URL.createObjectURL(file))
    } else if (data.images && data.images.length > 0) {
      imageUrls = data.images
    }

    const newItem: RestaurantDto = {
      ...data,
      id: newId,
      images: imageUrls,
      status: 'draft',
      createdAt: new Date().toISOString()
    }

    items.unshift(newItem)
    saveRestaurants(items)

    return {
      statusCode: 201,
      message: 'Draft created',
      data: { id: newId }
    }
  },

  update: async (id: string, data: any): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const items = getRestaurants()
    const index = items.findIndex(i => i.id === id)

    if (index === -1) {
      throw new Error('Not found')
    }

    // Handle rawFiles (newly uploaded files) - create fake URLs
    let newImageUrls: string[] = []

    if (data.rawFiles && data.rawFiles.length > 0) {
      newImageUrls = data.rawFiles.map((file: File, idx: number) => {
        // Create fake URL for uploaded file
        return URL.createObjectURL(file)
      })
    }

    // Merge existing images with new uploaded images
    const allImages = [...(data.images || []), ...newImageUrls]

    items[index] = {
      ...items[index],
      ...data,
      images: allImages,
      updatedAt: new Date().toISOString()
    }
    saveRestaurants(items)

    return {
      statusCode: 200,
      message: 'Updated',
      data: { id }
    }
  },

  deleteById: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    let items = getRestaurants()

    items = items.filter(i => i.id !== id)
    saveRestaurants(items)

    return {
      statusCode: 200,
      message: 'Deleted',
      data: { id }
    }
  },

  activate: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.update(id, { status: 'active' })
  },

  suspend: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return restaurantMockService.update(id, { status: 'inactive' })
  },

  bulkCreate: async (dataList: any[]): Promise<ResponseDto<{ count: number }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const items = getRestaurants()

    const newItems = dataList.map((data, index) => ({
      ...data,
      id: Math.random().toString(36).substring(7) + index,
      status: 'active',
      createdAt: new Date().toISOString()
    }))

    items.unshift(...newItems)
    saveRestaurants(items)

    return {
      statusCode: 201,
      message: 'Success',
      data: { count: newItems.length }
    }
  }
}
