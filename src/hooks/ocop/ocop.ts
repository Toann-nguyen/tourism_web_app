import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { queryClient } from '@/lib/api/config'
import { ocopService } from '@/lib/api/services/ocop/ocop.service'
import type {
  OcopCreateRequestDto,
  OcopListQueryParams,
  OcopUpdateRequestDto
} from '@/lib/api/services/ocop/ocop.service'

export const useOcop = (id: string) => {
  return useQuery({
    queryKey: ['ocop', id],
    queryFn: () => ocopService.getById(id),
    enabled: !!id
  })
}

export const useOcops = (params?: OcopListQueryParams, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ['ocops', params],
    queryFn: () => ocopService.list(params),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData
  })
}

export const useCreateOcop = () => {
  return useMutation({
    mutationFn: (data: OcopCreateRequestDto) => ocopService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocops'] })
    }
  })
}

export const useBulkCreateOcop = () => {
  return useMutation({
    mutationFn: (dataList: OcopCreateRequestDto[]) => ocopService.bulkCreate(dataList),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocops'] })
    }
  })
}

export const useUpdateOcop = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: OcopUpdateRequestDto }) => ocopService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['ocops'] })
      queryClient.invalidateQueries({ queryKey: ['ocop', id] })
    }
  })
}

export const useDeleteOcop = () => {
  return useMutation({
    mutationFn: (id: string) => ocopService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocops'] })
    }
  })
}

export const useActivateOcop = () => {
  return useMutation({
    mutationFn: (id: string) => ocopService.activate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['ocops'] })
      queryClient.invalidateQueries({ queryKey: ['ocop', id] })
    }
  })
}

export const useSuspendOcop = () => {
  return useMutation({
    mutationFn: (id: string) => ocopService.suspend(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['ocops'] })
      queryClient.invalidateQueries({ queryKey: ['ocop', id] })
    }
  })
}
