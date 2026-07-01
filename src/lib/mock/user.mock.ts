import type { UserDto, UserListQueryParams, UserCreateRequestDto } from '../api/services/user/user.service'
import type { ResponseDto, ResponsePagingDto } from '../api/types/common'
import { Status, Gender } from '../api/utils/enum'

const STORAGE_KEY = 'users'

export const initialUserMockData: UserDto[] = [
  {
    id: '1',
    fullName: 'Trần Thị Khánh Ngân',
    email: 'nganntk@email.com',
    phoneNumber: '0905123456',
    status: Status.ACTIVE,
    gender: Gender.FEMALE,
    birthday: '01/01/1998',
    address: 'KĐT Smart City, S203, Tây Mỗ, Nam Từ Liêm',
    roleId: 'admin',
    role: { id: 'admin', name: 'Admin' },
    avatar: '/images/avatars/1.png',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z'
  },
  {
    id: '2',
    fullName: 'Trần Thị Hòa',
    email: 'hoa.tran92@yahoo.com',
    phoneNumber: '0902 477 153',
    status: Status.ACTIVE,
    gender: Gender.FEMALE,
    birthday: '15/05/1992',
    address: 'Hà Nội',
    roleId: 'user',
    role: { id: 'user', name: 'User' },
    avatar: 'https://ui-avatars.com/api/?name=Tran+Thi+Hoa&background=random',
    createdAt: '2023-10-21T00:00:00Z',
    updatedAt: '2023-10-21T00:00:00Z'
  },
  {
    id: '3',
    fullName: 'Lê Văn Nam',
    email: 'nam.levn@gmail.com',
    phoneNumber: '0989 264 830',
    status: Status.ACTIVE,
    gender: Gender.MALE,
    birthday: '20/12/1990',
    address: 'Hà Nội',
    roleId: 'user',
    role: { id: 'user', name: 'User' },
    avatar: 'https://i.pravatar.cc/150?u=3',
    createdAt: '2023-10-22T00:00:00Z',
    updatedAt: '2023-10-22T00:00:00Z'
  }
]

const getStorageData = (): UserDto[] => {
  if (typeof window === 'undefined') return initialUserMockData

  try {
    const stored = sessionStorage.getItem(STORAGE_KEY)

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading from sessionStorage:', error)
  }

  setStorageData(initialUserMockData)

  return initialUserMockData
}

const setStorageData = (data: UserDto[]): void => {
  if (typeof window === 'undefined') return

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Error writing to sessionStorage:', error)
  }
}

export const userMockService = {
  list: async (params?: UserListQueryParams): Promise<ResponsePagingDto<UserDto>> => {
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

    if (params?.status && params.status !== ('all' as 'active' | 'inactive')) {
      data = data.filter(item => item.status === params.status)
    }

    if (params?.fromDate) {
      const fromDate = new Date(params.fromDate)

      data = data.filter(item => new Date(item.createdAt) >= fromDate)
    }

    if (params?.toDate) {
      const toDate = new Date(params.toDate)

      toDate.setHours(23, 59, 59, 999)
      data = data.filter(item => new Date(item.createdAt) <= toDate)
    }

    if (params?.orderBy) {
      const field = params.orderBy as keyof UserDto
      const direction = params.orderDirection === 'desc' ? -1 : 1

      data.sort((a, b) => {
        const valA = a[field]
        const valB = b[field]

        if (valA === undefined || valB === undefined) return 0

        if (valA < valB) return -1 * direction
        if (valA > valB) return 1 * direction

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
          orderDirection: params?.orderDirection
        }
      }
    }
  },

  getById: async (id: string): Promise<ResponseDto<UserDto>> => {
    await new Promise(resolve => setTimeout(resolve, 200))

    const data = getStorageData()
    const item = data.find(d => d.id === id)

    if (!item) {
      throw new Error('User not found')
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
      throw new Error('User not found')
    }

    setStorageData(filteredData)

    return {
      statusCode: 200,
      message: 'Deleted successfully',
      data: { id }
    }
  },

  create: async (data: UserCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()

    const newItem: UserDto = {
      id: Math.random().toString(36).substr(2, 9),
      ...data,
      status: Status.ACTIVE, // Default status
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setStorageData([newItem, ...storageData])

    return {
      statusCode: 200,
      message: 'Created successfully',
      data: { id: newItem.id }
    }
  },

  update: async (id: string, data: any): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('User not found')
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
      throw new Error('User not found')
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
      throw new Error('User not found')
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
  assignRole: async (id: string, roleId: string): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    const storageData = getStorageData()
    const index = storageData.findIndex(item => item.id === id)

    if (index === -1) {
      throw new Error('User not found')
    }

    const roles: Record<string, string> = {
      user: 'User',
      editor: 'Editor',
      manager: 'Quản lý',
      admin: 'Admin'
    }

    storageData[index].roleId = roleId
    storageData[index].role = { id: roleId, name: roles[roleId] || roleId }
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

    const storageData = (userMockService as any).getStorageData
      ? (userMockService as any).getStorageData()
      : getStorageData()

    const index = storageData.findIndex((item: any) => item.id === id)

    if (index === -1) {
      throw new Error('User not found')
    }

    // In a real scenario, we would store the hashed password.
    // For mock, we just update the updatedAt timestamp.
    storageData[index].updatedAt = new Date().toISOString()
    setStorageData(storageData)

    return {
      statusCode: 200,
      message: 'Password reset successfully',
      data: { id }
    }
  },

  changePassword: async (_data: {
    currentPassword: string
    newPassword: string
  }): Promise<ResponseDto<{ id: string }>> => {
    await new Promise(resolve => setTimeout(resolve, 300))

    // In a real scenario, we would:
    // 1. Verify the current password
    // 2. Hash and store the new password
    // For mock, we just simulate success

    return {
      statusCode: 200,
      message: 'Password changed successfully',
      data: { id: '1' } // Mock user ID
    }
  }
}
