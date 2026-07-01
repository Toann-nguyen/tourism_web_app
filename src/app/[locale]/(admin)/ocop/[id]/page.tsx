/* eslint-disable newline-before-return */
'use client'

import { useEffect, useMemo } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import Editor from '@/components/share/TextEditor/RichTextEditor'
import ImageUploadField from '@/components/share/ImageUploadField'

import { useDisplayApiError } from '@/hooks/common/error'
import { useCreateOcop, useOcop, useUpdateOcop } from '@/hooks/ocop/ocop'
import { Link as NextLink } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'
import { ROUTES } from '@/constants/routes'

const createFormSchema = (t: any) =>
  z.object({
    name: z.string().min(1, { message: t('vui_long_nhap_ten_san_pham') }),
    email: z.string().optional(),
    phoneNumber: z.string().optional(),
    address: z.string().optional(),
    coverImage: z.union([z.instanceof(File), z.string()]).optional(),
    description: z.string().optional(),
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('ocop')
  const tCommon = useTranslations('common')
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const isCreate = id === 'create'
  const { showNotification } = useAppActions()

  const { data: ocopRes, isFetching, isError, error } = useOcop(id)
  const { mutateAsync: createOcop, isPending: creating } = useCreateOcop()
  const { mutateAsync: updateOcop, isPending: updating } = useUpdateOcop()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    formState: { errors },
    setError,
    clearErrors,
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phoneNumber: '',
      address: '',
      description: '',
    },
    mode: 'onBlur',
  })

  const { displayError } = useDisplayApiError(setError)

  useEffect(() => {
    if (!isCreate && ocopRes?.data) {
      const detail = ocopRes.data

      reset({
        name: detail.name ?? '',
        email: detail.email ?? '',
        phoneNumber: detail.phoneNumber ?? '',
        address: detail.address ?? '',
        description: detail.description ?? '',
        coverImage: detail.images?.[0] ?? '',
      })
    }
  }, [ocopRes, reset, isCreate])

  useEffect(() => {
    if (isError && !isCreate) {
      displayError(error)
    }
  }, [isError, error, displayError, isCreate])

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
        images,

        // Remove coverImage from payload as we mapped it to images
      }

      // @ts-ignore
      delete payload.coverImage

      if (isCreate) {
        await createOcop(payload as any)
        showNotification({ message: t('tao_moi_thanh_cong') })
      } else {
        await updateOcop({ id, data: payload as any })
        showNotification({ message: t('cap_nhat_thanh_cong') })
      }

      router.push(ROUTES.CATEGORY.OCOP.LIST)
    } catch (error: any) {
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
          {t('san_pham_ocop')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" fontWeight={700} color="text.primary">
          {isCreate ? t('them_moi_san_pham') : t('chi_tiet_san_pham')}
        </Typography>
      </Box>

      <Typography variant="h5" fontWeight={700}>
        {isCreate ? t('them_moi_san_pham') : t('chi_tiet_san_pham')}
      </Typography>

      <Paper className="p-6 common-paper" elevation={0}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ten_san_pham')}
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    required
                  />
                )}
              />
            </Grid>



            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label="Email"
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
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
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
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
                    placeholder={t('dia_chi')}
                    disabled={isFetching}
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
                            message: tCommon('dinh_dang_jpg_png_svg'),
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
                    id="ocop-cover-image-upload"
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Editor
                    value={field.value || ''}
                    onChange={field.onChange}
                    label={t('mo_ta')}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    placeholder={t('mo_ta')}
                    minHeight={200}
                    variant="outlined"
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2} justifyContent="flex-start">
                <Button
                  variant="contained"
                  type="submit"
                  disabled={creating || updating}
                >
                  {t('luu')}
                </Button>
                <Button component={NextLink} href={ROUTES.CATEGORY.OCOP.LIST} variant="tonal">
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
