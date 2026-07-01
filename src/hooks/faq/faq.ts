import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'

import { queryClient } from '@/lib/api/config'
import { faqService } from '@/lib/api/services/faq/faq.service'
import type {
  FaqCreateRequestDto,
  FaqListQueryParams,
  FaqUpdateRequestDto,
} from '@/lib/api/services/faq/faq.service'

export const useFaq = (id: string) => {
  return useQuery({
    queryKey: ['faq', id],
    queryFn: () => faqService.getById(id),
    enabled: !!id,
  })
}

export const useFaqs = (
  params?: FaqListQueryParams,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: ['faqs', params],
    queryFn: () => faqService.list(params),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
  })
}

export const useCreateFaq = () => {
  return useMutation({
    mutationFn: (data: FaqCreateRequestDto) => faqService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'] })
    },
  })
}

export const useUpdateFaq = () => {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: FaqUpdateRequestDto
    }) => faqService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['faqs'] })
      queryClient.invalidateQueries({ queryKey: ['faq', id] })
    },
  })
}

export const useDeleteFaq = () => {
  return useMutation({
    mutationFn: (id: string) => faqService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'] })
    },
  })
}

// export const useActivateFaq = () => {
//   return useMutation({
//     mutationFn: (id: string) => faqService.activate(id),
//     onSuccess: (_, id) => {
//       queryClient.invalidateQueries({ queryKey: ['faqs'] })
//       queryClient.invalidateQueries({ queryKey: ['faq', id] })
//     },
//   })
// }

// export const useSuspendFaq = () => {
//   return useMutation({
//     mutationFn: (id: string) => faqService.suspend(id),
//     onSuccess: (_, id) => {
//       queryClient.invalidateQueries({ queryKey: ['faqs'] })
//       queryClient.invalidateQueries({ queryKey: ['faq', id] })
//     },
//   })
// }

