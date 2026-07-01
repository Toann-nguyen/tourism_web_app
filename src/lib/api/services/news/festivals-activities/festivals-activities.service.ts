import { BaseApiService } from '../../base.service'
import type { ResponseDto, ResponsePagingDto, PaginationRequest } from '../../../types/common'
import { eventMockService } from '@/lib/mock/event.mock'

import type { Status } from '@/lib/api/utils/enum'

export interface FestivalActivityDto {
  id: string
  name: string
  address?: string
  province?: string
  ward?: string
  description?: string
  topic?: string
  images?: string[]
  googleMapLink?: string
  startDate?: string
  endDate?: string
  operatingTime?: string
  amenities?: string[]
  contactPhone?: string
  status: Status
  longitude: number
  latitude: number
  createdAt?: string
  updatedAt?: string
}

export interface FestivalActivityCreateRequestDto {
  name: string
  address?: string
  province?: string
  ward?: string
  topic?: string
  description?: string
  images?: string[]
  googleMapLink?: string
  startDate?: string
  endDate?: string
  operatingTime?: string
  amenities?: string[]
  contactPhone?: string
  latitude?: number
  longitude?: number
  status?: Status
  rawFiles?: File[]
}

export interface FestivalActivityUpdateRequestDto extends Partial<FestivalActivityCreateRequestDto> {}

export interface FestivalActivityListQueryParams extends PaginationRequest {
  status?: Status | 'all'
  search?: string
}

export class FestivalActivityService extends BaseApiService {
  constructor() {
    super('/categories/festivals-activities')
  }

  list = async (params?: FestivalActivityListQueryParams): Promise<ResponsePagingDto<FestivalActivityDto>> => {
    return eventMockService.list(params)
  }

  getById = async (id: string): Promise<ResponseDto<FestivalActivityDto>> => {
    return eventMockService.getById(id)
  }

  create = async (data: FestivalActivityCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []
    const { rawFiles, ...payloadToSend } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        // Mock upload
        uploadedUrls.push(URL.createObjectURL(file))
      }
    }

    payloadToSend.images = [...(data.images || []), ...uploadedUrls]

    return eventMockService.create(payloadToSend)
  }

  createDraft = async (data: FestivalActivityCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []
    const { rawFiles, ...payloadToSend } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        // Mock upload
        uploadedUrls.push(URL.createObjectURL(file))
      }
    }

    payloadToSend.images = [...(data.images || []), ...uploadedUrls]

    return eventMockService.createDraft(payloadToSend)
  }

  bulkCreate = async (dataList: FestivalActivityCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    return eventMockService.bulkCreate(dataList)
  }

  update = async (id: string, data: FestivalActivityUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []
    const { rawFiles, ...payloadToSend } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        uploadedUrls.push(URL.createObjectURL(file))
      }
    }

    payloadToSend.images = [...(data.images || []), ...uploadedUrls]

    return eventMockService.update(id, payloadToSend)
  }

  deleteById = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return eventMockService.deleteById(id)
  }

  activate = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return eventMockService.activate(id)
  }

  suspend = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    return eventMockService.suspend(id)
  }
}

export const festivalActivityService = new FestivalActivityService()
