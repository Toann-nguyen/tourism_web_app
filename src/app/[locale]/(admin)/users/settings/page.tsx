'use client'

import React, { useState, useEffect, useRef } from 'react'

import { useSession } from 'next-auth/react'
import { Box, Card, Tab, Typography, Grid, Button, MenuItem, InputAdornment, IconButton } from '@mui/material'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useTranslations } from 'next-intl'

import CustomAvatar from '@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import ImageUploadField from '@/components/share/ImageUploadField'
import { useUser, useUpdateUser, useChangePassword } from '@/hooks/user/user'
import type { UserUpdateRequestDto } from '@/lib/api/services/user/user.service'
import { useAppActions } from '@/utils/use-app-actions'
import { uploadService, StandardApiError } from '@/lib/api'

// TODO: Replace with actual location data/service
const PROVINCES = [
  { id: 'hn', name: 'Thành phố Hà Nội' },
  { id: 'hcm', name: 'Thành phố Hồ Chí Minh' },
  { id: 'dn', name: 'Thành phố Đà Nẵng' }
]

const WARDS = [
  { id: 'ss', name: 'Xã Sóc Sơn' },
  { id: 'tm', name: 'Phường Tây Mỗ' },
  { id: 'mk', name: 'Phường Mỹ Khê' }
]

const profileSchema = (t: any) =>
  z.object({
    fullName: z.string().min(1, t('vui_long_nhap_ho_ten')),
    birthday: z.string().optional(),
    role: z.string().optional(), // Display only
    phoneNumber: z.string().min(1, t('vui_long_nhap_sdt')),
    email: z.string().email(t('email_khong_hop_le')).min(1, t('vui_long_nhap_email')),
    address: z.string().optional(),
    provinceId: z.string().optional(),
    wardId: z.string().optional(),
    avatar: z.string().optional()
  })

const passwordSchema = (t: any) =>
  z
    .object({
      currentPassword: z.string().min(1, t('vui_long_nhap_mat_khau_hien_tai')),
      newPassword: z
        .string()
        .min(8, t('yeu_cau_mat_khau_1'))
        .regex(/[A-Z]/, t('yeu_cau_mat_khau_2'))
        .regex(/[a-z]/, t('yeu_cau_mat_khau_3'))
        .regex(/[0-9]/, t('yeu_cau_mat_khau_4'))
        .regex(/[^A-Za-z0-9]/, t('yeu_cau_mat_khau_5')),
      confirmPassword: z.string().min(1, t('vui_long_nhap_lai_mat_khau_moi'))
    })
    .refine(data => data.newPassword === data.confirmPassword, {
      message: t('mat_khau_khong_khop'),
      path: ['confirmPassword']
    })

type ProfileFormValues = z.infer<ReturnType<typeof profileSchema>>
type PasswordFormValues = z.infer<ReturnType<typeof passwordSchema>>

