import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { queryClient } from '@/lib/api/config'
import { accommodationService } from '@/lib/api/services/category/accommodation/accommodation.service'
import type {
  AccommodationCreateRequestDto,
  AccommodationListQueryParams,
  AccommodationUpdateRequestDto
} from '@/lib/api/services/category/accommodation/accommodation.service'

export const useAccommodation = (id: string) => {
  return useQuery({
    queryKey: ['accommodation', id],
    queryFn: () => accommodationService.getById(id),
    enabled: !!id
  })
}

export const useAccommodations = (params?: AccommodationListQueryParams, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ['accommodations', params],
    queryFn: () => accommodationService.list(params),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData
  })
}

export const useCreateAccommodation = () => {
  return useMutation({
    mutationFn: (data: AccommodationCreateRequestDto) => accommodationService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accommodations'] })
    }
  })
}

export const useCreateDraftAccommodation = () => {
  return useMutation({
    mutationFn: (data: AccommodationCreateRequestDto) => accommodationService.createDraft(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accommodations'] })
    }
  })
}

export const useUpdateAccommodation = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AccommodationUpdateRequestDto }) =>
      accommodationService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['accommodations'] })
      queryClient.invalidateQueries({ queryKey: ['accommodation', id] })
    }
  })
}

export const useDeleteAccommodation = () => {
  return useMutation({
    mutationFn: (id: string) => accommodationService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accommodations'] })
    }
  })
}

export const useActivateAccommodation = () => {
  return useMutation({
    mutationFn: (id: string) => accommodationService.activate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['accommodations'] })
      queryClient.invalidateQueries({ queryKey: ['accommodation', id] })
    }
  })
}

export const useSuspendAccommodation = () => {
  return useMutation({
    mutationFn: (id: string) => accommodationService.suspend(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['accommodations'] })
      queryClient.invalidateQueries({ queryKey: ['accommodation', id] })
    }
  })
}

export const useBulkCreateAccommodation = () => {
  return useMutation({
    mutationFn: (dataList: AccommodationCreateRequestDto[]) => accommodationService.bulkCreate(dataList),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accommodations'] })
    }
  })
}
