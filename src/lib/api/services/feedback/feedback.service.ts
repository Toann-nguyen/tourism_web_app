import { BaseApiService } from '../base.service'
import type { PaginationRequest, ResponseDto, ResponsePagingDto } from '../../types/common'
import { feedbackMockService } from '@/lib/mock/feedback.mock'
import type { FeedbacksStatus } from '../../utils/enum'

export interface FeedbackDto {
  id: string
  fullName: string
  email?: string
  phoneNumber?: string
  type: string
  locationType?: string
  locationName?: string
  content?: string
  images?: string[]
  status: FeedbacksStatus
  createdAt?: string
  updatedAt?: string
}

export interface FeedbackCreateRequestDto {
  fullName: string
  email?: string
  phoneNumber?: string
  type: string
  locationType?: string
  locationName?: string
  content?: string
  images?: string[]
}

export interface FeedbackUpdateRequestDto {
  fullName?: string
  email?: string
  phoneNumber?: string
  type?: string
  locationType?: string
  locationName?: string
  content?: string
  images?: string[]
  status?: FeedbacksStatus
}

export interface FeedbackListQueryParams extends PaginationRequest {
  status?: FeedbacksStatus
  search?: string
  type?: string
}

export class FeedbackService extends BaseApiService {
  constructor() {
    super('/feedbacks')
  }

  list = async (
    params?: FeedbackListQueryParams

    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponsePagingDto<FeedbackDto>> => {
    return feedbackMockService.list(params)
  }

  getById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<FeedbackDto>> => {
    return feedbackMockService.getById(id)
  }

  create = async (
    data: FeedbackCreateRequestDto
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return feedbackMockService.create(data)
  }

  update = async (
    id: string,
    data: FeedbackUpdateRequestDto

    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return feedbackMockService.update(id, data)
  }

  deleteById = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return feedbackMockService.deleteById(id)
  }

  activate = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return feedbackMockService.activate(id)
  }

  suspend = async (
    id: string
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return feedbackMockService.suspend(id)
  }
}

export const feedbackService = new FeedbackService()
