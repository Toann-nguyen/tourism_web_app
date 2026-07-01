import { useTranslations } from 'next-intl'

import {
  useDeleteFaq,
} from '@/hooks/faq/faq'
import { useAppActions } from '@/utils/use-app-actions'

export const useActions = () => {
  const { showConfirmation, showNotification } = useAppActions()
  const t = useTranslations('faq')

  const { mutateAsync: deletes, isPending: deleting } = useDeleteFaq()

  const handleDelete = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: t('ban_co_chac_chan_muon_xoa'),
      confirmationButtonProps: {
        color: 'error',
      },
    })

    if (confirmed) {
      try {
        await deletes(id)
        showNotification({
          message: t('da_xoa_thanh_cong'),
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
    loading: { deleting },
  }
}

