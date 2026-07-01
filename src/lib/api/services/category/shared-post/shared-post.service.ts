import { BaseApiService } from '../../base.service'
import type { PaginationRequest,  ResponseDto, ResponsePagingDto } from '../../../types/common'
import { sharedPostMockService } from '@/lib/mock/shared-post.mock'

export interface SharedPostDto {
  id: string
  topic: string
  title: string
  coverImage?: string
  content?: string
  status: 'active' | 'inactive' | 'pending'
  createdAt?: string
  updatedAt?: string
}

export interface SharedPostCreateRequestDto {
  topic: string
  title: string
  coverImage?: string
  content?: string
}

export interface SharedPostUpdateRequestDto {
  topic?: string
  title?: string
  coverImage?: string
  content?: string
  status?: 'active' | 'inactive' | 'pending'
}

export interface SharedPostListQueryParams extends PaginationRequest {
  status?: 'active' | 'inactive' | 'pending'
  search?: string
  topic?: string
}

export class SharedPostService extends BaseApiService {
  constructor() {
    super('/news/shared-posts')
  }

  list = async (
    params?: SharedPostListQueryParams

    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponsePagingDto<SharedPostDto>> => {
    return sharedPostMockService.list(params)
  }

  getById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<SharedPostDto>> => {
    return sharedPostMockService.getById(id)
  }

  create = async (
    data: SharedPostCreateRequestDto

    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return sharedPostMockService.create(data)
  }

  update = async (
    id: string,
    data: SharedPostUpdateRequestDto

    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return sharedPostMockService.update(id, data)
  }

  deleteById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return sharedPostMockService.deleteById(id)
  }

  activate = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return sharedPostMockService.activate(id)
  }

  suspend = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return sharedPostMockService.suspend(id)
  }
}

export const sharedPostService = new SharedPostService()
