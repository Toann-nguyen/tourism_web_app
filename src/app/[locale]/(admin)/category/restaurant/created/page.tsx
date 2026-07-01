/* eslint-disable newline-before-return */
'use client'

import { useMemo } from 'react'

import { useRouter } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography, MenuItem } from '@mui/material'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'
import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import Editor from '@/components/share/TextEditor/RichTextEditor'
import ImageUploadField from '@/components/share/ImageUploadField'
import { useDisplayApiError } from '@/hooks/common/error'
import { useCreateRestaurant } from '@/hooks/category/restaurant/restaurant'
import { Link as NextLink } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'
import { ROUTES } from '@/constants/routes'

const createFormSchema = (t: any) =>
  z.object({
    name: z.string().min(1, { message: t('vui_long_nhap_ten_nha_hang') }),
    type: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
    email: z.string().optional(),
    phoneNumber: z.string().optional(),
    address: z.string().optional(),
    coverImage: z.union([z.instanceof(File), z.string()]).optional(),
    description: z.string().optional()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('restaurants')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const { showNotification } = useAppActions()

  const { mutateAsync: createRestaurant, isPending: creating } = useCreateRestaurant()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      type: 'nha_hang',
      email: '',
      phoneNumber: '',
      address: '',
      description: ''
    },
    mode: 'onBlur'
  })

  const { displayError } = useDisplayApiError(setError)

  const onSubmit = async (data: FormValues) => {
    try {
      const images = []

      if (data.coverImage) {
        if (data.coverImage instanceof File) {
          images.push(URL.createObjectURL(data.coverImage))
        } else {
          images.push(data.coverImage)
        }
      }

      const payload = {
        ...data,
        images
      }

      // @ts-ignore
      delete payload.coverImage

      await createRestaurant(payload as any)
      showNotification({ message: t('tao_moi_thanh_cong') })
      router.push(ROUTES.CATEGORY.RESTAURANT.LIST)
    } catch (error: any) {
      displayError(error)
    }
  }

  return (
    <Box display='flex' flexDirection='column' gap={4} flex={1}>
      <Box display='flex' alignItems='center' gap={1}>
        <Typography variant='body2' color='text.secondary'>
          {t('quan_ly_danh_muc')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography
          component={NextLink}
          href={ROUTES.CATEGORY.RESTAURANT.LIST}
          variant='body2'
          color='primary'
          sx={{ textDecoration: 'none' }}
        >
          {t('nha_hang_quan_an')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('them_moi_nha_hang')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('them_moi_nha_hang')}
      </Typography>

      <Paper className='p-6 common-paper' elevation={0}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='type'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    select
                    fullWidth
                    label={t('chu_de')}
                    error={!!errors.type}
                    helperText={errors.type?.message}
                    required
                  >
                    <MenuItem value='nha_hang'>{t('nha_hang')}</MenuItem>
                    <MenuItem value='quan_an'>{t('quan_an')}</MenuItem>
                  </CustomTextField>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ten_nha_hang')}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    required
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
                    label='Email'
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='phoneNumber'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('so_dien_thoai')}
                    error={!!errors.phoneNumber}
                    helperText={errors.phoneNumber?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='address'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('dia_chi')}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                    placeholder={t('dia_chi')}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name='coverImage'
                control={control}
                render={({ field }) => (
                  <ImageUploadField
                    label={t('anh')}
                    value={field.value}
                    onChange={(file: File | string | null) => {
                      if (file instanceof File) {
                        const validTypes = ['image/jpeg', 'image/png', 'image/webp']

                        if (!validTypes.includes(file.type)) {
                          setError('coverImage', {
                            type: 'validate',
                            message: tCommon('dinh_dang_jpg_png_svg')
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
                    imageType='thumbnail'
                    maxSizeMB={5}
                    accept='image/jpeg,image/png,image/webp'
                    id='restaurant-cover-image-upload'
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <Editor
                    value={field.value || ''}
                    onChange={field.onChange}
                    label={t('noi_dung')}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    placeholder={t('noi_dung')}
                    minHeight={200}
                    variant='outlined'
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display='flex' gap={2} justifyContent='flex-start'>
                <Button variant='contained' type='submit' disabled={creating}>
                  {t('luu')}
                </Button>
                <Button component={NextLink} href={ROUTES.CATEGORY.RESTAURANT.LIST} variant='tonal'>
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
