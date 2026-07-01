import { BaseApiService } from '../base.service'
import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../../types/common'
import { ocopMockService } from '@/lib/mock/ocop.mock'

export interface OcopDto {
  id: string
  name: string // Tên sản phẩm OCOP
  email?: string
  phoneNumber?: string
  address?: string
  description?: string
  images?: string[]
  price?: string
  amenities?: string[]
  topic?: string
  googleMapLink?: string
  status: 'active' | 'inactive' | 'draft'
  createdAt?: string
  updatedAt?: string
}

export interface OcopCreateRequestDto {
  name: string
  email?: string
  phoneNumber?: string
  address?: string
  description?: string
  images?: string[]
  price?: string
  amenities?: string[]
  topic?: string
  googleMapLink?: string
}

export interface OcopUpdateRequestDto {
  name?: string
  email?: string
  phoneNumber?: string
  address?: string
  description?: string
  images?: string[]
  price?: string
  amenities?: string[]
  topic?: string
  googleMapLink?: string
  status?: 'active' | 'inactive' | 'draft'
}

export interface OcopListQueryParams extends PaginationRequest {
  status?: 'active' | 'inactive' | 'draft'
  search?: string
}

export class OcopService extends BaseApiService {
  constructor() {
    super('/ocop')
  }

  list = async (
    params?: OcopListQueryParams
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponsePagingDto<OcopDto>> => {
    return ocopMockService.list(params)
  }

  getById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<OcopDto>> => {
    return ocopMockService.getById(id)
  }

  create = async (
    data: OcopCreateRequestDto
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return ocopMockService.create(data)
  }

  bulkCreate = async (dataList: OcopCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    return ocopMockService.bulkCreate(dataList)
  }

  update = async (
    id: string,
    data: OcopUpdateRequestDto
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return ocopMockService.update(id, data)
  }

  deleteById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return ocopMockService.deleteById(id)
  }

  activate = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return ocopMockService.activate(id)
  }

  suspend = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return ocopMockService.suspend(id)
  }
}

export const ocopService = new OcopService()
