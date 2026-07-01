import { BaseApiService } from '../base.service'
import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../../types/common'
import { faqMockService } from '@/lib/mock/faq.mock'

export interface FaqDto {
  id: string
  question: string
  answer: string
  order?: number
  createdAt?: string
  updatedAt?: string
}

export interface FaqCreateRequestDto {
  question: string
  answer: string
  order?: number
}

export interface FaqUpdateRequestDto {
  question?: string
  answer?: string
  order?: number
}

export interface FaqListQueryParams extends PaginationRequest {
  search?: string
  orderBy?: 'order' | 'createdAt' | 'question'
  orderDirection?: 'asc' | 'desc'
}

export class FaqService extends BaseApiService {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  suspend(_id: string): Promise<unknown> {
    throw new Error('Method not implemented.')
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  activate(_id: string): Promise<unknown> {
    throw new Error('Method not implemented.')
  }
  constructor() {
    super('/faq')
  }

  list = async (
    params?: FaqListQueryParams

    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponsePagingDto<FaqDto>> => {
    return faqMockService.list(params)
  }

  getById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<FaqDto>> => {
    return faqMockService.getById(id)
  }

  create = async (
    data: FaqCreateRequestDto
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return faqMockService.create(data)
  }

  update = async (
    id: string,
    data: FaqUpdateRequestDto

    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return faqMockService.update(id, data)
  }

  deleteById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return faqMockService.deleteById(id)
  }
}

export const faqService = new FaqService()
