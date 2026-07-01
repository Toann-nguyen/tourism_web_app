'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import type { SubmitHandler } from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'

import { useDisplayApiError } from '@/hooks/common/error'
import { useDestinationReport, useUpdateDestinationReport } from '@/hooks/reports/useDestinationReport'
import { useRouter } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'

import { ROUTES } from '@/constants/routes'

const createFormSchema = (t: any) =>
  z.object({
    name: z.string().min(1, { message: t('vui_long_nhap_ten_dia_diem') }),
    address: z.string().min(1, { message: t('vui_long_nhap_dia_chi') }),
    propagandaPosts: z.coerce.number().min(0, { message: t('vui_long_nhap_bai_tuyen_truyen') }),
    interests: z.coerce.number().min(0, { message: t('vui_long_nhap_luot_quan_tam') }),
    feedbacks: z.coerce.number().min(0, { message: t('vui_long_nhap_phan_anh') }),
  })


type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('reports')
  const params = useParams()
  const id = params?.id as string
  const router = useRouter()
  const { showNotification } = useAppActions()

  const { data: reportRes, isFetching: loadingDetail } = useDestinationReport(id)
  const { mutateAsync: update, isPending: isUpdating } = useUpdateDestinationReport()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    setError,
    reset,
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
    mode: 'onChange'
  })

  useEffect(() => {
    if (reportRes?.data) {
      const detail = reportRes.data

      reset({
        name: detail.name,
        address: detail.address || '',
        propagandaPosts: detail.propagandaPosts,
        interests: detail.interests,
        feedbacks: detail.feedbacks,
      })
    }
  }, [reportRes, reset])

  const { displayError } = useDisplayApiError(setError)

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      await update({ id, data })
      showNotification({
        title: t('thanh_cong'),
        message: t('cap_nhat_thanh_cong'),
      })
      router.push(ROUTES.REPORTS.DESTINATION.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  const isLoading = loadingDetail || isUpdating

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
          {t('chinh_sua')}
        </Typography>
      </Box>

      <Typography variant="h5" fontWeight={700}>
        {t('chinh_sua')}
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
                    disabled={isLoading}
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
                    disabled={isLoading}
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
                    disabled={isLoading}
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
                    disabled={isLoading}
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
                    disabled={isLoading}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2} justifyContent="flex-start">
                <Button variant="contained" type="submit" loading={isUpdating} disabled={isLoading}>
                  {t('luu')}
                </Button>
                <Button variant="tonal" color="secondary" onClick={() => router.back()} disabled={isLoading}>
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
