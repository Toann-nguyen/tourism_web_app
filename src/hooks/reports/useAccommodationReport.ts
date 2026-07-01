import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { accommodationReportMockService } from '@/lib/mock/reports/accommodation-report.mock'
import type {
  AccommodationReportCreateRequestDto,
  AccommodationReportListQueryParams
} from '@/lib/api/services/reports/accommodation-report.service'

// Reuse useReportDateRange from destination reports
export { useReportDateRange } from './useDestinationReport'

export const useAccommodationReports = (params?: AccommodationReportListQueryParams) => {
  return useQuery({
    queryKey: ['accommodation-reports', params],
    queryFn: () => accommodationReportMockService.getStats(params)
  })
}

export const useAccommodationReport = (id: string) => {
  return useQuery({
    queryKey: ['accommodation-report', id],
    queryFn: () => accommodationReportMockService.getById(id),
    enabled: !!id
  })
}

export const useCreateAccommodationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: AccommodationReportCreateRequestDto) => accommodationReportMockService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accommodation-reports'] })
    }
  })
}

export const useUpdateAccommodationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AccommodationReportCreateRequestDto }) =>
      accommodationReportMockService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['accommodation-reports'] })
      queryClient.invalidateQueries({ queryKey: ['accommodation-report', id] })
    }
  })
}

export const useDeleteAccommodationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => accommodationReportMockService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accommodation-reports'] })
    }
  })
}

export const useActivateAccommodationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => accommodationReportMockService.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accommodation-reports'] })
    }
  })
}

export const useSuspendAccommodationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => accommodationReportMockService.suspend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accommodation-reports'] })
    }
  })
}
