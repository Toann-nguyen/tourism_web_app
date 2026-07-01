import type { ResponsePagingDto , ResponseDto } from '@/lib/api/types/common'

// --- DTOs ---

export interface DestinationReportDto {
  id: string
  name: string
  address?: string
  propagandaPosts: number
  interests: number
  feedbacks: number
  status: 'active' | 'inactive' | 'pending'
  createdAt: string
}

export interface DestinationReportCreateRequestDto {
  name: string
  address?: string
  propagandaPosts?: number
  interests?: number
  feedbacks?: number
  status?: 'active' | 'inactive' | 'pending'
}

export interface DestinationReportListQueryParams {
  page?: number
  perPage?: number
  fromDate?: string
  toDate?: string
  search?: string
  status?: 'active' | 'inactive' | 'pending'
}

// --- Service ---


export const DestinationReportService = {
  getStats: async (params: DestinationReportListQueryParams): Promise<ResponsePagingDto<DestinationReportDto>> => {
    throw new Error('Not implemented - mocked in hooks')
  },
  getById: async (id: string): Promise<ResponseDto<DestinationReportDto>> => {
    throw new Error('Not implemented')
  },
  create: async (data: DestinationReportCreateRequestDto): Promise<ResponseDto<DestinationReportDto>> => {
    throw new Error('Not implemented')
  },
  update: async (id: string, data: DestinationReportCreateRequestDto): Promise<ResponseDto<DestinationReportDto>> => {
    throw new Error('Not implemented')
  },
  delete: async (id: string): Promise<ResponseDto<void>> => {
    throw new Error('Not implemented')
  },
  activate: async (id: string): Promise<ResponseDto<void>> => {
    throw new Error('Not implemented')
  },
  suspend: async (id: string): Promise<ResponseDto<void>> => {
    throw new Error('Not implemented')
  }
}
