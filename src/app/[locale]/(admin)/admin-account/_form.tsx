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
import { z } from 'zod'
import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import { useCreateAdminAccount, useUpdateAdminAccount } from '@/hooks/admin-account/admin-account'
import type {
  AdminAccountDto,
  AdminAccountCreateRequestDto
} from '@/lib/api/services/admin-account/admin-account.service'
import { useAppActions } from '@/utils/use-app-actions'
import { uploadService, StandardApiError } from '@/lib/api'
import { Role, Gender } from '@/lib/api/utils/enum'

const createFormSchema = (t: any) =>
  z.object({
    fullName: z.string().min(1, t('vui_long_nhap_ho_ten')),
    email: z.string().email(t('email_khong_hop_le')).or(z.literal('')).optional(),
    phoneNumber: z.string().min(1, t('vui_long_nhap_sdt')),
    gender: z.nativeEnum(Gender).optional(),
    birthday: z.string().optional(),
    address: z.string().optional(),
    role: z.nativeEnum(Role),
    password: z.string().min(6, t('vui_long_nhap_mat_khau')),
    avatar: z.string().optional()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

interface FormProps {
  onSubmit?: (success: boolean) => void
  data?: AdminAccountDto
  isEdit?: boolean
}

const initialData: FormValues = {
  fullName: '',
  email: '',
  phoneNumber: '',
  gender: Gender.MALE,
  birthday: '',
  address: '',
  role: Role.USER,
  password: '',
  avatar: ''
}

const AdminAccountForm = ({ open, onClose, payload }: DialogProps<FormProps>) => {
  const t = useTranslations('admin_account')
  const isEdit = payload?.isEdit ?? false
  const { showNotification } = useAppActions()

  const { mutateAsync: executeCreate } = useCreateAdminAccount()
  const { mutateAsync: executeUpdate } = useUpdateAdminAccount()

  const [showPassword, setShowPassword] = useState(false)
  const [previewSrc, setPreviewSrc] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getDefaultValues = (): FormValues => {
    if (payload?.data) {
      return {
        fullName: payload.data.fullName,
        email: payload.data.email || '',
        phoneNumber: payload.data.phoneNumber,
        gender: payload.data.gender || Gender.MALE,
        birthday: payload.data.birthday || '',
        address: payload.data.address || '',
        role: payload.data.role || Role.USER,
        password: '', // Don't show password on edit
        avatar: payload.data.avatar || ''
      }
    }

    return initialData
  }

  const formSchema = createFormSchema(t)

  const {
    control,
    handleSubmit: hookFormSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
    mode: 'onBlur'
  })

  useEffect(() => {
    if (open) {
      reset(getDefaultValues())
      setPreviewSrc(payload?.data?.avatar || null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, payload?.data])

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (file) {
      if (file.size > 1024 * 1024) {
        showNotification({ message: t('dung_luong_toi_da'), severity: 'error' })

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
      if (isEdit && payload?.data?.id) {
        await executeUpdate({ id: payload.data.id, data: data as AdminAccountCreateRequestDto })
      } else {
        await executeCreate(data as AdminAccountCreateRequestDto)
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
          {isEdit ? t('chinh_sua') : t('tao_ho_so_moi')}
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {t('vui_long_nhap_day_du_thong_tin')}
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
                  borderRadius: 2,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid',
                  borderColor: 'divider',
                  flexShrink: 0
                }}
              >
                {previewSrc ? (
                  <img src={previewSrc} alt='Avatar' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <i className='tabler-user' style={{ fontSize: '3rem', color: '#9CA3AF' }} />
                )}
              </Box>
              <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                <Typography variant='body2' fontWeight={600} sx={{ mb: 2 }}>
                  {t('tai_anh')}{' '}
                  <Typography component='span' variant='caption' color='text.disabled'>
                    ({t('khong_bat_buoc')})
                  </Typography>
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    • {t('ti_le_anh')}
                  </Typography>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    • {t('dinh_dang_anh')}
                  </Typography>
                  <Typography variant='caption' display='block' color='text.secondary'>
                    • {t('dung_luong_toi_da')}
                  </Typography>
                </Box>
                <Box display='flex' gap={2} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
                  <Button
                    variant='contained'
                    size='small'
                    component='label'
                    disabled={uploading}
                    sx={{ backgroundColor: '#7367F0' }}
                  >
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
                    color='error'
                    onClick={handleClearImage}
                    disabled={!previewSrc || uploading}
                    sx={{ backgroundColor: '#FF4C511A', color: '#FF4C51' }}
                  >
                    {t('xoa_anh')}
                  </Button>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Form Fields */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='fullName'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('ten_nguoi_dung')}
                  required
                  error={!!errors.fullName}
                  helperText={errors.fullName?.message}
                  placeholder='Trần Thị Khánh Ngân'
                />
              )}
            />
          </Grid>

          {/* Role selection - as requested by user */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Controller
              name='role'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  select
                  fullWidth
                  label={t('vai_tro')}
                  required
                  error={!!errors.role}
                  helperText={errors.role?.message}
                >
                  <MenuItem value={Role.ADMIN}>{t('admin')}</MenuItem>
                  <MenuItem value={Role.EDITOR}>{t('editor')}</MenuItem>
                  <MenuItem value={Role.USER}>{t('user')}</MenuItem>
                </CustomTextField>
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
                  label={`${t('email')} (${t('khong_bat_buoc')})`}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  placeholder='example@email.com'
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
                  placeholder='0905123456'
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
                  <MenuItem value={Gender.MALE}>{t('nam')}</MenuItem>
                  <MenuItem value={Gender.FEMALE}>{t('nu')}</MenuItem>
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
                          endAdornment: (
                            <InputAdornment position='end'>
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
                  label={`${t('dia_chi')} (${t('khong_bat_buoc')})`}
                  error={!!errors.address}
                  helperText={errors.address?.message}
                  placeholder='KĐT Smart City, S203, Tây Mỗ, Nam Từ Liêm'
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
              name='password'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('mat_khau')}
                  required
                  type={showPassword ? 'text' : 'password'}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  placeholder={t('mat_khau')}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position='start'>
                          <i className='tabler-lock' />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position='end'>
                          <IconButton
                            edge='end'
                            onClick={() => setShowPassword(!showPassword)}
                            onMouseDown={e => e.preventDefault()}
                          >
                            <i className={showPassword ? 'tabler-eye-off' : 'tabler-eye'} />
                          </IconButton>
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
          sx={{ minWidth: 120, borderRadius: 2, backgroundColor: '#7367F0', width: { xs: '100%', sm: 'auto' } }}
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
            bgcolor: '#EEEDF0',
            color: '#4B465C',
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

export default AdminAccountForm
