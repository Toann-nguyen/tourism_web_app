import { BaseApiService } from '../../base.service'
import type { ResponseDto, ResponsePagingDto } from '../../../types/common'
import { accommodationMockService } from '@/lib/mock/accommodation.mock'
import { mediaUploadService } from '@/lib/api/services/media-upload.service'
import { UploadStatus, type Status } from '@/lib/api/utils/enum'
import type { AccommodationListQueryParams } from '@/types/api-pagination'

export interface AccommodationDto {
  id: string
  name: string
  type?: string
  phoneNumber?: string
  address?: string
  province?: string
  ward?: string
  description?: string
  images?: string[]
  link?: string
  googleMapLink?: string
  openingTime?: string
  closingTime?: string
  priceList?: string
  amenities?: string[]
  topic?: string
  contactPhone?: string
  managementPhone?: string
  securityPhone?: string
  medicalPhone?: string
  operatingTime?: string
  latitude?: number
  longitude?: number
  status: Status
  createdAt?: string
  updatedAt?: string
}

export interface AccommodationCreateRequestDto {
  name: string
  type?: string
  phoneNumber?: string
  address?: string
  province?: string
  ward?: string
  description?: string
  images?: string[]
  link?: string
  googleMapLink?: string
  openingTime?: string
  closingTime?: string
  priceList?: string
  amenities?: string[]
  topic?: string
  contactPhone?: string
  managementPhone?: string
  securityPhone?: string
  medicalPhone?: string
  operatingTime?: string
  latitude?: number
  longitude?: number
  status?: Status
  rawFiles?: File[]
}

export interface AccommodationUpdateRequestDto {
  name?: string
  type?: string
  phoneNumber?: string
  address?: string
  province?: string
  ward?: string
  description?: string
  images?: string[]
  link?: string
  googleMapLink?: string
  openingTime?: string
  closingTime?: string
  priceList?: string
  amenities?: string[]
  topic?: string
  contactPhone?: string
  managementPhone?: string
  securityPhone?: string
  medicalPhone?: string
  operatingTime?: string
  latitude?: number
  longitude?: number
  status?: Status
  rawFiles?: File[]
}

export type { AccommodationListQueryParams } from '@/types/api-pagination'

export class AccommodationService extends BaseApiService {
  constructor() {
    super('/categories/accommodation')
  }

  list = async (
    params?: AccommodationListQueryParams
    // eslint-disable-next-line lines-around-comment
    // config?: RequestConfig
  ): Promise<ResponsePagingDto<AccommodationDto>> => {
    return accommodationMockService.list(params)
  }

  getById = async (
    id: string
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<AccommodationDto>> => {
    const response = await accommodationMockService.getById(id)

    if (response.data?.images) {
      ;(response.data as any).images = response.data.images.map((url: string, index: number) => ({
        id: `existing_${index}_${url}`,
        file: { name: url.split('/').pop() || 'image.jpg', size: 0, type: 'image/jpeg' },
        raw: {},
        preview: url,
        status: UploadStatus.DONE,
        error: null,
        progress: 100,
        starred: index === 0
      }))
    }

    return response
  }

  create = async (data: AccommodationCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []
    const { rawFiles, ...payloadToSend } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        const res = await mediaUploadService.uploadFile(file, () => {})

        uploadedUrls.push(res.url)
      }
    }

    // Đối với create, tất cả đều là ảnh mới (uploadedUrls)
    // Nếu isNewThumbnail được set, và ta đã sort ở UI thì uploadedUrls[0] chính là thumbnail
    payloadToSend.images = [...uploadedUrls, ...(data.images || [])]

    return accommodationMockService.create(payloadToSend as any)
  }

  createDraft = async (data: AccommodationCreateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []
    const { rawFiles, ...payloadToSend } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        const res = await mediaUploadService.uploadFile(file, () => {})

        uploadedUrls.push(res.url)
      }
    }

    payloadToSend.images = [...uploadedUrls, ...(data.images || [])]

    return accommodationMockService.createDraft(payloadToSend as any)
  }

  update = async (id: string, data: AccommodationUpdateRequestDto): Promise<ResponseDto<{ id: string }>> => {
    const uploadedUrls: string[] = []
    const { rawFiles, ...payloadToSend } = data

    if (rawFiles && rawFiles.length > 0) {
      for (const file of rawFiles) {
        const res = await mediaUploadService.uploadFile(file, () => {})

        uploadedUrls.push(res.url)
      }
    }

    const isNewThumbnail = (data as any).isNewThumbnail

    if (isNewThumbnail && uploadedUrls.length > 0) {
      // Nếu thumbnail mới là file vừa upload, đưa nó lên đầu tiên
      payloadToSend.images = [uploadedUrls[0], ...(data.images || []), ...uploadedUrls.slice(1)]
    } else {
      // Nếu thumbnail là ảnh cũ hoặc không có ảnh mới nào được sao, giữ nguyên ảnh cũ ở đầu
      payloadToSend.images = [...(data.images || []), ...uploadedUrls]
    }

    return accommodationMockService.update(id, payloadToSend as any)
  }

  deleteById = async (
    id: string
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return accommodationMockService.deleteById(id)
  }

  activate = async (
    id: string
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return accommodationMockService.activate(id)
  }

  suspend = async (
    id: string
    // eslint-disable-next-line lines-around-comment

    // config?: RequestConfig
  ): Promise<ResponseDto<{ id: string }>> => {
    return accommodationMockService.suspend(id)
  }

  bulkCreate = async (dataList: AccommodationCreateRequestDto[]): Promise<ResponseDto<{ count: number }>> => {
    return accommodationMockService.bulkCreate(dataList)
  }
}

export const accommodationService = new AccommodationService()
