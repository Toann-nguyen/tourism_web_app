import { BaseApiService } from '../base.service'
import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../../types/common'
import { userMockService } from '@/lib/mock/user.mock'
import type { Status, Gender } from '../../utils/enum'

export interface UserDto {
  id: string
  fullName: string
  email: string
  phoneNumber: string
  status: Status
  gender?: Gender
  birthday?: string
  address?: string
  roleId?: string
  role?: {
    id: string
    name: string
  }
  createdAt: string
  updatedAt: string
  avatar?: string
}

export interface UserCreateRequestDto {
  fullName: string
  email: string
  phoneNumber: string
  password?: string
  gender?: Gender
  birthday?: string
  address?: string
  username?: string
  avatar?: string
}

export interface UserListQueryParams extends PaginationRequest {
  status?: Status
  search?: string
  fromDate?: string
  toDate?: string
  role?: string
}

export interface UserUpdateRequestDto {
  fullName?: string
  email?: string
  phoneNumber?: string
  gender?: Gender
  birthday?: string
  address?: string
  avatar?: string
  provinceId?: string
  wardId?: string
}

export interface UserChangePasswordRequestDto {
  currentPassword: string
  newPassword: string
}

export class UserService extends BaseApiService {
  constructor() {
    super('/users')
  }

  list = async (
    params?: UserListQueryParams
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponsePagingDto<UserDto>> => {
    return userMockService.list(params)
  }

  getById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<UserDto>> => {
    return userMockService.getById(id)
  }

  deleteById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return userMockService.deleteById(id)
  }

  create = async (
    data: UserCreateRequestDto
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return userMockService.create(data)
  }

  update = async (
    id: string,
    data: UserUpdateRequestDto
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return userMockService.update(id, data)
  }

  activate = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return userMockService.activate(id)
  }

  suspend = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return userMockService.suspend(id)
  }

  assignRole = async (id: string, roleId: string): Promise<ResponseDto<{ id: string }>> => {
    return userMockService.assignRole(id, roleId)
  }

  resetPassword = async (id: string, data: { password?: string }): Promise<ResponseDto<{ id: string }>> => {
    return userMockService.resetPassword(id, data)
  }

  changePassword = async (
    data: UserChangePasswordRequestDto
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return userMockService.changePassword(data)
  }

  /**
   * Bulk import users from Excel.
   * Replace with a dedicated POST /users/bulk endpoint when available.
   */
  importBulk = async (rows: UserCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    await Promise.all(rows.map(row => this.create(row)))

    return { statusCode: 200, message: 'Import thành công', data: { count: rows.length } }
  }
}

export const userService = new UserService()
