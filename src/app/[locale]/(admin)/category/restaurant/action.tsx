import { useTranslations } from 'next-intl'

import {
  useActivateRestaurant,
  useDeleteRestaurant,
  useSuspendRestaurant
} from '@/hooks/category/restaurant/restaurant'
import { useAppActions } from '@/utils/use-app-actions'

export const useActions = () => {
  const { showConfirmation, showNotification } = useAppActions()
  const t = useTranslations('restaurants')

  const { mutateAsync: deleteRestaurant, isPending: deleting } = useDeleteRestaurant()
  const { mutateAsync: activateRestaurant, isPending: activating } = useActivateRestaurant()
  const { mutateAsync: suspendRestaurant, isPending: suspending } = useSuspendRestaurant()

  const handleDelete = async (id: string) => {
    try {
      const { confirmed } = await showConfirmation({
        description: t('ban_co_chac_chan_muon_xoa'),
        confirmationButtonProps: {
          color: 'error'
        }
      })

      if (!confirmed) return false

      await deleteRestaurant(id)
      showNotification({
        message: t('da_xoa_thanh_cong')
      })

      return true
    } catch (error) {
      return false
    }
  }

  const handleActivate = async (id: string) => {
    try {
      const { confirmed } = await showConfirmation({
        description: t('ban_co_chac_chan_muon_kich_hoat'),
        confirmationButtonProps: {
          color: 'success'
        }
      })

      if (!confirmed) return false

      await activateRestaurant(id)
      showNotification({
        message: t('thanh_cong')
      })

      return true
    } catch (error) {
      return false
    }
  }

  const handleSuspend = async (id: string) => {
    try {
      const { confirmed } = await showConfirmation({
        description: t('ban_co_chac_chan_muon_tam_dung'),
        confirmationButtonProps: {
          color: 'error'
        }
      })

      if (!confirmed) return false

      await suspendRestaurant(id)
      showNotification({
        message: t('thanh_cong')
      })

      return true
    } catch (error) {
      return false
    }
  }

  return {
    handleDelete,
    handleActivate,
    handleSuspend,
    loading: {
      deleting,
      activating,
      suspending
    }
  }
}
