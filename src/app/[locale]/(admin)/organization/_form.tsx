"use client"

import type { ChangeEvent } from 'react';
import { useState, useEffect, useRef } from 'react'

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
    Grid,
    InputAdornment,
    FormControl,
    Icon,
    Divider,
} from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs';

// React Hook Form + Zod
import type { FieldErrors, SubmitHandler } from 'react-hook-form';
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import CustomAutocomplete from '@core/components/mui/Autocomplete'

// Custom MUI Components
import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@core/components/mui/Avatar'
import AppReactDatepicker from '@/components/share/AppReactDatepicker';
import type { DatabaseIdResponseDto, TenantGetResponseDto } from '@/lib/api';
import { packageService, StandardApiError, uploadService } from '@/lib/api';
import { tenantService } from '@/lib/api/services/tenant.service';
import { useApi } from '@/hooks/useApi';
import type { ErrorValidation } from '@/lib/api/utils/error-handler';

const createFormSchema = z.object({
    domain: z.string().min(1, 'Vui lòng nhập tên tổ chức').max(32, 'Tên tổ chức không được vượt quá 32 ký tự'),
    logo: z.string().min(1, 'Vui lòng tải ảnh logo'),
    name: z.string().min(1, 'Vui lòng nhập tên tổ chức').max(32, 'Tên tổ chức không được vượt quá 32 ký tự'),
    shortName: z.string().min(1, 'Vui lòng nhập tên viết tắt').max(16, 'Tên viết tắt không được vượt quá 16 ký tự'),
    description: z.string().optional(),
    email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
    username: z.string().min(1, 'Vui lòng nhập tên đăng nhập')
        .regex(/^[a-z0-9]+$/, 'Tên đăng nhập chỉ chứa chữ cái thường và số'),
    package: z.string().min(1, 'Vui lòng chọn gói dịch vụ'),
    packageExpiredAt: z.string().min(1, 'Vui lòng chọn ngày hết hạn')
});

const editFormSchema = z.object({
    logo: z.string().min(1, 'Vui lòng tải ảnh logo'),
    shortName: z.string().min(1, 'Vui lòng nhập tên viết tắt').max(16, 'Tên viết tắt không được vượt quá 16 ký tự'),
    name: z.string().min(1, 'Vui lòng nhập tên tổ chức').max(32, 'Tên tổ chức không được vượt quá 32 ký tự'),
    description: z.string().optional(),
    email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
});

type CreateFormSchema = z.infer<typeof createFormSchema>;
type EditFormSchema = z.infer<typeof editFormSchema>;
type FormValues = CreateFormSchema | EditFormSchema;

interface FormProps {
    onSubmit?: (success: boolean, data?: DatabaseIdResponseDto | null) => void,
    data?: TenantGetResponseDto | null,
    isEdit?: boolean
}

const initialData: FormValues = {
    domain: '',
    logo: '',
    name: '',
    shortName: '',
    description: '',
    email: '',
    username: '',
    package: '',
    packageExpiredAt: (new Date()).toISOString()
}

