  import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

  import { queryClient } from '@/lib/api/config'
  import { feedbackService } from '@/lib/api/services/feedback/feedback.service'
  import type {
    FeedbackCreateRequestDto,
    FeedbackListQueryParams,
    FeedbackUpdateRequestDto,
  } from '@/lib/api/services/feedback/feedback.service'

  export const useFeedback = (id: string) => {
    return useQuery({
      queryKey: ['feedback', id],
      queryFn: () => feedbackService.getById(id),
      enabled: !!id,
    })
  }

  export const useFeedbacks = (params?: FeedbackListQueryParams, options?: { enabled?: boolean }) => {
    return useQuery({
      queryKey: ['feedbacks', params],
      queryFn: () => feedbackService.list(params),
      enabled: options?.enabled ?? true,
      placeholderData: keepPreviousData,
    })
  }

  export const useCreateFeedback = () => {
    return useMutation({
      mutationFn: (data: FeedbackCreateRequestDto) => feedbackService.create(data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['feedbacks'] })
      },
    })
  }

  export const useUpdateFeedback = () => {
    return useMutation({
      mutationFn: ({ id, data }: { id: string; data: FeedbackUpdateRequestDto }) => feedbackService.update(id, data),
      onSuccess: (_, { id }) => {
        queryClient.invalidateQueries({ queryKey: ['feedbacks'] })
        queryClient.invalidateQueries({ queryKey: ['feedback', id] })
      },
    })
  }

  export const useDeleteFeedback = () => {
    return useMutation({
      mutationFn: (id: string) => feedbackService.deleteById(id),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['feedbacks'] })
      },
    })
  }

  export const useActivateFeedback = () => {
    return useMutation({
      mutationFn: (id: string) => feedbackService.activate(id),
      onSuccess: (_, id) => {
        queryClient.invalidateQueries({ queryKey: ['feedbacks'] })
        queryClient.invalidateQueries({ queryKey: ['feedback', id] })
      },
    })
  }

  export const useSuspendFeedback = () => {
    return useMutation({
      mutationFn: (id: string) => feedbackService.suspend(id),
      onSuccess: (_, id) => {
        queryClient.invalidateQueries({ queryKey: ['feedbacks'] })
        queryClient.invalidateQueries({ queryKey: ['feedback', id] })
      },
    })
  }

