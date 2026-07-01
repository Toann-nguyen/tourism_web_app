// eslint-disable-next-line import/no-duplicates
import type { ResponsePagingDto } from '@/lib/api/types/common'

// --- DTOs ---

export interface OcopReportDto {
  id: string
  name: string
  address?: string
  propagandaPosts: number
  interests: number
  feedbacks: number
  status: 'active' | 'inactive' | 'pending'
  createdAt: string
}

export interface OcopReportCreateRequestDto {
  name: string
  address?: string
  propagandaPosts?: number
  interests?: number
  feedbacks?: number
  status?: 'active' | 'inactive' | 'pending'
}

export interface OcopReportListQueryParams {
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

export const OcopReportService = {
  getStats: async (_params: OcopReportListQueryParams): Promise<ResponsePagingDto<OcopReportDto>> => {
    throw new Error('Not implemented - mocked in hooks')
  },
  getById: async (_id: string): Promise<ResponseDto<OcopReportDto>> => {
    throw new Error('Not implemented')
  },
  create: async (_data: OcopReportCreateRequestDto): Promise<ResponseDto<OcopReportDto>> => {
    throw new Error('Not implemented')
  },
  update: async (_id: string, _data: OcopReportCreateRequestDto): Promise<ResponseDto<OcopReportDto>> => {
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
