import { BaseApiService } from '../../base.service'
import type { ResponseDto, ResponsePagingDto } from '../../../types/common'
import { touristDestinationMockService } from '@/lib/mock/tourist-destination.mock'
import { mediaUploadService } from '@/lib/api/services/media-upload.service'
import type { Status } from '@/lib/api/utils/enum'
import type { TouristDestinationListQueryParams } from '@/types/api-pagination'

/**
 * Tourist Destination types
 */
export interface TouristDestinationDto {
  id: string
  name: string
  address?: string
  province?: string
  ward?: string
  description?: string
  topic?: string
  images?: string[]
  googleMapLink?: string
  operatingTime?: string
  price?: string
  amenities?: string[]
  contactPhone?: string
  managementPhone?: string
  securityPhone?: string
  medicalPhone?: string
  tour360Link?: string
  tour360Description?: string
  tour360GuideLink?: string
  latitude?: number
  longitude?: number
  status: Status
  isHot?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface TouristDestinationCreateRequestDto {
  name: string
  address?: string
  province?: string
  ward?: string
  topic?: string
  description?: string
  images?: string[]
  googleMapLink?: string
  operatingTime?: string
  price?: string
  amenities?: string[]
  contactPhone?: string
  managementPhone?: string
  securityPhone?: string
  medicalPhone?: string
  tour360Link?: string
  tour360Description?: string
  tour360GuideLink?: string
  latitude?: number
  longitude?: number
  status?: Status
  rawFiles?: File[] // <-- Thêm trường này để nhận File từ Component
}

export interface TouristDestinationUpdateRequestDto {
  name?: string
  address?: string
  province?: string
  ward?: string
  topic?: string
  description?: string
  images?: string[]
  googleMapLink?: string
  operatingTime?: string
  price?: string
  amenities?: string[]
  contactPhone?: string
  managementPhone?: string
  securityPhone?: string
  medicalPhone?: string
  tour360Link?: string
  tour360Description?: string
  tour360GuideLink?: string
  latitude?: number
  longitude?: number
  status?: Status
  isHot?: boolean
  rawFiles?: File[]
}

export type { TouristDestinationListQueryParams } from '@/types/api-pagination'

/**
 * Tourist Destination Service
 * Handles all tourist destination-related API calls for category/tourism
 * Currently uses mock service with sessionStorage
 */
export class TouristDestinationService extends BaseApiService {
  constructor() {
    super('/categories/tourism')
  }

  /**
   * Get all tourist destinations with pagination
   */
  list = async (params?: TouristDestinationListQueryParams): Promise<ResponsePagingDto<TouristDestinationDto>> => {
    // Use mock service for now
    return touristDestinationMockService.list(params)
  }

  /**
   * Get a single tourist destination by ID
   */
  getById = async (id: string): Promise<ResponseDto<TouristDestinationDto>> => {
    // Use mock service for now
    return touristDestinationMockService.getById(id)
  }

  /**
   * Create a new tourist destination
   */
  create = async (data: TouristDestinationCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []

    const { rawFiles, ...rest } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        const res = await mediaUploadService.uploadFile(file, () => {})

        uploadedUrls.push(res.url)
      }
    }

    // Build final DTO sạch — rawFiles không gửi lên BE
    const finalDto: Omit<TouristDestinationCreateRequestDto, 'rawFiles'> = {
      ...rest,
      images: [...uploadedUrls, ...(data.images || [])]
    }

    return touristDestinationMockService.create(finalDto)
  }

  /**
   * Create a new tourist destination as draft
   */
  createDraft = async (data: TouristDestinationCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []

    const { rawFiles, ...rest } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        const res = await mediaUploadService.uploadFile(file, () => {})

        uploadedUrls.push(res.url)
      }
    }

    // Build final DTO sạch — rawFiles không gửi lên BE
    const finalDto: Omit<TouristDestinationCreateRequestDto, 'rawFiles'> = {
      ...rest,
      images: [...uploadedUrls, ...(data.images || [])]
    }

    return touristDestinationMockService.createDraft(finalDto)
  }

  /**
   * Update an existing tourist destination
   */
  update = async (
    id: string,
    data: TouristDestinationUpdateRequestDto & { rawFiles?: File[]; isNewThumbnail?: boolean }
  ): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []

    const { rawFiles, isNewThumbnail, ...rest } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        const res = await mediaUploadService.uploadFile(file, () => {})

        uploadedUrls.push(res.url)
      }
    }

    let finalImages: string[]

    if (isNewThumbnail && uploadedUrls.length > 0) {
      // Ảnh mới được starred → đặt lên đầu, phần còn lại nối sau
      finalImages = [uploadedUrls[0], ...(data.images || []), ...uploadedUrls.slice(1)]
    } else {
      // Thumbnail là ảnh cũ hoặc không có ảnh mới → giữ nguyên thứ tự cũ
      finalImages = [...(data.images || []), ...uploadedUrls]
    }

    // Build final DTO sạch — rawFiles và isNewThumbnail không gửi lên BE
    const finalDto: TouristDestinationUpdateRequestDto = {
      ...rest,
      images: finalImages
    }

    return touristDestinationMockService.update(id, finalDto)
  }

  /**
   * Delete a tourist destination
   */
  deleteById = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    // Use mock service for now
    return touristDestinationMockService.deleteById(id)
  }

  /**
   * Activate a tourist destination
   */
  activate = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    // Use mock service for now
    return touristDestinationMockService.activate(id)
  }

  /**
   * Suspend a tourist destination
   */
  suspend = async (id: string): Promise<ResponseDto<{ id: string }>> => {
    // Use mock service for now
    return touristDestinationMockService.suspend(id)
  }

  /**
   * Bulk create tourist destinations from Excel import
   */
  bulkCreate = async (dataList: TouristDestinationCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    return touristDestinationMockService.bulkCreate(dataList)
  }
}

export const touristDestinationService = new TouristDestinationService()