const OrganizationForm = ({ open, onClose, payload }: DialogProps<FormProps>) => {
    const isEdit = payload?.isEdit ?? false;
    const [previewSrc, setPreviewSrc] = useState<string | null>(null)
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // API hooks
    const { execute: fetchPackages, data: packages } = useApi(packageService.list, {
        showErrorToast: false,
    });

    const { execute: executeCreate, loading: creating } = useApi(tenantService.create, {
        onSuccess: (data) => {
            payload?.onSubmit?.(true, data);
            onClose();
        }
    });

    const { execute: executeUpdate, loading: updating } = useApi(tenantService.update, {
        onSuccess: () => {
            payload?.onSubmit?.(true);
            onClose();
        }
    });

    // Transform API data to form data
    const getDefaultValues = (): FormValues => {
        if (payload?.data) {
            return payload.data
        }

        return initialData;
    };

    // Choose schema based on isEdit flag
    const formSchema = isEdit ? editFormSchema : createFormSchema

    // Set up form
    const {
        watch,
        control,
        handleSubmit: hookFormSubmit,
        formState: { errors },
        setValue,
        setError,
        getFieldState
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: getDefaultValues(),
        mode: 'onBlur'
    })

    const username = watch('username');
    const domainState = getFieldState('domain');

    // Update preview if logo exists
    useEffect(() => {
        if (payload?.data?.logo) {
            setPreviewSrc(payload.data.logo ?? null)
        }
    }, [payload?.data?.logo])

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const file = e.target.files[0]

            if (file.size > 1 * 1024 * 1024) {
                setError('logo', {
                    type: 'validate',
                    message: 'Kích thước file không được vượt quá 1MB'
                });
            } else {
                try {
                    setUploading(true);
                    const response = await uploadService.upload(file);

                    if (response.data) {
                        setValue('logo', response.data.completedUrl, {
                            shouldValidate: true,
                        });
                        setPreviewSrc(response.data.completedUrl);
                    } else {
                        setError('logo', {
                            type: 'validate',
                            message: 'Tải ảnh lỗi'
                        });
                    }

                } catch (error) {
                    if (error instanceof StandardApiError) {
                        setError('logo', {
                            type: 'validate',
                            message: error.message
                        });
                    }
                } finally {
                    setUploading(false);
                }
            }

        }
    }

    const handleClearImage = () => {
        setPreviewSrc(null)
        setValue('logo', '')

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        try {
            if (isEdit && payload?.data?._id) {
                await executeUpdate(payload.data._id, data);
            } else {
                await executeCreate(data);
            }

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

    useEffect(() => {
        if (username && !domainState.isDirty) {
            setValue('domain', username, {
                shouldDirty: false,
                shouldValidate: true
            })
        }
    }, [domainState.isDirty, setValue, username])

    useEffect(() => {
        fetchPackages();
    }, [fetchPackages]);

    return (
        <Dialog open={open} onClose={() => onClose()} maxWidth="md" fullWidth sx={{ '& .MuiDialog-paper': { p: 4 } }} component={'form'} onSubmit={hookFormSubmit(onSubmit)}>
            <DialogTitle component={'div'}>
                <Typography variant="h4" align={'center'} mb={2}>
                    {isEdit ? 'Thay đổi thông tin' : 'Tạo tổ chức mới'}
                </Typography>
                <Typography variant="body1" color="text.secondary" align={'center'}>
                    {isEdit ? 'Chỉnh sửa thông tin cơ bản.' : 'Vui lòng nhập đầy đủ thông tin tổ chức mới.'}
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
                <FormControl fullWidth sx={{ mb: 4 }}>
                    <Typography variant="body2" component="label">
                        Tải ảnh logo <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography>
                    </Typography>

                    <Box display="flex" alignItems="center" gap={2} my={4}>
                        <Box
                            sx={{
                                width: 80,
                                height: 80,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 1,
                                overflow: 'hidden',
                            }}
                        >
                            {previewSrc ? (
                                <img
                                    src={previewSrc}
                                    alt="Logo preview"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />
                            ) : (
                                <CustomAvatar
                                    variant="rounded"
                                    sx={{ width: '100%', height: '100%', backgroundColor: '#EEEDF0' }}
                                >
                                    <Icon className='tabler-photo' fontSize='large' />
                                </CustomAvatar>
                            )}
                        </Box>
                        <Box>
                            <input
                                accept="image/jpeg,image/png,image/svg+xml"
                                style={{ display: 'none' }}
                                id="logo-upload"
                                type="file"
                                onChange={handleFileChange}
                                ref={fileInputRef}
                            />
                            <Box sx={{ mt: 1 }}>
                                <Typography variant="caption" color="text.secondary" display="block">• Tỉ lệ 1:1</Typography>
                                <Typography variant="caption" color="text.secondary" display="block">• Định dạng JPG, PNG hoặc SVG</Typography>
                                <Typography variant="caption" color="text.secondary" display="block">• Kích thước tối đa 1MB</Typography>
                            </Box>
                        </Box>
                    </Box>
                    <Box display="flex" gap={2}>
                        <label htmlFor="logo-upload">
                            <Button
                                variant="contained"
                                size="small"
                                component="span"
                                loading={uploading}
                            >
                                Tải ảnh
                            </Button>
                        </label>
                        <Button
                            variant="tonal"
                            color="secondary"
                            size="small"
                            disabled={!previewSrc || uploading}
                            onClick={handleClearImage}
                        >
                            Xoá ảnh
                        </Button>
                    </Box>
                    {errors.logo && (
                        <Typography component="span" fontSize={14} mt={1} color="error.main">{errors.logo.message}</Typography>
                    )}
                </FormControl>

                <Grid container spacing={6}>
                    <Grid size={{ xs: 12 }}>
                        <Controller
                            name="name"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={<>Tên tổ chức <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                    error={!!errors.name}
                                    helperText={errors.name?.message || `${field.value.length || 0}/32 ký tự`}
                                    placeholder="Trường THPT Chuyên ĐH Sư Phạm"
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Controller
                            name="shortName"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={<>Tên viết tắt <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                    error={!!errors.shortName}
                                    helperText={errors.shortName?.message || `${field.value.length || 0}/16 ký tự`}
                                    placeholder="HNUE High School"
                                />
                            )}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Controller
                            name="description"
                            control={control}
                            render={({ field }) => (
                                <CustomTextField
                                    {...field}
                                    fullWidth
                                    label={<>Mô tả <Typography component="span" fontSize={14} lineHeight={1} color="text.disabled">(không bắt buộc)</Typography></>}
                                    multiline
                                    rows={4}
                                    error={!!errors.description}
                                    helperText={errors.description?.message}
                                    placeholder="Trường Trung học phổ thông chuyên, Đại học Sư phạm Hà Nội, tiền thân là Khối Trung học phổ thông chuyên Toán-Tin của Trường Đại học Sư phạm Hà Nội, thường gọi là Chuyên Sư phạm, là một trường chuyên công lập trực thuộc Trường Đại học Sư phạm Hà Nội."
                                />
                            )}
                        />
                    </Grid>

                    {!isEdit && (
                        <>
                            <Grid size={{ xs: 12 }}>
                                <Controller
                                    name="email"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            type="email"
                                            label={<>Email <Typography component="span" fontSize={14} lineHeight={1} color="text.disabled">(không bắt buộc)</Typography></>}
                                            error={!!errors.email}
                                            helperText={errors.email?.message}
                                            placeholder="supham@gmail.com"
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, md: 6 }}>
                                <Controller
                                    name="package"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomAutocomplete
                                            options={packages ?? []}
                                            fullWidth
                                            onChange={(_, value) => field.onChange(value?._id)}
                                            getOptionKey={(option) => option._id}
                                            getOptionLabel={(option) => option.name}
                                            renderInput={params =>
                                                <CustomTextField {...params} label="Gói dịch vụ"
                                                    error={!!(errors as FieldErrors<CreateFormSchema>).package}
                                                    helperText={(errors as FieldErrors<CreateFormSchema>).package?.message}
                                                />
                                            }
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, md: 6 }}>
                                <Controller
                                    name="packageExpiredAt"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControl fullWidth error={!!(errors as FieldErrors<CreateFormSchema>).packageExpiredAt}>
                                            <AppReactDatepicker
                                                selected={field.value ? new Date(field.value) : null}
                                                onChange={(date: Date | null) => {
                                                    field.onChange(date ? date.toISOString() : '')
                                                }}
                                                placeholderText='Chọn ngày hết hạn'
                                                wrapperClassName='w-full'
                                                minDate={new Date()}
                                                dateFormat='MM/dd/yyyy'
                                                customInput={
                                                    <CustomTextField
                                                        label={<>Ngày hết hạn <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                                        fullWidth
                                                        error={!!(errors as FieldErrors<CreateFormSchema>).packageExpiredAt}
                                                        helperText={(errors as FieldErrors<CreateFormSchema>).packageExpiredAt?.message}
                                                    />
                                                }
                                            />
                                        </FormControl>
                                    )}
                                />
                            </Grid>
                        </>
                    )}
                </Grid>

                {!isEdit && (
                    <>
                        <Divider textAlign="left" sx={{ my: 6, '&::before': { width: 0 } }}>
                            <Typography variant="body2" fontWeight={600}>
                                Thông tin đăng nhập
                            </Typography>
                        </Divider>

                        <Grid container spacing={3}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Controller
                                    name="username"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label={<>Tên đăng nhập <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                            error={!!(errors as FieldErrors<CreateFormSchema>).username}
                                            helperText={(errors as FieldErrors<CreateFormSchema>).username?.message}
                                            placeholder="dhsupham"
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Controller
                                    name="domain"
                                    control={control}
                                    render={({ field }) => (
                                        <CustomTextField
                                            {...field}
                                            fullWidth
                                            label={<>Tên sub-domain <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                                            error={!!(errors as FieldErrors<CreateFormSchema>).domain}
                                            helperText={(errors as FieldErrors<CreateFormSchema>).domain?.message}
                                            placeholder="dhsupham"
                                            slotProps={{
                                                input: {
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <Typography variant="body2">.genieteach.com</Typography>
                                                        </InputAdornment>
                                                    )
                                                }
                                            }}
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </>
                )}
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

export default OrganizationForm
