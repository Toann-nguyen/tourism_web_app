"use client"

// MUI Imports
import { useEffect } from 'react';

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    IconButton,
    Grid,
    FormControl,
    Alert,
} from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs';

// React Hook Form + Zod
import type { SubmitHandler } from 'react-hook-form';
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

// Custom MUI Components
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/components/share/AppReactDatepicker';
import { packageService } from '@/lib/api/services/package.service';
import { useApi } from '@/hooks/useApi';
import type { TenantGetResponseDto } from '@/lib/api/types/generated';
import CustomAutocomplete from '@/@core/components/mui/Autocomplete';
import { tenantService } from '@/lib/api/services/tenant.service';

interface FormProps {
    onSubmit?: (success: boolean) => void,
    data?: TenantGetResponseDto | null,
}

const formSchema = z.object({
    package: z.string().min(1, 'Vui lòng chọn gói dịch vụ'),
    packageExpiredAt: z.string().min(1, 'Vui lòng chọn ngày hết hạn'),
});

type FormValues = z.infer<typeof formSchema>;

const PackageForm = ({ open, onClose, payload }: DialogProps<FormProps>) => {
    const initialData = {
        package: '',
        packageExpiredAt: (new Date()).toISOString()
    };

    // Transform API data to form data
    const getDefaultValues = (): FormValues => {
        if (payload?.data) {
            return {
                package: payload.data.package._id,
                packageExpiredAt: payload.data.packageExpiredAt
            }
        }

        return initialData;
    };

    // API hooks
    const { execute: fetchPackages, data: packages } = useApi(packageService.list, {
        showErrorToast: false,
    });

    const { execute: executeChangePackage, loading: changingPackage } = useApi(tenantService.changePackage, {
        onSuccess: () => {
            payload?.onSubmit?.(true);
            onClose();
        }
    });



    // Set up form
    const {
        control,
        handleSubmit: hookFormSubmit,
        formState: { errors },
        watch
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: getDefaultValues(),
        mode: 'onBlur'
    });

    const selectedPackage = watch('package');

    const selectedPackageName = packages?.find(p => p._id === selectedPackage)?.name;


    const showWarning = selectedPackage && (payload?.data?.stats?.totalStudent ?? 0) > (packages?.find(p => p._id === selectedPackage)?.quota.maxStudent ?? 0);

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        try {
            if (showWarning) return;

            await executeChangePackage(payload?.data?._id, data);
        } catch (error) {
            payload?.onSubmit?.(false);
        }
    };

    useEffect(() => {
        fetchPackages();
    }, [fetchPackages]);

    return (
        <Dialog open={open} onClose={() => onClose()} fullWidth sx={{ '& .MuiDialog-paper': { p: 4, maxWidth: 640, overflowY: 'unset' }, '& .MuiDialogContent-root': { overflowY: 'unset' } }} component={'form'} onSubmit={hookFormSubmit(onSubmit)}>
            <DialogTitle component={'div'}>
                <Typography variant="h4" mb={2}>
                    Thay đổi gói dịch vụ / Gia hạn dịch vụ
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Vui lòng chọn gói dịch vụ và ngày hết hạn.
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
                {showWarning && (
                    <Alert severity="warning" sx={{ mb: 6 }} icon={false}>
                        Không thể chuyển về gói {selectedPackageName}, do số lượng học viên hoạt động đang nhiều hơn số lượng học viên tối đa của gói {selectedPackageName}.
                    </Alert>
                )}

                <Grid container spacing={4} mt={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                            name="package"
                            control={control}
                            render={({ field }) => (
                                <CustomAutocomplete
                                    options={packages ?? []}
                                    value={packages?.find(p => p._id === field.value) ?? null}
                                    fullWidth
                                    clearIcon={false}
                                    onChange={(_, value) => field.onChange(value?._id)}
                                    getOptionKey={(option) => option._id}
                                    getOptionLabel={(option) => option.name}
                                    renderInput={params =>
                                        <CustomTextField {...params} label="Gói dịch vụ"
                                            error={!!errors.package}
                                            helperText={errors.package?.message}
                                        />
                                    }
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller
                            name="packageExpiredAt"
                            control={control}
                            render={({ field }) => (
                                <FormControl fullWidth error={!!errors.packageExpiredAt}>
                                    <AppReactDatepicker
                                        selected={field.value ? new Date(field.value) : null}
                                        onChange={(date: Date | null) => {
                                            field.onChange(date ? date.toISOString().split('T')[0] : '')
                                        }}
                                        placeholderText='Chọn ngày hết hạn'
                                        wrapperClassName='w-full'
                                        dateFormat='dd/MM/yyyy'
                                        minDate={new Date()}
                                        customInput={
                                            <CustomTextField
                                                label={<>Ngày hết hạn <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                                fullWidth
                                                error={!!errors.packageExpiredAt}
                                                helperText={errors.packageExpiredAt?.message}
                                            />
                                        }
                                    />
                                </FormControl>
                            )}
                        />
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions>
                <Button
                    variant="tonal"
                    onClick={() => onClose()}
                    color="secondary"
                >
                    Hủy bỏ
                </Button>
                <Button
                    variant="contained"
                    type="submit"
                    disabled={!!showWarning}
                    loading={changingPackage}
                >
                    Cập nhật
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default PackageForm 
