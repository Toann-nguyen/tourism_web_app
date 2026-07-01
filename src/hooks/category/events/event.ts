import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { queryClient } from '@/lib/api/config'
import { eventService } from '@/lib/api/services/category/events/event.service'
import type {
  EventCreateRequestDto,
  EventUpdateRequestDto,
  EventListQueryParams
} from '@/lib/api/services/category/events/event.service'

export const useEvent = (id: string) => {
  return useQuery({
    queryKey: ['category-event', id],
    queryFn: () => eventService.getById(id),
    enabled: !!id
  })
}

export const useEvents = (params?: EventListQueryParams) => {
  return useQuery({
    queryKey: ['category-events', params],
    queryFn: () => eventService.list(params),
    placeholderData: keepPreviousData
  })
}

export const useCreateEvent = () => {
  return useMutation({
    mutationFn: (data: EventCreateRequestDto) => eventService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['category-events'] })
    }
  })
}

export const useBulkCreateEvent = () => {
  return useMutation({
    mutationFn: (dataList: EventCreateRequestDto[]) => eventService.bulkCreate(dataList),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['category-events'] })
    }
  })
}

export const useCreateDraftEvent = () => {
  return useMutation({
    mutationFn: (data: EventCreateRequestDto) => eventService.createDraft(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['category-events'] })
    }
  })
}

export const useUpdateEvent = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: EventUpdateRequestDto }) => eventService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['category-events'] })
      queryClient.invalidateQueries({ queryKey: ['category-event', id] })
    }
  })
}

export const useDeleteEvent = () => {
  return useMutation({
    mutationFn: (id: string) => eventService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['category-events'] })
    }
  })
}

export const useActivateEvent = () => {
  return useMutation({
    mutationFn: (id: string) => eventService.activate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['category-events'] })
      queryClient.invalidateQueries({ queryKey: ['category-event', id] })
    }
  })
}

export const useSuspendEvent = () => {
  return useMutation({
    mutationFn: (id: string) => eventService.suspend(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['category-events'] })
      queryClient.invalidateQueries({ queryKey: ['category-event', id] })
    }
  })
}
