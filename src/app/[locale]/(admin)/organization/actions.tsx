import { useApi } from '@/hooks/useApi';
import { tenantService } from '@/lib/api/services/tenant.service';
import { useAppActions } from '@/utils/use-app-actions';

export const useActions = () => {
    const { showConfirmation, showNotification } = useAppActions();

    const { execute: unlock, loading: activating } = useApi(tenantService.activate, {
        onSuccess: () => {
            showNotification({
                message: 'Chuyển đổi trạng thái thành công!'
            });
        }
    });

    const { execute: lock, loading: suspending } = useApi(tenantService.suspend, {
        onSuccess: () => {
            showNotification({
                message: 'Chuyển đổi trạng thái thành công!'
            });
        }
    });

    const { execute: deletes, loading: deleting } = useApi(tenantService.deleteById, {
        onSuccess: () => {
            showNotification({
                message: 'Đã xoá tổ chức'
            });
        }
    });

    const handleLock = async (id: string) => {
        const { confirmed } = await showConfirmation({
            description: 'Sau khi khóa tài khoản, tất cả người dùng thuộc tổ chức sẽ không thể đăng nhập và sử dụng hệ thống. Bạn có chắc chắn khóa tài khoản tổ chức không?'
        });

        if (confirmed) {
            try {
                await lock(id);

                return true;
            } catch (error) {
                return false;
            }
        }

        return false;
    };

    const handleUnLock = async (id: string) => {
        const { confirmed } = await showConfirmation({
            description: 'Sau khi mở khoá, tất cả người dùng thuộc tổ chức sẽ có thể đăng nhập và sử dụng hệ thống. Bạn có chắc chắn mở khóa tài khoản tổ chức không?'
        });

        if (confirmed) {
            try {
                await unlock(id);

                return true;
            } catch (error) {
                return false;
            }
        }

        return false;
    };

    const handleDelete = async (name: string, id: string) => {
        const { confirmed } = await showConfirmation({
            description: `Bạn có chắc chắn muốn xóa tổ chức ${name}? Tất cả các dữ liệu sẽ bị xóa!`,
            confirmationButtonProps: {
                color: 'error'
            }
        });

        if (confirmed) {
            try {
                await deletes(id);

                return true;
            } catch (error) {
                return false;
            }
        }

        return false;
    };

    return {
        handleLock,
        handleUnLock,
        handleDelete,
        loading: { activating, suspending, deleting }
    };
}; 
