'use client'

import { useMemo } from 'react'

import { Box, Button, Grid, MenuItem, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import ImageUploadField from '@/components/share/ImageUploadField'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import { ROUTES } from '@/constants/routes'
import { useCreateSharedPost } from '@/hooks/news/shared-post'
import { useRouter } from '@/i18n/navigation'
import { useUpload } from '@/hooks/upload'
import { useAppActions } from '@/utils/use-app-actions'

const createFormSchema = (t: any) =>
  z.object({
    topic: z.string().min(1, { message: t('vui_long_nhap_chu_de') }),
    title: z.string().min(1, { message: t('vui_long_nhap_tieu_de') }),
    coverImage: z.union([z.instanceof(File), z.string()]).optional(),
    content: z.string().optional(),
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const topicOptions = [
  { value: 'noi-luu-tru', label: 'Nơi lưu trú' },
  { value: 'am-thuc', label: 'Ẩm thực' },
  { value: 'van-hoa', label: 'Văn hóa' },
  { value: 'tham-quan', label: 'Tham quan' },
]

export default function Page() {
  const t = useTranslations('sharedPosts')
  const router = useRouter()
  const { showNotification } = useAppActions()
  const { mutateAsync: createSharedPost } = useCreateSharedPost()
  const { mutateAsync: uploadImage } = useUpload()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      title: '',
      coverImage: '',
      content: '',
    },
    mode: 'onBlur',
  })

  const { displayError } = useDisplayApiError(setError)

  const onSubmit = async (values: FormValues) => {
    try {
      const submitData: any = {
        topic: values.topic,
        title: values.title,
        content: values.content,
      }

      if (values.coverImage instanceof File) {
        submitData.coverImage = await uploadImage(values.coverImage)
      } else if (typeof values.coverImage === 'string' && values.coverImage) {
        submitData.coverImage = values.coverImage
      }

      await createSharedPost(submitData)

      showNotification({
        title: t('thanh_cong'),
        message: t('tao_moi_thanh_cong'),
      })

      router.push(ROUTES.NEWS.SHARED.LIST)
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
          {t('bai_viet_chia_se')}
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
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Controller
                name="topic"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    select
                    label={t('chu_de')}
                    error={!!errors.topic}
                    helperText={errors.topic?.message}
                  >
                    {topicOptions.map(option => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('tieu_de')}
                    required
                    error={!!errors.title}
                    helperText={errors.title?.message}
                    placeholder={t('tieu_de')}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="coverImage"
                control={control}
                render={({ field }) => (
                  <ImageUploadField
                    label={t('anh_bia')}
                    value={field.value}
                    onChange={(file: File | string | null) => {
                      if (file instanceof File) {
                        const validTypes = ['image/jpeg', 'image/png', 'image/webp']

                        if (!validTypes.includes(file.type)) {
                          setError('coverImage', {
                            type: 'validate',
                            message: t('hinh_anh_khong_hop_le'),
                          })

                          return
                        }

                        clearErrors('coverImage')
                      }

                      field.onChange(file ?? '')
                    }}
                    onError={errorMessage => setError('coverImage', { type: 'validate', message: errorMessage })}
                    error={errors.coverImage?.message?.toString()}
                    required={false}
                    imageType="thumbnail"
                    maxSizeMB={5}
                    accept="image/jpeg,image/png,image/webp"
                    id="shared-post-cover-image-upload"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="content"
                control={control}
                render={({ field }) => (
                  <Editor
                    value={field.value || ''}
                    onChange={field.onChange}
                    label={t('noi_dung')}
                    error={!!errors.content}
                    helperText={errors.content?.message}
                    placeholder={t('noi_dung')}
                    minHeight={200}
                    variant="outlined"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2}>
                <Button type="submit" variant="contained" loading={isSubmitting} disabled={isSubmitting}>
                  {t('luu')}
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

