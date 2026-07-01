import { useTranslations } from 'next-intl'

import {
  useActivateTouristDestination,
  useDeleteTouristDestination,
  useSuspendTouristDestination,
  useUpdateTouristDestination
} from '@/hooks/category/tourism/tourist-destination'
import { useAppActions } from '@/utils/use-app-actions'

export const useActions = () => {
  const { showConfirmation, showNotification } = useAppActions()
  const t = useTranslations('touristDestinations')

  const { mutateAsync: deletes, isPending: deleting } = useDeleteTouristDestination()
  const { mutateAsync: suspend, isPending: suspending } = useSuspendTouristDestination()
  const { mutateAsync: activate, isPending: activating } = useActivateTouristDestination()
  const { mutateAsync: update, isPending: togglingHot } = useUpdateTouristDestination()

  const handleSuspend = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: t('ban_co_chac_chan_muon_tam_dung'),
      confirmationButtonProps: {
        color: 'error'
      }
    })

    if (confirmed) {
      try {
        await suspend(id)
        showNotification({
          message: t('chuyen_doi_trang_thai_thanh_cong')
        })

        return true
      } catch (error) {
        return false
      }
    }

    return false
  }

  const handleActivate = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: t('ban_co_chac_chan_muon_kich_hoat'),
      confirmationButtonProps: {
        color: 'success'
      }
    })

    if (confirmed) {
      try {
        await activate(id)
        showNotification({
          message: t('chuyen_doi_trang_thai_thanh_cong')
        })

        return true
      } catch (error) {
        return false
      }
    }

    return false
  }

  const handleDelete = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: t('ban_co_chac_chan_muon_xoa'),
      confirmationButtonProps: {
        color: 'error'
      }
    })

    if (confirmed) {
      try {
        await deletes(id)
        showNotification({
          message: t('da_xoa_thanh_cong')
        })

        return true
      } catch (error) {
        return false
      }
    }

    return false
  }

  const handleToggleHot = async (id: string, currentStatus: boolean) => {
    try {
      await update({ id, data: { isHot: !currentStatus } })
      showNotification({
        message: t('cap_nhat_thanh_cong')
      })

      return true
    } catch (error) {
      return false
    }
  }

  return {
    handleDelete,
    handleSuspend,
    handleActivate,
    handleToggleHot,
    loading: { deleting, suspending, activating, togglingHot }
  }
}
