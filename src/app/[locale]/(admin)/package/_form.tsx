"use client"

// MUI Imports
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    IconButton,
    Grid,
} from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs';

// React Hook Form + Zod
import type { SubmitHandler } from 'react-hook-form';
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

// Custom MUI Components
import CustomTextField from '@core/components/mui/TextField'

// API
import { packageService } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import type { PackageGetResponseDto } from '@/lib/api';
import type { ErrorValidation } from '@/lib/api/utils/error-handler';
import { StandardApiError } from '@/lib/api/utils/error-handler';

// Zod schema for the create form
const formSchema = z.object({
    name: z.string().min(1, 'Vui lòng nhập tên gói dịch vụ'),
    quota: z.object({
        maxClass: z.number().min(1, 'Vui lòng nhập số lớp học tối đa'),
        maxTeacher: z.number().min(1, 'Vui lòng nhập số giáo viên tối đa'),
        maxStudent: z.number().min(1, 'Vui lòng nhập số học viên tối đa'),
    })
});

// Type-safe schema types
type FormValues = z.infer<typeof formSchema>;

interface FormProps {
    onSubmit?: (success: boolean) => void,
    data?: PackageGetResponseDto,
    isEdit?: boolean
}

const initialData: FormValues = {
    name: '',
    quota: {
        maxClass: 1,
        maxTeacher: 1,
        maxStudent: 1
    }
}

const PackageForm = ({ open, onClose, payload }: DialogProps<FormProps>) => {
    const isEdit = payload?.isEdit ?? false;

    // API hooks
    const { execute: executeCreate, loading: creating } = useApi(packageService.create, {
    });

    const { execute: executeUpdate, loading: updating } = useApi(packageService.update, {
    });

    // Transform API data to form data
    const getDefaultValues = (): FormValues => {
        if (payload?.data) {
            return payload.data
        }

        return initialData;
    };

    // Set up form
    const {
        control,
        handleSubmit: hookFormSubmit,
        formState: { errors },
        setError
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: getDefaultValues(),
        mode: 'onBlur'
    })

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        try {
            if (isEdit && payload?.data?._id) {
                await executeUpdate(payload.data._id, data);
            } else {
                await executeCreate(data);
            }

            payload?.onSubmit?.(true);
            onClose();
        } catch (error) {
            payload?.onSubmit?.(false);

            if (error instanceof StandardApiError) {
                const apiError = error as StandardApiError<ErrorValidation>;

                if (apiError.data?.errors) {
                    apiError.data?.errors.forEach((error) => {
                        setError(error.property as keyof FormValues, {
                            type: 'validate',
                            message: error.message
                        });
                    });
                }
            }
        }
    }

    const isLoading = creating || updating;

    return (
        <Dialog open={open} onClose={() => onClose()} maxWidth="md" fullWidth sx={{ '& .MuiDialog-paper': { p: 4 } }} component={'form'} onSubmit={hookFormSubmit(onSubmit)}>
            <DialogTitle component={'div'}>
                <Typography variant="h4" align={'center'} mb={2}>
                    {isEdit ? 'Sửa gói dịch vụ' : 'Tạo gói mới'}
                </Typography>
                <Typography variant="body1" color="text.secondary" align={'center'}>
                    {isEdit ? 'Vui lòng nhập đầy đủ thông tin.' : 'Vui lòng nhập đầy đủ thông tin gói mới.'}
                </Typography>
                <IconButton
                    aria-label="close"
                    onClick={() => onClose()}
                    sx={{ position: 'absolute', right: 12, top: 12 }}
                >
                    <i className="tabler-x" />
                </IconButton>
            </DialogTitle>
            <DialogContent sx={{ pt: 0 }}>
                <Grid container spacing={6}>
                    <Grid size={{ xs: 12 }}>
                        <Controller
                            name="name"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={<>Tên gói dịch vụ <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                    error={!!errors.name}
                                    helperText={errors.name?.message}
                                    placeholder="Tên gói dịch vụ"
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                            name="quota.maxClass"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type="number"
                                    label={<>Lớp học tối đa <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                    error={!!errors.quota?.maxClass}
                                    helperText={errors.quota?.maxClass?.message}
                                    placeholder="10"
                                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                            name="quota.maxTeacher"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type="number"
                                    label={<>Giáo viên tối đa <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                    error={!!errors.quota?.maxTeacher}
                                    helperText={errors.quota?.maxTeacher?.message}
                                    placeholder="10"
                                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller
                            name="quota.maxStudent"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    type="number"
                                    label={<>Học viên tối đa <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                    error={!!errors.quota?.maxStudent}
                                    helperText={errors.quota?.maxStudent?.message}
                                    placeholder="10"
                                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                />
                            )}
                        />
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions sx={{ justifyContent: 'center' }}>
                <Button
                    variant="contained"
                    type="submit"
                    loading={isLoading}
                    loadingPosition='start'
                >
                    {isEdit ? 'Cập nhật' : 'Tạo mới'}
                </Button>
                <Button
                    variant="tonal"
                    onClick={() => onClose()}
                    color="secondary"
                    disabled={isLoading}
                >
                    Hủy bỏ
                </Button>
            </DialogActions>
        </Dialog >
    )
}

export default PackageForm
