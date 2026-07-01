import type {
  FeedbackCreateRequestDto,
  FeedbackDto,
  FeedbackListQueryParams,
  FeedbackUpdateRequestDto
} from '../api/services/feedback/feedback.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'
import { FeedbacksStatus } from '../api/utils/enum'

const STORAGE_KEY = 'feedbacks'

export const initialFeedbackMockData: FeedbackDto[] = [
  {
    id: 'f1',
    fullName: 'Nguyễn Minh Anh',
    email: 'minh.anh01@gmail.com',
    phoneNumber: '0977658314',
    type: 'gop-y',
    locationType: 'luu-tru',
    locationName: 'Resort Biển Xanh',
    content: 'Dịch vụ rất tốt, nhưng nên bổ sung thêm menu chay.',
    images: [],
    status: FeedbacksStatus.DONE,
    createdAt: '2025-10-20T00:00:00Z',
    updatedAt: '2025-10-20T00:00:00Z'
  },
  {
    id: 'f2',
    fullName: 'Trần Thị Hòa',
    email: 'hoa.tran92@yahoo.com',
    phoneNumber: '0902477153',
    type: 'he-thong',
    locationType: 'diem-du-lich',
    locationName: 'Đỉnh Fansipan',
    content: 'Ứng dụng thỉnh thoảng bị giật khi xem bản đồ.',
    images: [],
    status: FeedbacksStatus.PENDING,
    createdAt: '2025-10-22T00:00:00Z',
    updatedAt: '2025-10-22T00:00:00Z'
  },
  {
    id: 'f3',
    fullName: 'Lê Văn Nam',
    email: 'nam.levn@gmail.com',
    phoneNumber: '0989264830',
    type: 'khac',
    locationType: 'nha-hang',
    locationName: 'Nhà hàng Sông Xanh',
    content: 'Cần cải thiện thời gian chờ món.',
    images: [],
    status: FeedbacksStatus.DONE,
    createdAt: '2025-10-23T00:00:00Z',
    updatedAt: '2025-10-23T00:00:00Z'
  },
  {
    id: 'f4',
    fullName: 'Phạm Thị Mai',
    email: 'mai.pham89@outlook.com',
    phoneNumber: '0936280517',
    type: 'ky-thuat',
    locationType: 'luu-tru',
    locationName: 'Homestay Suối Nguồn',
    content: 'Không upload được ảnh phản ánh.',
    images: [],
    status: FeedbacksStatus.DONE,
    createdAt: '2025-10-18T00:00:00Z',
    updatedAt: '2025-10-18T00:00:00Z'
  },
  {
    id: 'f5',
    fullName: 'Đỗ Quốc Huy',
    email: 'quochuy.do@gmail.com',
    phoneNumber: '0972481536',
    type: 'tai-khoan',
    locationType: 'ocop',
    locationName: 'Cơ sở OCOP Đồng Quê',
    content: 'Không đăng nhập được bằng tài khoản Google.',
    images: [],
    status: FeedbacksStatus.PENDING,
    createdAt: '2025-10-21T00:00:00Z',
    updatedAt: '2025-10-21T00:00:00Z'
  }
]

const getStorageData = (): FeedbackDto[] => {
  if (typeof window === 'undefined') return initialFeedbackMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialFeedbackMockData)

  return initialFeedbackMockData
}

const setStorageData = (data: FeedbackDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const feedbackMockService = {
  list: async (params?: FeedbackListQueryParams): Promise<ResponsePagingDto<FeedbackDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    let data = getStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => {
        return (
          item.fullName.toLowerCase().includes(searchLower) ||
          item.email?.toLowerCase().includes(searchLower) ||
          item.phoneNumber?.toLowerCase().includes(searchLower) ||
          item.content?.toLowerCase().includes(searchLower)
        )
      })
    }

    if (params?.type) {
      data = data.filter(item => item.type === params.type)
    }

    if (params?.status && params.status !== ('all' as 'active' | 'inactive' | 'pending')) {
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

  getById: async (id: string): Promise<ResponseDto<FeedbackDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('Feedback not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  create: async (data: FeedbackCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const newId = String(Date.now())

    const newItem: FeedbackDto = {
      id: newId,
      fullName: data.fullName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      type: data.type,
      locationType: data.locationType,
      locationName: data.locationName,
      content: data.content,
      images: data.images ?? [],
      status: FeedbacksStatus.PENDING,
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

  update: async (id: string, data: FeedbackUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Feedback not found')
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
      throw new Error('Feedback not found')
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
      throw new Error('Feedback not found')
    }

    item.status = FeedbacksStatus.DONE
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
      throw new Error('Feedback not found')
    }

    item.status = FeedbacksStatus.DONE
    item.updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Suspended successfully',
      data: { id }
    }
  }
}
