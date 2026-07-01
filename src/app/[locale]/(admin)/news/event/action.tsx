import { useTranslations } from 'next-intl'

import { useActivateEvent, useDeleteEvent, useSuspendEvent } from '@/hooks/category/events/event'
import { useAppActions } from '@/utils/use-app-actions'

export const useActions = () => {
  const { showConfirmation, showNotification } = useAppActions()
  const t = useTranslations('festivalsEvents')

  const { mutateAsync: deletes, isPending: deleting } = useDeleteEvent()
  const { mutateAsync: suspend, isPending: suspending } = useSuspendEvent()
  const { mutateAsync: activate, isPending: activating } = useActivateEvent()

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

  return {
    handleDelete,
    handleSuspend,
    handleActivate,
    loading: { deleting, suspending, activating }
  }
}
