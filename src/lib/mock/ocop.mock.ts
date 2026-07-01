import type {
  OcopCreateRequestDto,
  OcopDto,
  OcopListQueryParams,
  OcopUpdateRequestDto
} from '../api/services/ocop/ocop.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'

const STORAGE_KEY = 'ocops'

export const initialOcopMockData: OcopDto[] = [
  {
    id: 'o1',
    name: 'Rượu ngô Men Lá',
    email: 'nguyen.a@example.com',
    phoneNumber: '0912345678',
    description: 'Rượu ngô men lá truyền thống, thơm ngon.',
    images: ['/images/3b7a2669-d3a3-4e5a-9047-a4e72de44ed3.jpeg', '/images/577a4a69-0675-4727-8862-872c49b6e7d6.jpeg'],
    status: 'active',
    address: 'thôn Vệ Linh, xã Sóc Sơn',
    createdAt: '2025-10-20T00:00:00Z',
    updatedAt: '2025-10-20T00:00:00Z'
  },
  {
    id: 'o2',
    name: 'Chè Shan Tuyết',
    email: 'tran.b@example.com',
    phoneNumber: '0987654321',
    description: 'Chè Shan Tuyết cổ thụ, hương vị đậm đà.',
    images: ['/images/7110028a-6d45-4999-a639-40a14ac14d91.jpeg', '/images/b161bc57-1aad-480f-9fb8-860174a3417b.jpeg'],
    status: 'draft',
    address: 'thôn Chòi, xã Sóc Sơn',
    createdAt: '2025-10-22T00:00:00Z',
    updatedAt: '2025-10-22T00:00:00Z'
  },
  {
    id: 'o3',
    name: 'Mật ong Bạc Hà',
    email: 'le.c@example.com',
    phoneNumber: '0909090909',
    description: 'Mật ong bạc hà nguyên chất từ cao nguyên đá.',
    images: ['/images/c3cdff73-c534-4640-b5a6-a519870bbf67.jpeg'],
    status: 'inactive',
    address: 'khu Phố Chợ, xã Sóc Sơn',
    createdAt: '2025-10-18T00:00:00Z',
    updatedAt: '2025-10-18T00:00:00Z'
  }
]

const getStorageData = (): OcopDto[] => {
  if (typeof window === 'undefined') return initialOcopMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialOcopMockData)

  return initialOcopMockData
}

const setStorageData = (data: OcopDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const ocopMockService = {
  list: async (params?: OcopListQueryParams): Promise<ResponsePagingDto<OcopDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    let data = getStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => {
        return (
          item.name.toLowerCase().includes(searchLower) ||
          item.email?.toLowerCase().includes(searchLower) ||
          item.phoneNumber?.toLowerCase().includes(searchLower)
        )
      })
    }

    if (params?.status && params.status !== ('all' as 'active' | 'inactive' | 'draft')) {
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
          totalPage: Math.ceil(data.length / perPage),
          search: params?.search,
          orderBy: params?.orderBy,
          orderDirection: params?.orderDirection
        }
      }
    }
  },

  getById: async (id: string): Promise<ResponseDto<OcopDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('OCOP product not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  create: async (data: OcopCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const newId = String(Date.now())

    const newItem: OcopDto = {
      id: newId,
      name: data.name,
      email: data.email,
      phoneNumber: data.phoneNumber,
      address: data.address,
      description: data.description,
      images: data.images ?? [],
      price: data.price,
      amenities: data.amenities ?? [],
      topic: data.topic,
      googleMapLink: data.googleMapLink,
      status: 'active',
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

  bulkCreate: async (dataList: OcopCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const storageData = getStorageData()
    const now = new Date().toISOString()

    const newItems: OcopDto[] = dataList.map((data, index) => ({
      id: String(Date.now() + index),
      name: data.name,
      email: data.email,
      phoneNumber: data.phoneNumber,
      address: data.address,
      description: data.description,
      images: data.images ?? [],
      price: data.price,
      amenities: data.amenities ?? [],
      topic: data.topic,
      googleMapLink: data.googleMapLink,
      status: 'draft',
      createdAt: now,
      updatedAt: now
    }))

    storageData.push(...newItems)
    setStorageData(storageData)

    return {
      statusCode: 201,
      message: 'Created successfully',
      data: { count: newItems.length }
    }
  },

  update: async (id: string, data: OcopUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('OCOP product not found')
    }

    storageData[index] = {
      ...storageData[index],
      ...data,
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
      throw new Error('OCOP product not found')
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
      throw new Error('OCOP product not found')
    }

    item.status = 'active'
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
      throw new Error('OCOP product not found')
    }

    item.status = 'inactive'
    item.updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Suspended successfully',
      data: { id }
    }
  }
}
