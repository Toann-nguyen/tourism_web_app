import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { queryClient } from '@/lib/api/config'
import { sharedPostService } from '@/lib/api/services/category/shared-post/shared-post.service'
import type {
  SharedPostCreateRequestDto,
  SharedPostListQueryParams,
  SharedPostUpdateRequestDto,
} from '@/lib/api/services/category/shared-post/shared-post.service'

export const useSharedPost = (id: string) => {
  return useQuery({
    queryKey: ['sharedPost', id],
    queryFn: () => sharedPostService.getById(id),
    enabled: !!id,
  })
}

export const useSharedPosts = (
  params?: SharedPostListQueryParams,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: ['sharedPosts', params],
    queryFn: () => sharedPostService.list(params),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
  })
}

export const useCreateSharedPost = () => {
  return useMutation({
    mutationFn: (data: SharedPostCreateRequestDto) => sharedPostService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sharedPosts'] })
    },
  })
}

export const useUpdateSharedPost = () => {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: SharedPostUpdateRequestDto
    }) => sharedPostService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['sharedPosts'] })
      queryClient.invalidateQueries({ queryKey: ['sharedPost', id] })
    },
  })
}

export const useDeleteSharedPost = () => {
  return useMutation({
    mutationFn: (id: string) => sharedPostService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sharedPosts'] })
    },
  })
}

export const useActivateSharedPost = () => {
  return useMutation({
    mutationFn: (id: string) => sharedPostService.activate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['sharedPosts'] })
      queryClient.invalidateQueries({ queryKey: ['sharedPost', id] })
    },
  })
}

export const useSuspendSharedPost = () => {
  return useMutation({
    mutationFn: (id: string) => sharedPostService.suspend(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['sharedPosts'] })
      queryClient.invalidateQueries({ queryKey: ['sharedPost', id] })
    },
  })
}

