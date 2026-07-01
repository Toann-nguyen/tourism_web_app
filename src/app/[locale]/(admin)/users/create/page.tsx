'use client'

import { useMemo, useState } from 'react'

import { Box, Button, Grid, Paper, Typography, IconButton, InputAdornment } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'

import { ROUTES } from '@/constants/routes'
import { useDisplayApiError } from '@/hooks/common/error'
import { useCreateUser } from '@/hooks/user/user'
import { Link as NextLink, useRouter } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'

const createFormSchema = (t: any) =>
  z.object({
    fullName: z.string().min(1, { message: t('vui_long_nhap_ho_ten') }),
    email: z.string().email({ message: t('email_khong_hop_le') }).min(1, { message: t('vui_long_nhap_email') }),
    phoneNumber: z.string().min(1, { message: t('vui_long_nhap_sdt') }),
    password: z.string().min(6, { message: t('vui_long_nhap_mat_khau') }),
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('users')
  const router = useRouter()
  const { showNotification } = useAppActions()

  const [showPassword, setShowPassword] = useState(false)

  const { mutateAsync: createUser } = useCreateUser()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      password: ''
    },
    mode: 'onBlur'
  })

  const { displayError } = useDisplayApiError(setError)

  const onSubmit = async (data: FormValues) => {
    try {
      await createUser(data)
      showNotification({ message: t('tao_moi_thanh_cong') })

      router.push(ROUTES.USER_MANAGEMENT.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  return (
    <Box display="flex" flexDirection="column" gap={4} flex={1}>
      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2" color="text.secondary">
          {t('quan_ly_danh_muc')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('danh_sach_nguoi_dung')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" fontWeight={700} color="text.primary">
          {t('them_moi')}
        </Typography>
      </Box>

      <Typography variant="h5" fontWeight={700}>
        {t('them_moi')}
      </Typography>

      <Paper className="p-6 common-paper" elevation={0}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12 }}>
              <Controller
                name="fullName"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ho_ten')}
                    error={!!errors.fullName}
                    helperText={errors.fullName?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('email')}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="phoneNumber"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('so_dien_thoai')}
                    error={!!errors.phoneNumber}
                    helperText={errors.phoneNumber?.message}
                    required
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    type={showPassword ? 'text' : 'password'}
                    label={t('mat_khau')}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    required
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                              <i className={showPassword ? 'tabler-eye' : 'tabler-eye-off'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2} justifyContent="flex-start">
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting}
                >
                  {t('luu')}
                </Button>
                <Button
                  component={NextLink}
                  href={ROUTES.USER_MANAGEMENT.LIST}
                  variant="tonal"
                  color="secondary"
                >
                  {t('tro_lai')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  )
}
