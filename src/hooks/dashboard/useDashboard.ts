import { useQuery } from '@tanstack/react-query'

import { dashboardService } from '@/lib/api/services/dashboard/dashboard.service'

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => dashboardService.getStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
