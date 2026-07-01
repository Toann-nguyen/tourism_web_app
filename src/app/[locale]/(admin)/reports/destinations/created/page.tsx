'use client'

import { useMemo } from 'react'

import { Box, Button, Grid, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import type { SubmitHandler } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'

import { useDisplayApiError } from '@/hooks/common/error'
import { useCreateDestinationReport } from '@/hooks/reports/useDestinationReport'
import { useRouter } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'

import { ROUTES } from '@/constants/routes'

const createFormSchema = (t: any) =>
  z.object({
    name: z.string().min(1, { message: t('vui_long_nhap_ten_dia_diem') }),
    address: z.string().min(1, { message: t('vui_long_nhap_dia_chi') }),
    propagandaPosts: z.number().min(0, { message: t('vui_long_nhap_bai_tuyen_truyen') }),
    interests: z.number().min(0, { message: t('vui_long_nhap_luot_quan_tam') }),
    feedbacks: z.number().min(0, { message: t('vui_long_nhap_phan_anh') }),
  })


type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('reports')
  const { showNotification } = useAppActions()
  const { mutateAsync: create, isPending } = useCreateDestinationReport()
  const router = useRouter()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      address: '',
      propagandaPosts: 0,
      interests: 0,
      feedbacks: 0,
    },
    mode: 'onBlur',
  })

  const { displayError } = useDisplayApiError(setError)

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      await create(data)
      showNotification({
        title: t('thanh_cong'),
        message: t('tao_moi_thanh_cong'),
      })
      router.push(ROUTES.REPORTS.DESTINATION.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  return (
    <Box display="flex" flexDirection="column" gap={4} flex={1}>

      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2" color="text.secondary">
          {t('bao_cao')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('bao_cao_theo_dia_diem')}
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
                name="name"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ten_dia_diem')}
                    required
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    disabled={isPending}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('dia_chi')}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                    disabled={isPending}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="propagandaPosts"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    type="number"
                    label={t('bai_tuyen_truyen')}
                    error={!!errors.propagandaPosts}
                    helperText={errors.propagandaPosts?.message}
                    disabled={isPending}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="interests"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    type="number"
                    label={t('luot_quan_tam')}
                    error={!!errors.interests}
                    helperText={errors.interests?.message}
                    disabled={isPending}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="feedbacks"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    type="number"
                    label={t('phan_anh')}
                    error={!!errors.feedbacks}
                    helperText={errors.feedbacks?.message}
                    disabled={isPending}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2} justifyContent="flex-start">
                <Button variant="contained" type="submit" loading={isPending} disabled={isPending}>
                  {t('luu')}
                </Button>
                <Button variant="tonal" color="secondary" onClick={() => router.back()} disabled={isPending}>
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
