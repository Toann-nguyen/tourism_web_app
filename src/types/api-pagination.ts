import type { Role, Status } from '@/lib/api/utils/enum'

// Query Parameter Types
export interface PaginationQueryParams {
  search?: string
  perPage?: number
  class?: string
  page?: number
  orderBy?: string
  orderDirection?: 'asc' | 'desc'
}

export interface AdminAccountListQueryParams extends PaginationQueryParams {
  status?: Status
  role?: Role
  fromDate?: string
  toDate?: string
}

export interface TouristDestinationListQueryParams extends PaginationQueryParams {
  status?: Status
}

export interface AccommodationListQueryParams extends PaginationQueryParams {
  status?: Status
}

export interface EventListQueryParams extends PaginationQueryParams {
  status?: Status
}
