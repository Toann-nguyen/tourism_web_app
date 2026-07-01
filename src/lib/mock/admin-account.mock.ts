import type {
  AdminAccountDto,
  AdminAccountListQueryParams,
  AdminAccountCreateRequestDto,
  AdminAccountLoginSessionDto,
  AdminAccountLoginSessionQueryParams
} from '../api/services/admin-account/admin-account.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'
import { Role, Status } from '../api/utils/enum'

const STORAGE_KEY = 'admin_accounts_v1'

export const initialAdminAccountMockData: AdminAccountDto[] = [
  {
    id: '1',
    fullName: 'Nguyễn Văn A',
    email: 'admin1@gmail.com',
    phoneNumber: '0901234567',
    status: Status.ACTIVE,
    role: Role.ADMIN,
    password: 'password123',
    createdAt: '2023-11-01T00:00:00Z',
    updatedAt: '2023-11-01T00:00:00Z'
  },
  {
    id: '2',
    fullName: 'Phạm Thị B',
    email: 'user1@gmail.com',
    phoneNumber: '0901234568',
    status: Status.ACTIVE,
    role: Role.EDITOR,
    password: 'password123',
    createdAt: '2023-11-02T00:00:00Z',
    updatedAt: '2023-11-02T00:00:00Z'
  },
  {
    id: '3',
    fullName: 'Trần Thị C',
    email: 'admin2@gmail.com',
    phoneNumber: '0901234569',
    status: Status.ACTIVE,
    role: Role.EDITOR,
    password: 'password123',
    createdAt: '2023-11-03T00:00:00Z',
    updatedAt: '2023-11-03T00:00:00Z'
  }
]

const getStorageData = (): AdminAccountDto[] => {
  if (typeof window === 'undefined') return initialAdminAccountMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialAdminAccountMockData)

  return initialAdminAccountMockData
}

const setStorageData = (data: AdminAccountDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

const SESSIONS_STORAGE_KEY = 'admin_login_sessions_v1'

const defaultLoginSessions = [
  { id: '1', session: 'Hà Nội - Chrome trên Windows', date: '01/01/2025' },
  { id: '2', session: 'Hà Nội - Safari trên iPhone', date: '02/01/2025' },
  { id: '3', session: 'Hà Nội - Safari trên iPhone', date: '03/01/2025' }
]

const getSessionsStorageData = (): Record<string, AdminAccountLoginSessionDto[]> => {
  if (typeof window === 'undefined') return { '1': defaultLoginSessions }

  try {
    const stored = sessionStorage.getItem(SESSIONS_STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading sessions from sessionStorage:', error)
  }

  const initialData = { '1': defaultLoginSessions }

  setSessionsStorageData(initialData)

  return initialData
}

const setSessionsStorageData = (data: Record<string, AdminAccountLoginSessionDto[]>): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing sessions to sessionStorage:', error)
  }
}

export const adminAccountMockService = {
  list: async (params?: AdminAccountListQueryParams): Promise<ResponsePagingDto<AdminAccountDto>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    let data = getStorageData()

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => {
        return (
          item.fullName.toLowerCase().includes(searchLower) ||
          item.email.toLowerCase().includes(searchLower) ||
          item.phoneNumber.toLowerCase().includes(searchLower)
        )
      })
    }

    if (params?.status && params.status !== ('all' as Status)) {
      data = data.filter(item => item.status === params.status)
    }

    if (params?.role && params.role !== ('all' as Role)) {
      data = data.filter(item => item.role === params.role)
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

  getById: async (id: string): Promise<ResponseDto<AdminAccountDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('Admin account not found')
    }

    return {
      statusCode: 200,
      message: 'Success',
      data: item
    }
  },

  deleteById: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const filteredData = storageData.filter(item => item.id !== id)

    if (filteredData.length === storageData.length) {
      throw new Error('Admin account not found')
    }

    setStorageData(filteredData)

    return {
      statusCode: 200,
      message: 'Deleted successfully',
      data: { id }
    }
  },

  create: async (data: AdminAccountCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()

    const newItem: AdminAccountDto = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      status: Status.ACTIVE,
      role: data.role || Role.USER,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setStorageData([newItem, ...storageData])

    return {
      statusCode: 201,
      message: 'Created successfully',
      data: { id: newItem.id }
    }
  },

  update: async (id: string, data: AdminAccountCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))
    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Admin account not found')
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

  activate: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Admin account not found')
    }

    storageData[index].status = Status.ACTIVE
    storageData[index].updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Activated successfully',
      data: { id }
    }
  },

  suspend: async (id: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Admin account not found')
    }

    storageData[index].status = Status.INACTIVE
    storageData[index].updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Suspended successfully',
      data: { id }
    }
  },
  getLoginSessions: async (
    id: string,
    params?: AdminAccountLoginSessionQueryParams
  ): Promise<ResponsePagingDto<AdminAccountLoginSessionDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const sessionsMap = getSessionsStorageData()
    let data: AdminAccountLoginSessionDto[] = sessionsMap[id] || defaultLoginSessions

    if (params?.search) {
      const searchLower = params.search.toLowerCase()

      data = data.filter(item => item.session.toLowerCase().includes(searchLower))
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

  terminateSession: async (id: string, sessionId: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const sessionsMap = getSessionsStorageData()
    const userSessions = sessionsMap[id] || defaultLoginSessions

    sessionsMap[id] = userSessions.filter(session => session.id !== sessionId)
    setSessionsStorageData(sessionsMap)

    return {
      statusCode: 200,
      message: 'Session terminated successfully',
      data: { id: sessionId }
    }
  },

  assignRole: async (id: string, roleId: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Admin account not found')
    }

    storageData[index].role = roleId as any
    storageData[index].updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Role assigned successfully',
      data: { id }
    }
  },

  resetPassword: async (id: string, _data: { password?: string }): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('Admin account not found')
    }

    storageData[index].updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Password reset successfully',
      data: { id }
    }
  },

  bulkCreate: async (dataList: AdminAccountCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    await new Promise(resolve => setTimeout(resolve, 500))

    const storageData = getStorageData()

    const newItems: AdminAccountDto[] = dataList.map(data => ({
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      status: Status.ACTIVE,
      role: data.role || Role.USER,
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
