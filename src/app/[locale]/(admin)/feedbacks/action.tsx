import { useTranslations } from 'next-intl'

import {
  useActivateFeedback,
  useDeleteFeedback,
  useSuspendFeedback,
  useUpdateFeedback
} from '@/hooks/feedback/feedback'
import { useAppActions } from '@/utils/use-app-actions'
import type { FeedbacksStatus } from '@/lib/api/utils/enum'

export const useActions = () => {
  const { showConfirmation, showNotification } = useAppActions()
  const t = useTranslations('feedbacks')

  const { mutateAsync: deletes, isPending: deleting } = useDeleteFeedback()
  const { mutateAsync: suspend, isPending: suspending } = useSuspendFeedback()
  const { mutateAsync: activate, isPending: activating } = useActivateFeedback()
  const { mutateAsync: update, isPending: updating } = useUpdateFeedback()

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

  const handleUpdateStatus = async (id: string, status: FeedbacksStatus) => {
    try {
      await update({ id, data: { status } })
      showNotification({
        message: t('cap_nhat_trang_thai_thanh_cong')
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
    handleUpdateStatus,
    loading: { deleting, suspending, activating, updating }
  }
}
