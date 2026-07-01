import { useAppActions } from '@/utils/use-app-actions'
import { packageService } from '@/lib/api'
import { useApi } from '@/hooks/useApi'

export const useActions = () => {
  const { showConfirmation, showNotification } = useAppActions()

  // API hooks for package operations
  const { execute: unlock, loading: activating } = useApi(packageService.activate, {
    onSuccess: () => {
      showNotification({
        message: 'Đã mở gói dịch vụ.'
      })
    }
  })

  const { execute: lock, loading: suspending } = useApi(packageService.suspend, {
    onSuccess: () => {
      showNotification({
        message: 'Đã dừng gói dịch vụ.'
      })
    }
  })

  const { execute: deletes, loading: deleting } = useApi(packageService.deleteById, {
    onSuccess: () => {
      showNotification({
        message: 'Đã xoá gói dịch vụ.'
      })
    }
  })

  const handleLock = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: 'Bạn có chắc chắn muốn dừng gói dịch vụ này?',
      confirmationButtonProps: {
        color: 'error'
      }
    })

    if (confirmed) {
      try {
        await lock(id)

        return true
      } catch (error) {
        return false
      }
    }

    return false
  }

  const handleUnLock = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: 'Bạn có chắc chắn muốn mở gói dịch vụ này?',
      confirmationButtonProps: {
        color: 'success'
      }
    })

    if (confirmed) {
      try {
        await unlock(id)

        return true
      } catch (error) {
        return false
      }
    }

    return false
  }

  const handleDelete = async (id: string) => {
    const { confirmed } = await showConfirmation({
      description: `Bạn có chắc chắn muốn xoá gói dịch vụ này?`,
      confirmationButtonProps: {
        color: 'error'
      }
    })

    if (confirmed) {
      try {
        await deletes(id)

        return true
      } catch (error) {
        return false
      }
    }

    return false
  }

  return {
    handleLock,
    handleUnLock,
    handleDelete,
    loading: { activating, suspending, deleting }
  }
}