export default function SettingsPage() {
  const t = useTranslations('users')
  const { data: session } = useSession()
  const { showNotification } = useAppActions()
  const [activeTab, setActiveTab] = useState('1')

  // Use session ID if available, otherwise fallback (e.g., '1' for mock)
  const id = (session?.user as any)?.id || '1'

  const { data: userRes, isFetching } = useUser(id)
  const user = userRes?.data

  const { mutateAsync: updateUser, isPending: isUpdating } = useUpdateUser()
  const { mutateAsync: changePassword, isPending: isChangingPassword } = useChangePassword()

  const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue)
  }

  // Profile Form setup
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema(t)),
    defaultValues: {
      fullName: '',
      birthday: '',
      role: '',
      phoneNumber: '',
      email: '',
      address: '',
      provinceId: '',
      wardId: '',
      avatar: ''
    },
    mode: 'onBlur'
  })

  // Password Form setup
  const {
    control: passwordControl,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors }
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema(t)),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    },
    mode: 'onBlur'
  })

  // Password visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [localPreview, setLocalPreview] = useState<string | null>(null)

  // Set default values when user data is loaded
  useEffect(() => {
    if (user) {
      reset({
        fullName: user.fullName,
        birthday: user.birthday || '',
        role: user.role?.name || user.roleId || '',
        phoneNumber: user.phoneNumber,
        email: user.email,
        address: user.address || '',
        provinceId: (user as any).provinceId || '',
        wardId: (user as any).wardId || '',
        avatar: user.avatar || ''
      })
    }
  }, [user, reset])

  // Avatar upload logic
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAvatarChange = async (file: File | string) => {
    if (file instanceof File) {
      // BƯỚC 1: Tạo preview nội bộ ngay lập tức (không đợi API)
      const blobUrl = URL.createObjectURL(file)

      setLocalPreview(blobUrl) // Ảnh sẽ hiện lên ngay ở bước này

      try {
        setUploading(true)
        setUploadError('')

        // BƯỚC 2: Gọi API upload
        const response = await uploadService.upload(file)

        if (response.data) {
          // BƯỚC 3: Upload xong thì cập nhật URL thật từ server vào form
          setValue('avatar', response.data.completedUrl, { shouldDirty: true })

          // Xoá preview tạm vì đã có URL thật
          setLocalPreview(null)
        }
      } catch (error) {
        // Nếu lỗi, bạn có thể xoá preview tạm hoặc giữ lại tuỳ ý
        setUploadError(t('loi_thuc_hien'))
        showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
      } finally {
        setUploading(false)
      }
    } else {
      // Handle khi nhấn Xoá ảnh
      setValue('avatar', '', { shouldDirty: true })
      setLocalPreview(null)
    }
  }

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      const { role, ...updateData } = data

      await updateUser({
        id,
        data: updateData as UserUpdateRequestDto
      })
      showNotification({ message: t('thanh_cong'), severity: 'success' })
    } catch (error) {
      showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
    }
  }

  const onPasswordSubmit = async (data: PasswordFormValues) => {
    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      })
      showNotification({ message: t('thanh_cong'), severity: 'success' })
      resetPasswordForm()
    } catch (error) {
      showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
    }
  }

  if (isFetching || !user) {
    return <Typography>{t('dang_tai')}</Typography>
  }

  return (
    <Card>
      <TabContext value={activeTab}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <TabList onChange={handleTabChange} aria-label='settings tabs'>
            <Tab
              label={t('my_profile')}
              value='1'
              icon={<i className='tabler-user' />}
              iconPosition='start'
              sx={{ textTransform: 'none', minHeight: 48 }}
            />
            <Tab
              label={t('doi_mat_khau')}
              value='2'
              icon={<i className='tabler-lock' />}
              iconPosition='start'
              sx={{ textTransform: 'none', minHeight: 48 }}
            />
          </TabList>
        </Box>
        <TabPanel value='1' sx={{ p: 6 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={6}>
              {/* Avatar Section */}
              <Grid size={{ xs: 12 }}>
                <Box display='flex' alignItems='center' gap={4}>
                  {/* Phần hiển thị Preview - Bạn giữ nguyên UI này */}
                  <Box
                    sx={{
                      width: 100,
                      height: 100,
                      borderRadius: 1,
                      bgcolor: 'action.selected',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    {/* Ưu tiên localPreview (ảnh vừa chọn), rồi đến watch('avatar') (ảnh từ server) */}
                    {localPreview || watch('avatar') ? (
                      <img
                        src={localPreview || watch('avatar')}
                        alt='Avatar'
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <CustomAvatar
                        src={user.avatar}
                        alt={user.fullName}
                        variant='rounded'
                        sx={{ width: 100, height: 100 }}
                      />
                    )}
                  </Box>

                  {/* Phần điều khiển - Tận dụng Input của ImageUploadField */}
                  <Box display='flex' flexDirection='column' gap={2}>
                    <Box display='flex' gap={2}>
                      <Button
                        variant='contained'
                        component='label'
                        htmlFor='avatar-upload' // Kết nối với ID của ImageUploadField
                        size='small'
                        disabled={uploading}
                      >
                        {uploading ? t('dang_tai') : t('tai_len_anh_moi')}
                      </Button>
                    </Box>

                    <Typography variant='caption' color='text.secondary'>
                      {t('kich_thuoc_toi_da_mb', { mb: 5 })}
                    </Typography>
                  </Box>
                </Box>

                {/* Component ẩn nhưng vẫn làm nhiệm vụ Validate và giữ Input */}
                <Box sx={{ display: 'none' }}>
                  <ImageUploadField
                    id='avatar-upload'
                    value={watch('avatar')}
                    onChange={handleAvatarChange}
                    onError={msg => showNotification({ message: msg, severity: 'error' })}
                    maxSizeMB={5}
                    accept='image/png,image/jpeg'
                    label={undefined}
                  />
                </Box>
              </Grid>
              {/* Form Fields: Full Name */}
              <Grid size={{ xs: 12 }}>
                <Controller
                  name='fullName'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('ho_ten')}
                      placeholder={t('ho_ten')}
                      error={!!errors.fullName}
                      helperText={errors.fullName?.message}
                    />
                  )}
                />
              </Grid>

              {/* Form Fields: Birthday & Role */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='birthday'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <AppReactDatepicker
                      selected={value ? new Date(value) : null}
                      onChange={(date: Date | null) => {
                        onChange(date ? date.toISOString().split('T')[0] : '')
                      }}
                      placeholderText={t('ngay_sinh')}
                      dateFormat='dd/MM/yyyy'
                      customInput={
                        <CustomTextField
                          fullWidth
                          label={t('ngay_sinh')}
                          error={!!errors.birthday}
                          helperText={errors.birthday?.message}
                        />
                      }
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='role'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('phan_quyen')}
                      placeholder={t('phan_quyen')}
                      disabled
                      InputProps={{ readOnly: true }}
                    />
                  )}
                />
              </Grid>

              {/* Form Fields: Phone & Email */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='phoneNumber'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('so_dien_thoai')}
                      placeholder={t('so_dien_thoai')}
                      error={!!errors.phoneNumber}
                      helperText={errors.phoneNumber?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='email'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('email')}
                      placeholder={t('email')}
                      error={!!errors.email}
                      helperText={errors.email?.message}
                    />
                  )}
                />
              </Grid>

              {/* Form Fields: Address */}
              <Grid size={{ xs: 12 }}>
                <Controller
                  name='address'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('dia_chi')}
                      placeholder={t('dia_chi')}
                      error={!!errors.address}
                      helperText={errors.address?.message}
                    />
                  )}
                />
              </Grid>

              {/* Form Fields: Province & Ward */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='provinceId'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      select
                      label={t('tinh_thanh_pho')}
                      placeholder={t('tinh_thanh_pho')}
                      error={!!errors.provinceId}
                      helperText={errors.provinceId?.message}
                    >
                      {PROVINCES.map(option => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.name}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='wardId'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      select
                      label={t('xa_phuong')}
                      placeholder={t('xa_phuong')}
                      error={!!errors.wardId}
                      helperText={errors.wardId?.message}
                    >
                      {WARDS.map(option => (
                        <MenuItem key={option.id} value={option.id}>
                          {option.name}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
                <Box display='flex' gap={4}>
                  <Button variant='contained' type='submit' disabled={isUpdating} sx={{ minWidth: 100 }}>
                    {t('luu_lai')}
                  </Button>
                  <Button
                    variant='tonal'
                    color='secondary'
                    onClick={() => reset()}
                    disabled={isUpdating}
                    sx={{ minWidth: 100, bgcolor: '#F1F1F2' }}
                  >
                    {t('dat_lai')}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </TabPanel>
        <TabPanel value='2' sx={{ p: 6 }}>
          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
            <Grid container spacing={6}>
              <Grid size={{ xs: 12 }}>
                <Typography variant='h5' fontWeight={600} sx={{ mb: 1 }}>
                  {t('doi_mat_khau')}
                </Typography>
              </Grid>

              {/* Current Password */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='currentPassword'
                  control={passwordControl}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      type={showCurrentPassword ? 'text' : 'password'}
                      label={t('mat_khau_hien_tai')}
                      placeholder=''
                      error={!!passwordErrors.currentPassword}
                      helperText={passwordErrors.currentPassword?.message}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton onClick={() => setShowCurrentPassword(!showCurrentPassword)} edge='end'>
                              <i className={showCurrentPassword ? 'tabler-eye-off' : 'tabler-eye'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ md: 6 }} sx={{ display: { xs: 'none', md: 'block' } }} />

              {/* New Password */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='newPassword'
                  control={passwordControl}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      type={showNewPassword ? 'text' : 'password'}
                      label={t('mat_khau_moi')}
                      placeholder=''
                      error={!!passwordErrors.newPassword}
                      helperText={passwordErrors.newPassword?.message}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge='end'>
                              <i className={showNewPassword ? 'tabler-eye-off' : 'tabler-eye'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </Grid>

              {/* Confirm New Password */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='confirmPassword'
                  control={passwordControl}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      type={showConfirmPassword ? 'text' : 'password'}
                      label={t('xac_nhan_mat_khau_moi')}
                      placeholder=''
                      error={!!passwordErrors.confirmPassword}
                      helperText={passwordErrors.confirmPassword?.message}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge='end'>
                              <i className={showConfirmPassword ? 'tabler-eye-off' : 'tabler-eye'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }}
                    />
                  )}
                />
              </Grid>

              {/* Password Requirements */}
              <Grid size={{ xs: 12 }}>
                <Typography variant='body2' fontWeight={600} sx={{ mb: 2 }}>
                  {t('yeu_cau_mat_khau')}
                </Typography>
                <Box component='ul' sx={{ pl: 4, color: 'text.secondary', fontSize: '0.875rem', m: 0 }}>
                  <li>{t('yeu_cau_mat_khau_1')}</li>
                  <li>{t('yeu_cau_mat_khau_2')}</li>
                  <li>{t('yeu_cau_mat_khau_3')}</li>
                  <li>{t('yeu_cau_mat_khau_4')}</li>
                  <li>{t('yeu_cau_mat_khau_5')}</li>
                </Box>
              </Grid>

              <Grid size={{ xs: 12 }} sx={{ mt: 2 }}>
                <Box display='flex' gap={4}>
                  <Button variant='contained' type='submit' disabled={isChangingPassword} sx={{ minWidth: 100 }}>
                    {t('luu_lai')}
                  </Button>
                  <Button
                    variant='tonal'
                    color='secondary'
                    onClick={() => resetPasswordForm()}
                    disabled={isChangingPassword}
                    sx={{ minWidth: 100, bgcolor: '#F1F1F2' }}
                  >
                    {t('dat_lai')}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </TabPanel>
      </TabContext>
    </Card>
  )
}
