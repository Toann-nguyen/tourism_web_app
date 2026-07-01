'use client'

import type { ChangeEvent } from 'react'

import { useState, useRef, useEffect } from 'react'

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Typography,
  Box,
  InputAdornment,
  Divider
} from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'
import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import { useCreateUser } from '@/hooks/user/user'
import type { UserDto, UserCreateRequestDto } from '@/lib/api/services/user/user.service'
import { useAppActions } from '@/utils/use-app-actions'
import { uploadService, StandardApiError } from '@/lib/api'

const createFormSchema = (t: any) =>
  z.object({
    fullName: z.string().min(1, t('vui_long_nhap_ho_ten')),
    email: z.string().email(t('email_khong_hop_le')).min(1, t('vui_long_nhap_email')),
    phoneNumber: z.string().min(1, t('vui_long_nhap_sdt')),
    gender: z.enum(['male', 'female']).optional(),
    birthday: z.string().optional(),
    address: z.string().optional(),
    username: z.string().min(1, 'Vui lòng nhập tên đăng nhập'),
    password: z.string().min(8, t('yeu_cau_mat_khau_1')),
    avatar: z.string().optional()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

interface FormProps {
  onSubmit?: (success: boolean) => void
  data?: UserDto
  isEdit?: boolean
}

const initialData: FormValues = {
  fullName: '',
  email: '',
  phoneNumber: '',
  gender: 'male',
  birthday: '',
  address: '',
  username: '',
  password: '',
  avatar: ''
}

const UserForm = ({ open, onClose, payload }: DialogProps<FormProps>) => {
  const t = useTranslations('users')
  const isEdit = payload?.isEdit ?? false
  const { showNotification } = useAppActions()

  const { mutateAsync: executeCreate } = useCreateUser()

  const getDefaultValues = (): FormValues => {
    if (payload?.data) {
      return {
        fullName: payload.data.fullName,
        email: payload.data.email,
        phoneNumber: payload.data.phoneNumber,
        gender: payload.data.gender || 'male',
        birthday: payload.data.birthday || '',
        address: payload.data.address || '',
        username: (payload.data as any).username || '',
        password: ''
      }
    }

    return initialData
  }

  const formSchema = createFormSchema(t)

  const {
    control,
    handleSubmit: hookFormSubmit,
    formState: { errors, isSubmitting },
    setValue
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
    mode: 'onBlur'
  })

  const [previewSrc, setPreviewSrc] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (payload?.data?.avatar) {
      setPreviewSrc(payload.data.avatar)
    }
  }, [payload?.data])

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (file) {
      if (file.size > 1024 * 1024) {
        showNotification({ message: t('kich_thuoc_toi_da_1mb'), severity: 'error' })

        return
      }

      try {
        setUploading(true)
        const response = await uploadService.upload(file)

        if (response.data) {
          setValue('avatar', response.data.completedUrl)
          setPreviewSrc(response.data.completedUrl)
        }
      } catch (error) {
        if (error instanceof StandardApiError) {
          showNotification({ message: error.message, severity: 'error' })
        } else {
          showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
        }
      } finally {
        setUploading(false)
      }
    }
  }

  const handleClearImage = () => {
    setPreviewSrc(null)
    setValue('avatar', '')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const onSubmit = async (data: FormValues) => {
    try {
      if (isEdit) {
        // Implement update if needed
      } else {
        await executeCreate(data as UserCreateRequestDto)
      }

      showNotification({ message: t('thanh_cong'), severity: 'success' })
      onClose()
      payload?.onSubmit?.(true)
    } catch (error) {
      showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
      payload?.onSubmit?.(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => onClose()}
      maxWidth='md'
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 3,
          p: { xs: 4, sm: 6 },
          maxWidth: 1000,
          maxHeight: 850,
          margin: { xs: 4, sm: 8 }
        }
      }}
      component='form'
      onSubmit={hookFormSubmit(onSubmit)}
    >
      <DialogTitle component='div' sx={{ textAlign: 'center', pb: 0 }}>
        <Typography variant='h4' fontWeight={600} gutterBottom>
          {isEdit ? t('chinh_sua_ho_so') : t('tao_ho_so_moi')}
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {t('mo_ta_tao_ho_so')}
        </Typography>
        <IconButton aria-label='close' onClick={() => onClose()} sx={{ position: 'absolute', right: 16, top: 16 }}>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 6 }}>
        <Grid container spacing={5}>
          {/* Avatar Section */}
          <Grid size={{ xs: 12 }}>
            <Box
              display='flex'
              flexDirection={{ xs: 'column', sm: 'row' }}
              alignItems={{ xs: 'center', sm: 'flex-start' }}
              gap={{ xs: 4, sm: 5 }}
            >
              <Box
                sx={{
                  width: 100,
                  height: 100,
                  bgcolor: 'action.selected',
                  borderRadius: 1,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                {previewSrc ? (
                  <img src={previewSrc} alt='Avatar' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <i className='tabler-user' style={{ fontSize: '3rem' }} />
                )}
              </Box>
              <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                <Typography variant='body2' fontWeight={600} sx={{ mb: 2 }}>
                  {t('tai_anh')}{' '}
                  <Typography component='span' variant='caption' color='text.disabled'>
                    {t('khong_bat_buoc')}
                  </Typography>
                </Typography>
                <Box sx={{ border: '1px dashed', borderColor: 'divider', p: 2, borderRadius: 1, mb: 2 }}>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    {t('ti_le_anh')}
                  </Typography>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    {t('dinh_dang_anh')}
                  </Typography>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    {t('kich_thuoc_toi_da_1mb')}
                  </Typography>
                </Box>
                <Box display='flex' gap={2} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
                  <Button variant='contained' size='small' component='label' disabled={uploading}>
                    {uploading ? t('dang_tai') : t('tai_anh')}
                    <input
                      hidden
                      type='file'
                      accept='image/png, image/jpeg'
                      onChange={handleFileChange}
                      ref={fileInputRef}
                    />
                  </Button>
                  <Button
                    variant='tonal'
                    size='small'
                    color='secondary'
                    onClick={handleClearImage}
                    disabled={!previewSrc || uploading}
                  >
                    {t('xoa_anh')}
                  </Button>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Form Fields */}
          <Grid size={{ xs: 12 }}>
            <Controller
              name='fullName'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('ten_dang_nhap')}
                  required
                  error={!!errors.fullName}
                  helperText={errors.fullName?.message}
                  placeholder={t('ten_dang_nhap')}
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='email'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('email')}
                  required
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  placeholder={t('email')}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='phoneNumber'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('so_dien_thoai')}
                  required
                  error={!!errors.phoneNumber}
                  helperText={errors.phoneNumber?.message}
                  placeholder={t('so_dien_thoai')}
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='gender'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  select
                  label={t('gioi_tinh')}
                  required
                  error={!!errors.gender}
                  helperText={errors.gender?.message}
                >
                  <MenuItem value='male'>{t('nam')}</MenuItem>
                  <MenuItem value='female'>{t('nu')}</MenuItem>
                </CustomTextField>
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='birthday'
              control={control}
              render={({ field: { value, onChange } }) => (
                <AppReactDatepicker
                  selected={value ? new Date(value) : null}
                  onChange={(date: Date | null) => {
                    onChange(date ? date.toISOString().split('T')[0] : '')
                  }}
                  placeholderText={t('chon_ngay_sinh')}
                  dateFormat='dd/MM/yyyy'
                  customInput={
                    <CustomTextField
                      fullWidth
                      label={t('ngay_sinh')}
                      required
                      error={!!errors.birthday}
                      helperText={errors.birthday?.message}
                      slotProps={{
                        input: {
                          startAdornment: (
                            <InputAdornment position='start'>
                              <i className='tabler-calendar' />
                            </InputAdornment>
                          )
                        }
                      }}
                    />
                  }
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Controller
              name='address'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('dia_chi_khong_bat_buoc')}
                  error={!!errors.address}
                  helperText={errors.address?.message}
                  placeholder={t('dia_chi')}
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Divider
              textAlign='left'
              sx={{
                my: 2,
                '&::before': { display: 'none' }
              }}
            >
              <Typography variant='body2' color='text.secondary' fontWeight={600}>
                {t('thong_tin_dang_nhap')}
              </Typography>
            </Divider>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Controller
              name='username'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('ten_dang_nhap')}
                  required
                  error={!!errors.username}
                  helperText={errors.username?.message}
                  placeholder={t('ten_dang_nhap')}
                />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Controller
              name='password'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('mat_khau')}
                  required
                  type='password'
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  placeholder={t('mat_khau')}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position='start'>
                          <i className='tabler-lock' />
                        </InputAdornment>
                      )
                    }
                  }}
                />
              )}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          justifyContent: 'center',
          pb: 6,
          px: { xs: 4, sm: 10 },
          gap: { xs: 2, sm: 4 },
          flexDirection: { xs: 'column', sm: 'row' }
        }}
      >
        <Button
          variant='contained'
          type='submit'
          disabled={isSubmitting}
          sx={{ minWidth: 120, borderRadius: 2, width: { xs: '100%', sm: 'auto' } }}
        >
          {isEdit ? t('cap_nhat') : t('tao_moi')}
        </Button>
        <Button
          variant='tonal'
          onClick={() => onClose()}
          color='secondary'
          sx={{
            minWidth: 120,
            borderRadius: 2,
            bgcolor: '#f1f1f2',
            width: { xs: '100%', sm: 'auto' },
            ml: '0 !important'
          }}
        >
          {t('huy_bo')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default UserForm
