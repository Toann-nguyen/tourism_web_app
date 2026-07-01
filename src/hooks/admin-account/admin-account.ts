import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { adminAccountService } from '@/lib/api/services/admin-account/admin-account.service'
import type {
  AdminAccountListQueryParams,
  AdminAccountCreateRequestDto
} from '@/lib/api/services/admin-account/admin-account.service'

const QUERY_KEY = 'admin-accounts'

export const useAdminAccounts = (params?: AdminAccountListQueryParams) => {
  return useQuery({
    queryKey: [QUERY_KEY, params],
    queryFn: () => adminAccountService.list(params)
  })
}

export const useAdminAccount = (id: string) => {
  return useQuery({
    queryKey: [QUERY_KEY, id],
    queryFn: () => adminAccountService.getById(id),
    enabled: !!id
  })
}

export const useCreateAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: AdminAccountCreateRequestDto) => adminAccountService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useUpdateAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: AdminAccountCreateRequestDto }) =>
      adminAccountService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useDeleteAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => adminAccountService.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useActivateAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => adminAccountService.activate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useSuspendAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => adminAccountService.suspend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}

export const useAdminAccountLoginSessions = (id: string, params?: any) => {
  return useQuery({
    queryKey: [QUERY_KEY, 'sessions', id, params],
    queryFn: () => adminAccountService.getLoginSessions(id, params),
    enabled: !!id
  })
}

export const useTerminateAdminAccountSession = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, sessionId }: { id: string; sessionId: string }) =>
      adminAccountService.terminateSession(id, sessionId),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, 'sessions', id] })
    }
  })
}

export const useAssignAdminAccountRole = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, roleId }: { id: string; roleId: string }) => adminAccountService.assignRole(id, roleId),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] })
    }
  })
}

export const useResetAdminAccountPassword = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data: _data }: { id: string; data: { password?: string } }) =>
      adminAccountService.resetPassword(id, _data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY, id] })
    }
  })
}

export const useBulkCreateAdminAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (dataList: AdminAccountCreateRequestDto[]) => adminAccountService.bulkCreate(dataList),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    }
  })
}
