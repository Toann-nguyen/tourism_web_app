import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { restaurantReportMockService } from '@/lib/mock/reports/restaurant-report.mock'
import type {
  RestaurantReportCreateRequestDto,
  RestaurantReportListQueryParams
} from '@/lib/api/services/reports/restaurant-report.service'

// Reuse useReportDateRange from destination reports
export { useReportDateRange } from './useDestinationReport'

export const useRestaurantReports = (params?: RestaurantReportListQueryParams) => {
  return useQuery({
    queryKey: ['restaurant-reports', params],
    queryFn: () => restaurantReportMockService.getStats(params)
  })
}

export const useRestaurantReport = (id: string) => {
  return useQuery({
    queryKey: ['restaurant-report', id],
    queryFn: () => restaurantReportMockService.getById(id),
    enabled: !!id
  })
}

export const useCreateRestaurantReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: RestaurantReportCreateRequestDto) => restaurantReportMockService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-reports'] })
    }
  })
}

export const useUpdateRestaurantReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: RestaurantReportCreateRequestDto }) =>
      restaurantReportMockService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-reports'] })
      queryClient.invalidateQueries({ queryKey: ['restaurant-report', id] })
    }
  })
}

export const useDeleteRestaurantReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => restaurantReportMockService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-reports'] })
    }
  })
}

export const useActivateRestaurantReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => restaurantReportMockService.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-reports'] })
    }
  })
}

export const useSuspendRestaurantReport = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => restaurantReportMockService.suspend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-reports'] })
    }
  })
}
