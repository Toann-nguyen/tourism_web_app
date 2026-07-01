import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { queryClient } from '@/lib/api/config'
import { festivalActivityService } from '@/lib/api/services/news/festivals-activities/festivals-activities.service'
import type {
  FestivalActivityCreateRequestDto,
  FestivalActivityUpdateRequestDto,
  FestivalActivityListQueryParams
} from '@/lib/api/services/news/festivals-activities/festivals-activities.service'

export const useFestivalActivity = (id: string) => {
  return useQuery({
    queryKey: ['festival-activity', id],
    queryFn: () => festivalActivityService.getById(id),
    enabled: !!id
  })
}

export const useFestivalActivities = (params?: FestivalActivityListQueryParams) => {
  return useQuery({
    queryKey: ['festival-activities', params],
    queryFn: () => festivalActivityService.list(params),
    placeholderData: keepPreviousData
  })
}

export const useCreateFestivalActivity = () => {
  return useMutation({
    mutationFn: (data: FestivalActivityCreateRequestDto) => festivalActivityService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['festival-activities'] })
    }
  })
}

export const useBulkCreateFestivalActivity = () => {
  return useMutation({
    mutationFn: (dataList: FestivalActivityCreateRequestDto[]) => festivalActivityService.bulkCreate(dataList),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['festival-activities'] })
    }
  })
}

export const useCreateDraftFestivalActivity = () => {
  return useMutation({
    mutationFn: (data: FestivalActivityCreateRequestDto) => festivalActivityService.createDraft(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['festival-activities'] })
    }
  })
}

export const useUpdateFestivalActivity = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FestivalActivityUpdateRequestDto }) =>
      festivalActivityService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['festival-activities'] })
      queryClient.invalidateQueries({ queryKey: ['festival-activity', id] })
    }
  })
}

export const useDeleteFestivalActivity = () => {
  return useMutation({
    mutationFn: (id: string) => festivalActivityService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['festival-activities'] })
    }
  })
}

export const useActivateFestivalActivity = () => {
  return useMutation({
    mutationFn: (id: string) => festivalActivityService.activate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['festival-activities'] })
      queryClient.invalidateQueries({ queryKey: ['festival-activity', id] })
    }
  })
}

export const useSuspendFestivalActivity = () => {
  return useMutation({
    mutationFn: (id: string) => festivalActivityService.suspend(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['festival-activities'] })
      queryClient.invalidateQueries({ queryKey: ['festival-activity', id] })
    }
  })
}
