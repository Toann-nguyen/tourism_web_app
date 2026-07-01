import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { queryClient } from '@/lib/api/config'
import { touristDestinationService } from '@/lib/api/services/category/tourism/tourist-destination.service'
import type {
  TouristDestinationCreateRequestDto,
  TouristDestinationUpdateRequestDto,
  TouristDestinationListQueryParams
} from '@/lib/api/services/category/tourism/tourist-destination.service'

// Tourist Destination hooks
export const useTouristDestination = (id: string) => {
  return useQuery({
    queryKey: ['tourist-destination', id],
    queryFn: () => touristDestinationService.getById(id),
    enabled: !!id
  })
}

export const useTouristDestinations = (params?: TouristDestinationListQueryParams, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ['tourist-destinations', params],
    queryFn: () => touristDestinationService.list(params),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData
  })
}

export const useCreateTouristDestination = () => {
  return useMutation({
    mutationFn: (data: TouristDestinationCreateRequestDto) => touristDestinationService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tourist-destinations'] })
    }
  })
}

export const useCreateDraftTouristDestination = () => {
  return useMutation({
    mutationFn: (data: TouristDestinationCreateRequestDto) => touristDestinationService.createDraft(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tourist-destinations'] })
    }
  })
}

export const useUpdateTouristDestination = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TouristDestinationUpdateRequestDto }) =>
      touristDestinationService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['tourist-destinations'] })
      queryClient.invalidateQueries({ queryKey: ['tourist-destination', id] })
    }
  })
}

export const useDeleteTouristDestination = () => {
  return useMutation({
    mutationFn: (id: string) => touristDestinationService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tourist-destinations'] })
    }
  })
}

export const useActivateTouristDestination = () => {
  return useMutation({
    mutationFn: (id: string) => touristDestinationService.activate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['tourist-destinations'] })
      queryClient.invalidateQueries({ queryKey: ['tourist-destination', id] })
    }
  })
}

export const useSuspendTouristDestination = () => {
  return useMutation({
    mutationFn: (id: string) => touristDestinationService.suspend(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['tourist-destinations'] })
      queryClient.invalidateQueries({ queryKey: ['tourist-destination', id] })
    }
  })
}

export const useBulkCreateTouristDestination = () => {
  return useMutation({
    mutationFn: (dataList: TouristDestinationCreateRequestDto[]) => touristDestinationService.bulkCreate(dataList),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tourist-destinations'] })
    }
  })
}
