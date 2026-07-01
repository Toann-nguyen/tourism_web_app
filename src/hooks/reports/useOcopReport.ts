import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ocopReportMockService } from '@/lib/mock/reports/ocop-report.mock'
import type {
  OcopReportCreateRequestDto,
  OcopReportListQueryParams
} from '@/lib/api/services/reports/ocop-report.service'

// Reuse useReportDateRange from destination reports
export { useReportDateRange } from './useDestinationReport'

export const useOcopReports = (params?: OcopReportListQueryParams) => {
  return useQuery({
    queryKey: ['ocop-reports', params],
    queryFn: () => ocopReportMockService.getStats(params)
  })
}

export const useOcopReport = (id: string) => {
  return useQuery({
    queryKey: ['ocop-report', id],
    queryFn: () => ocopReportMockService.getById(id),
    enabled: !!id
  })
}

export const useCreateOcopReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: OcopReportCreateRequestDto) => ocopReportMockService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocop-reports'] })
    }
  })
}

export const useUpdateOcopReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: OcopReportCreateRequestDto }) =>
      ocopReportMockService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['ocop-reports'] })
      queryClient.invalidateQueries({ queryKey: ['ocop-report', id] })
    }
  })
}

export const useDeleteOcopReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => ocopReportMockService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocop-reports'] })
    }
  })
}

export const useActivateOcopReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => ocopReportMockService.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocop-reports'] })
    }
  })
}

export const useSuspendOcopReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => ocopReportMockService.suspend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocop-reports'] })
    }
  })
}
