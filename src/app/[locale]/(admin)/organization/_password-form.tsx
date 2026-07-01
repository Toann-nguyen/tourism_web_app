"use client"

import { useState } from 'react'

// MUI Imports
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    IconButton,
    Stack,
    Alert,
    Tooltip
} from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs';

// Custom MUI Components
import { z } from 'zod';

import type { SubmitHandler } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import CustomTextField from '@core/components/mui/TextField'
import { useApi } from '@/hooks/useApi';
import { tenantService } from '@/lib/api/services/tenant.service';
import type { TenantGetResponseDto } from '@/lib/api/types/generated';

// Types
interface FormProps {
    onSubmit?: (success: boolean) => void,
    data?: TenantGetResponseDto | null,
}

const formSchema = z.object({
    password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

type FormValues = z.infer<typeof formSchema>;

const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let password = '';

    for (let i = 0; i < 12; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return password;
};

const PasswordForm = ({ open, onClose, payload }: DialogProps<FormProps>) => {
    const [copied, setCopied] = useState(false);

    const { execute: executeResetPassword, loading: resettingPassword } = useApi(tenantService.resetPassword, {
        onSuccess: () => {
            onClose();
        }
    });

    const {
        control,
        handleSubmit: hookFormSubmit,
        formState: { errors },
        getValues
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            password: generatePassword()
        },
        mode: 'onBlur'
    });

    const handleCopy = () => {
        navigator.clipboard.writeText(getValues('password'));
        setCopied(true);
    };

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        try {
            await executeResetPassword(payload?.data?._id, data);
            payload?.onSubmit?.(true);
            onClose();
        } catch (error) {
            payload?.onSubmit?.(false);
        }
    };

    return (
        <Dialog
            component={'form'} onSubmit={hookFormSubmit(onSubmit)}
            open={open}
            onClose={() => onClose()}
            maxWidth="xs"
            fullWidth
        >
            <DialogTitle component={'div'}>
                <Typography variant="h4" mb={2}>
                    Cung cấp mật khẩu mới
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Đây là mật khẩu một lần để tổ chức đăng nhập lần đầu.
                    Khi đăng nhập, tổ chức sẽ được yêu cầu tạo mật khẩu mới.
                </Typography>
                <IconButton
                    aria-label="close"
                    onClick={() => onClose()}
                    sx={{ position: 'absolute', right: 12, top: 12 }}
                >
                    <i className="tabler-x" />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ pt: 3 }}>
                <Box>
                    <Typography variant="body2" component="label" color='text.primary' htmlFor="new-password" sx={{ mb: 1, display: 'block' }}>
                        Mật khẩu mới
                    </Typography>

                    <Stack direction='row' alignItems='start' gap={2}>
                        <Controller
                            name="password"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    error={!!errors.password}
                                    helperText={errors.password?.message}
                                />
                            )}
                        />
                        <Tooltip
                            placement='top'
                            title='Sao chép'
                        >
                            <IconButton onClick={handleCopy}>
                                <i className="tabler-copy" />
                            </IconButton>
                        </Tooltip>
                    </Stack>

                    {copied && (
                        <Alert
                            severity="success"
                            icon={false}
                            sx={{ mt: 4, py: 1.5 }}
                        >
                            Mật khẩu đã được sao chép.
                        </Alert>
                    )}
                </Box>
            </DialogContent>

            <DialogActions sx={{ justifyContent: 'end' }}>
                <Button
                    variant="outlined"
                    onClick={() => onClose()}
                    color="secondary"
                    sx={{ minWidth: 120 }}
                >
                    Hủy bỏ
                </Button>
                <Button
                    variant="contained"
                    type='submit'
                    loading={resettingPassword}
                    loadingPosition='start'
                >
                    Lưu và áp dụng
                </Button>
            </DialogActions>
        </Dialog >
    )
};

export default PasswordForm; 
