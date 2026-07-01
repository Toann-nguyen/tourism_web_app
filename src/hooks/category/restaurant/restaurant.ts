import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { restaurantService } from '@/lib/api/services/category/restaurant/restaurant.service'
import type {
  RestaurantCreateRequestDto,
  RestaurantListQueryParams,
  RestaurantUpdateRequestDto
} from '@/lib/api/services/category/restaurant/restaurant.service'

const QUERY_KEY = 'restaurants'

export const useRestaurants = (params?: RestaurantListQueryParams) => {
  return useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: () => restaurantService.list(params)
  })
}

export const useRestaurant = (id: string) => {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => restaurantService.getById(id),
    enabled: !!id
  })
}

export const useCreateRestaurant = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: RestaurantCreateRequestDto) => restaurantService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useCreateDraftRestaurant = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: RestaurantCreateRequestDto) => restaurantService.createDraft(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useUpdateRestaurant = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: RestaurantUpdateRequestDto }) => restaurantService.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] })
    }
  })
}

export const useDeleteRestaurant = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => restaurantService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useActivateRestaurant = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => restaurantService.activate(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] })
    }
  })
}

export const useSuspendRestaurant = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => restaurantService.suspend(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] })
    }
  })
}

export const useBulkCreateRestaurant = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (dataList: RestaurantCreateRequestDto[]) => restaurantService.bulkCreate(dataList),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}
