import React, { useCallback } from 'react';

import type { ConfirmOptions } from 'material-ui-confirm';
import { useConfirm } from 'material-ui-confirm';
import type { AlertProps } from '@mui/material';
import { Alert, AlertTitle, Icon } from '@mui/material';
import { useSnackbar } from 'notistack';

type NotificationOptions = {
    message: string;
} & AlertProps;

export const useAppActions = () => {
    const confirm = useConfirm();
    const { enqueueSnackbar, closeSnackbar } = useSnackbar();

    // Helper function to show confirmation dialog
    const showConfirmation = useCallback((options: ConfirmOptions) => {
        const finalOptions: ConfirmOptions = {
            title: options.title ?? <Icon color='error' className="tabler-alert-circle w-[88px] h-[88px]" />,
            ...options
        };

        return confirm(finalOptions);
    }, [confirm]);

    // Helper function to show notification
    const showNotification = useCallback((options: NotificationOptions) => {
        const { message, severity = 'success', variant = 'filled', title, ...rest } = options;
        const key = crypto.randomUUID();

        enqueueSnackbar(
            <Alert
                variant={variant}
                onClose={() => { closeSnackbar(key) }}
                severity={severity}
                {...rest}
            >
                <AlertTitle className='text-lg'>{title}</AlertTitle>
                {message}
            </Alert>,
            { key }
        );

        return key;
    }, [enqueueSnackbar, closeSnackbar]);

    return {
        showConfirmation,
        showNotification
    };
}; 
