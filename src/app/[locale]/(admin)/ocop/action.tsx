import { useTranslations } from 'next-intl'

import { useActivateOcop, useDeleteOcop, useSuspendOcop } from '@/hooks/ocop/ocop'
import { useAppActions } from '@/utils/use-app-actions'

export const useActions = () => {
  const { showConfirmation, showNotification } = useAppActions()
  const t = useTranslations('ocop')

  const { mutateAsync: deleteOcop, isPending: deleting } = useDeleteOcop()
  const { mutateAsync: activateOcop, isPending: activating } = useActivateOcop()
  const { mutateAsync: suspendOcop, isPending: suspending } = useSuspendOcop()

  const handleDelete = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: t('ban_co_chac_chan_muon_xoa'),
      confirmationButtonProps: {
        color: 'error'
      }
    })

    if (confirmed) {
      try {
        await deleteOcop(id)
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

  const handleActivate = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: t('ban_co_chac_chan_muon_mo_khoa'),
      confirmationButtonProps: {
        color: 'success'
      }
    })

    if (confirmed) {
      try {
        await activateOcop(id)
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

  const handleSuspend = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: t('ban_co_chac_chan_muon_tam_dung'),
      confirmationButtonProps: {
        color: 'error'
      }
    })

    if (confirmed) {
      try {
        await suspendOcop(id)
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
