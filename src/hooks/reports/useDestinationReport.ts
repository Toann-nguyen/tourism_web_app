import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { destinationReportMockService } from '@/lib/mock/reports/destination-report.mock'
import type {
  DestinationReportCreateRequestDto,
  DestinationReportListQueryParams
} from '@/lib/api/services/reports/destination-report.service'

export const useReportDateRange = (view: 'month' | 'week' | 'day' = 'month') => {
  const now = new Date()

  switch (view) {
    case 'month':
      return {
        from: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0],
        to: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]
      }
    case 'week':
      const startOfWeek = new Date(now)

      startOfWeek.setDate(now.getDate() - now.getDay())
      const endOfWeek = new Date(startOfWeek)

      endOfWeek.setDate(startOfWeek.getDate() + 6)

      return {
        from: startOfWeek.toISOString().split('T')[0],
        to: endOfWeek.toISOString().split('T')[0]
      }
    case 'day':
      return {
        from: now.toISOString().split('T')[0],
        to: now.toISOString().split('T')[0]
      }
    default:
      return {
        from: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0],
        to: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]
      }
  }
}

export const useDestinationReports = (params?: DestinationReportListQueryParams) => {
  return useQuery({
    queryKey: ['destination-reports', params],
    queryFn: () => destinationReportMockService.getStats(params)
  })
}

export const useDestinationReport = (id: string) => {
  return useQuery({
    queryKey: ['destination-report', id],
    queryFn: () => destinationReportMockService.getById(id),
    enabled: !!id
  })
}

export const useCreateDestinationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: DestinationReportCreateRequestDto) => destinationReportMockService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['destination-reports'] })
    }
  })
}

export const useUpdateDestinationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: DestinationReportCreateRequestDto }) =>
      destinationReportMockService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['destination-reports'] })
      queryClient.invalidateQueries({ queryKey: ['destination-report', id] })
    }
  })
}

export const useDeleteDestinationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => destinationReportMockService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['destination-reports'] })
    }
  })
}

export const useActivateDestinationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => destinationReportMockService.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['destination-reports'] })
    }
  })
}

export const useSuspendDestinationReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => destinationReportMockService.suspend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['destination-reports'] })
    }
  })
}
