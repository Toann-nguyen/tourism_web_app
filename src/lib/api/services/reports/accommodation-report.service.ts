// eslint-disable-next-line import/no-duplicates
import type { ResponsePagingDto } from '@/lib/api/types/common'

// --- DTOs ---

export interface AccommodationReportDto {
  id: string
  name: string
  address?: string
  propagandaPosts: number
  interests: number
  feedbacks: number
  status: 'active' | 'inactive' | 'pending'
  createdAt: string
}

export interface AccommodationReportCreateRequestDto {
  name: string
  address?: string
  propagandaPosts?: number
  interests?: number
  feedbacks?: number
  status?: 'active' | 'inactive' | 'pending'
}

export interface AccommodationReportListQueryParams {
  page?: number
  perPage?: number
  fromDate?: string
  toDate?: string
  search?: string
  status?: 'active' | 'inactive' | 'pending'
}

// --- Service ---

// eslint-disable-next-line import/no-duplicates
import type { ResponseDto } from '@/lib/api/types/common'

export const AccommodationReportService = {
  getStats: async (_params: AccommodationReportListQueryParams): Promise<ResponsePagingDto<AccommodationReportDto>> => {
    throw new Error('Not implemented - mocked in hooks')
  },
  getById: async (_id: string): Promise<ResponseDto<AccommodationReportDto>> => {
    throw new Error('Not implemented')
  },
  create: async (_data: AccommodationReportCreateRequestDto): Promise<ResponseDto<AccommodationReportDto>> => {
    throw new Error('Not implemented')
  },
  update: async (
    _id: string,
    _data: AccommodationReportCreateRequestDto
  ): Promise<ResponseDto<AccommodationReportDto>> => {
    throw new Error('Not implemented')
  },
  delete: async (_id: string): Promise<ResponseDto<void>> => {
    throw new Error('Not implemented')
  },
  activate: async (_id: string): Promise<ResponseDto<void>> => {
    throw new Error('Not implemented')
  },
  suspend: async (_id: string): Promise<ResponseDto<void>> => {
    throw new Error('Not implemented')
  }
}
