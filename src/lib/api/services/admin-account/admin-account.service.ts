import { BaseApiService } from '../base.service'
import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../../types/common'
import { adminAccountMockService } from '@/lib/mock/admin-account.mock'
import type { Role, Status, Gender } from '../../utils/enum'
import type { AdminAccountListQueryParams } from '@/types/api-pagination'

export interface AdminAccountDto {
  id: string
  fullName: string
  email: string
  phoneNumber: string
  status: Status
  role: Role
  password?: string
  createdAt: string
  updatedAt: string
  avatar?: string
  gender?: Gender
  birthday?: string
  address?: string
}

export interface AdminAccountLoginSessionDto {
  id: string
  session: string
  date: string
}

export interface AdminAccountCreateRequestDto {
  fullName: string
  email: string
  phoneNumber: string
  password?: string
  role?: Role
  avatar?: string
  gender?: Gender
  birthday?: string
  address?: string
}

export type { AdminAccountListQueryParams } from '@/types/api-pagination'

export interface AdminAccountLoginSessionQueryParams extends PaginationRequest {
  search?: string
}

export class AdminAccountService extends BaseApiService {
  constructor() {
    super('/admin-accounts')
  }

  list = async (params?: AdminAccountListQueryParams): Promise<ResponsePagingDto<AdminAccountDto>> => {
    return adminAccountMockService.list(params)
  }

  getById = async (id: string): Promise<ResponseDto<AdminAccountDto>> => {
    return adminAccountMockService.getById(id)
  }

  deleteById = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.deleteById(id)
  }

  create = async (data: AdminAccountCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.create(data)
  }

  update = async (id: string, data: AdminAccountCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.update(id, data)
  }

  activate = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.activate(id)
  }

  suspend = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.suspend(id)
  }

  getLoginSessions = async (
    id: string,
    params?: AdminAccountLoginSessionQueryParams
  ): Promise<ResponsePagingDto<AdminAccountLoginSessionDto>> => {
    return adminAccountMockService.getLoginSessions(id, params)
  }

  terminateSession = async (id: string, sessionId: string): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.terminateSession(id, sessionId)
  }

  assignRole = async (id: string, roleId: string): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.assignRole(id, roleId)
  }

  resetPassword = async (id: string, data: { password?: string }): Promise<ResponseDto<{ id: string }>> => {
    return adminAccountMockService.resetPassword(id, data)
  }

  bulkCreate = async (dataList: AdminAccountCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    return adminAccountMockService.bulkCreate(dataList)
  }
}

export const adminAccountService = new AdminAccountService()
