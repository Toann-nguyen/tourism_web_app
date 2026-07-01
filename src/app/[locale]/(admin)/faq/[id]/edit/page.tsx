'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import { useFaq, useUpdateFaq } from '@/hooks/faq/faq'
import { useRouter } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'

const createFormSchema = (t: any) =>
  z.object({
    question: z.string().min(1, { message: t('vui_long_nhap_cau_hoi') }),
    answer: z.string().min(1, { message: t('vui_long_nhap_giai_dap') }),
    order: z.number().optional(),
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('faq')
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const { showNotification } = useAppActions()
  const { mutateAsync: updateFaq } = useUpdateFaq()
  const { data: faqRes, isFetching } = useFaq(id)

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      question: '',
      answer: '',
      order: undefined,
    },
    mode: 'onChange',
  })

  const { displayError } = useDisplayApiError(setError)

  useEffect(() => {
    const detail = faqRes?.data

    if (detail) {
      reset({
        question: detail.question ?? '',
        answer: detail.answer ?? '',
        order: detail.order ?? undefined,
      })
    }
  }, [faqRes, reset])

  const onSubmit = async (values: FormValues) => {
    try {
      const submitData: any = {
        question: values.question,
        answer: values.answer,
        order: values.order,
      }

      await updateFaq({
        id,
        data: submitData,
      })

      showNotification({
        title: t('thanh_cong'),
        message: t('cap_nhat_thanh_cong'),
      })

      router.push('/faq')
    } catch (error) {
      displayError(error)
    }
  }

  return (
    <Box display="flex" flexDirection="column" gap={4} flex={1}>
      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2" color="text.secondary">
          {t('quan_ly_phan_hoi')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('danh_sach_faq')}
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
                name="question"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('cau_hoi')}
                    required
                    error={!!errors.question}
                    helperText={errors.question?.message}
                    placeholder={t('cau_hoi')}
                    disabled={isFetching}
                    multiline
                    rows={3}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="answer"
                control={control}
                render={({ field }) => (
                  <Editor
                    value={field.value || ''}
                    onChange={field.onChange}
                    label={t('giai_dap')}
                    error={!!errors.answer}
                    helperText={errors.answer?.message}
                    placeholder={t('giai_dap')}
                    disabled={isFetching}
                    minHeight={200}
                    variant="outlined"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="order"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    type="number"
                    label={t('thu_tu')}
                    error={!!errors.order}
                    helperText={errors.order?.message}
                    placeholder={t('thu_tu')}
                    disabled={isFetching}
                    value={field.value || ''}
                    onChange={e => {
                      const value = e.target.value

                      field.onChange(value === '' ? undefined : parseInt(value, 10))
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2}>
                <Button type="submit" variant="contained" loading={isSubmitting} disabled={isSubmitting}>
                  {t('sua')}
                </Button>
                <Button variant="tonal" color="secondary" onClick={() => router.back()} disabled={isSubmitting}>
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

