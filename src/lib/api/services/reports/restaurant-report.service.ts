import type { ResponsePagingDto, ResponseDto } from '@/lib/api/types/common'

// --- DTOs ---

export interface RestaurantReportDto {
  id: string
  name: string
  address?: string
  propagandaPosts: number
  interests: number
  feedbacks: number
  status: 'active' | 'inactive' | 'pending'
  createdAt: string
}

export interface RestaurantReportCreateRequestDto {
  name: string
  address?: string
  propagandaPosts?: number
  interests?: number
  feedbacks?: number
  status?: 'active' | 'inactive' | 'pending'
}

export interface RestaurantReportListQueryParams {
  page?: number
  perPage?: number
  fromDate?: string
  toDate?: string
  search?: string
  status?: 'active' | 'inactive' | 'pending'
}

// --- Service ---

export const RestaurantReportService = {
  getStats: async (params: RestaurantReportListQueryParams): Promise<ResponsePagingDto<RestaurantReportDto>> => {
    throw new Error('Not implemented - mocked in hooks')
  },
  getById: async (id: string): Promise<ResponseDto<RestaurantReportDto>> => {
    throw new Error('Not implemented')
  },
  create: async (data: RestaurantReportCreateRequestDto): Promise<ResponseDto<RestaurantReportDto>> => {
    throw new Error('Not implemented')
  },
  update: async (id: string, data: RestaurantReportCreateRequestDto): Promise<ResponseDto<RestaurantReportDto>> => {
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
