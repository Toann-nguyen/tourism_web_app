import { useTranslations } from 'next-intl'

import { useActivateUser, useDeleteUser, useSuspendUser } from '@/hooks/user/user'
import { useAppActions } from '@/utils/use-app-actions'

export const useActions = () => {
  const { showConfirmation, showNotification } = useAppActions()
  const t = useTranslations('users')

  const { mutateAsync: deletes, isPending: deleting } = useDeleteUser()
  const { mutateAsync: suspend, isPending: suspending } = useSuspendUser()
  const { mutateAsync: activate, isPending: activating } = useActivateUser()

  const handleSuspend = async (id: string) => {
    // @ts-ignore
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
    // @ts-ignore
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
    // @ts-ignore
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
