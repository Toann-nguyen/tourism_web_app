import { useTranslations } from 'next-intl'

import {
    useActivateOcopReport,
    useDeleteOcopReport,
    useSuspendOcopReport
} from '@/hooks/reports/useOcopReport'
import { useAppActions } from '@/utils/use-app-actions'

export const useActions = () => {
    const { showConfirmation, showNotification } = useAppActions()
    const t = useTranslations('reports')

    const { mutateAsync: deleteItem, isPending: deleting } = useDeleteOcopReport()
    const { mutateAsync: suspendItem, isPending: suspending } = useSuspendOcopReport()
    const { mutateAsync: activateItem, isPending: activating } = useActivateOcopReport()

    const handleSuspend = async (id: string) => {
        const { confirmed } = await showConfirmation({
            description: t('ban_co_chac_chan_muon_tam_dung') || 'Bạn có chắc chắn muốn tạm dừng?',
        })

        if (confirmed) {
            try {
                await suspendItem(id)
                showNotification({
                    message: t('chuyen_doi_trang_thai_thanh_cong') || 'Chuyển đổi trạng thái thành công',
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
            description: t('ban_co_chac_chan_muon_kich_hoat') || 'Bạn có chắc chắn muốn kích hoạt?',
        })

        if (confirmed) {
            try {
                await activateItem(id)
                showNotification({
                    message: t('chuyen_doi_trang_thai_thanh_cong') || 'Chuyển đổi trạng thái thành công',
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
            description: t('ban_co_chac_chan_muon_xoa') || 'Bạn có chắc chắn muốn xóa?',
            confirmationButtonProps: {
                color: 'error',
            },
        })

        if (confirmed) {
            try {
                await deleteItem(id)
                showNotification({
                    message: t('da_xoa_thanh_cong') || 'Đã xóa thành công',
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
        loading: { deleting, suspending, activating },
    }
}
