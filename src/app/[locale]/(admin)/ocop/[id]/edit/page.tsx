'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography, Switch, Autocomplete, Chip } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import MediaUpload from '@/components/share/MultiMediaUploader'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import { useOcop, useUpdateOcop } from '@/hooks/ocop/ocop'
import { useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useAppActions } from '@/utils/use-app-actions'
import { type MediaFileItem } from '@/lib/api/services/media-upload.service'
import { Status, UploadStatus } from '@/lib/api/utils/enum'

const createFormSchema = (t: any) =>
  z.object({
    name: z.string().min(1, { message: t('vui_long_nhap_ten_san_pham') }),
    topic: z.string().min(1, { message: t('vui_long_nhap_chu_de') }),
    address: z.string().min(1, { message: t('vui_long_nhap_dia_chi') }),
    googleMapLink: z.string().min(1, { message: t('vui_long_nhap_link_dia_diem') }),
    description: z.string().min(1, { message: t('vui_long_nhap_mo_ta_chi_tiet') }),
    images: z.array(z.any()).min(1, { message: t('vui_long_tai_len_phuong_tien') }),

    // Optional fields with Switches
    phoneNumberEnabled: z.boolean(),
    phoneNumber: z.string().optional(),
    priceEnabled: z.boolean(),
    price: z.string().optional(),
    amenitiesEnabled: z.boolean(),
    amenities: z.array(z.string()).optional()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const amenityOptions = ['OCOP 3 sao', 'OCOP 4 sao', 'OCOP 5 sao', 'Sản phẩm hữu cơ', 'VietGAP', 'GlobalGAP']

const topicOptions = [
  'Thực phẩm',
  'Đồ uống',
  'Thảo dược',
  'Hàng thủ công mỹ nghệ',
  'Vải kĩ thuật',
  'Dịch vụ du lịch cộng đồng'
]

export default function Page() {
  const t = useTranslations('ocop')
  const tTourism = useTranslations('touristDestinations')

  const params = useParams()
  const router = useRouter()
  const id = params?.id as string
  const { showNotification } = useAppActions()

  const { data: ocopRes, isFetching } = useOcop(id)
  const { mutateAsync: updateOcop, isPending: updating } = useUpdateOcop()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    setError,
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      topic: '',
      address: '',
      googleMapLink: '',
      description: '',
      images: [],
      phoneNumberEnabled: true,
      phoneNumber: '',
      priceEnabled: true,
      price: '',
      amenitiesEnabled: true,
      amenities: []
    },
    mode: 'onBlur'
  })

  // Watch switches
  const phoneNumberEnabled = watch('phoneNumberEnabled')
  const priceEnabled = watch('priceEnabled')
  const amenitiesEnabled = watch('amenitiesEnabled')

  const { displayError } = useDisplayApiError(setError)

  useEffect(() => {
    if (ocopRes?.data) {
      const detail = ocopRes.data

      // Convert existing URLs to MediaFileItem
      const existingImages: MediaFileItem[] = (detail.images || []).map((url: string, index: number) => ({
        id: `existing_${index}_${url}`,
        file: { name: url.split('/').pop() || 'image.jpg', size: 0, type: 'image/jpeg' } as any,
        raw: {} as any,
        preview: url,
        status: UploadStatus.DONE,
        error: null,
        progress: 100,
        starred: index === 0
      }))

      reset({
        name: detail.name ?? '',
        topic: detail.topic ?? '',
        address: detail.address ?? '',
        googleMapLink: detail.googleMapLink ?? '',
        description: detail.description ?? '',
        images: existingImages,
        phoneNumberEnabled: !!detail.phoneNumber,
        phoneNumber: detail.phoneNumber ?? '',
        priceEnabled: !!detail.price,
        price: detail.price ?? '',
        amenitiesEnabled: !!(detail.amenities && detail.amenities.length > 0),
        amenities: detail.amenities ?? []
      })
    }
  }, [ocopRes, reset])

  const prepareSubmitData = (values: FormValues, status: Status) => {
    const rawFiles = (values.images || [])
      .filter((item: MediaFileItem) => item.status === 'done' && item.file && !item.id.startsWith('existing_'))
      .map((item: MediaFileItem) => item.file)

    const existingImages = (values.images || [])
      .filter((item: MediaFileItem) => item.id.startsWith('existing_'))
      .map((item: MediaFileItem) => item.preview) as string[]

    return {
      name: values.name,
      topic: values.topic,
      address: values.address,
      googleMapLink: values.googleMapLink,
      description: values.description,
      rawFiles: rawFiles,
      images: existingImages,
      phoneNumber: values.phoneNumberEnabled ? values.phoneNumber : undefined,
      price: values.priceEnabled ? values.price : undefined,
      amenities: values.amenitiesEnabled ? values.amenities : [],
      status
    }
  }

  const handleAction = async (values: FormValues, status: Status) => {
    try {
      const submitData = prepareSubmitData(values, status)

      await updateOcop({ id, data: submitData as any })
      showNotification({
        title: t('thanh_cong'),
        message: status === Status.DRAFT ? t('luu_nhap') : t('cap_nhat_thanh_cong')
      })

      router.push(ROUTES.CATEGORY.OCOP.LIST)
    } catch (error: any) {
      displayError(error)
    }
  }

  const onSubmit = (values: FormValues) => handleAction(values, Status.ACTIVE)
  const onSaveDraft = handleSubmit(values => handleAction(values, Status.DRAFT))

  return (
    <Box display='flex' flexDirection='column' gap={4} flex={1}>
      <Box display='flex' alignItems='center' gap={1}>
        <Typography variant='body2' color='text.secondary'>
          {t('quan_ly_danh_muc')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {t('san_pham_ocop')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('chi_tiet_san_pham')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('chi_tiet_san_pham')}
      </Typography>

      <Paper className='p-6 common-paper' elevation={0} sx={{ borderRadius: '8px' }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={5}>
            {/* Tên sản phẩm & Chủ đề */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ten_san_pham_ocop')}
                    required
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    placeholder={t('ten_san_pham')}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Controller
                name='topic'
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    options={topicOptions}
                    value={value || ''}
                    disabled={isFetching}
                    onChange={(_, newValue) => onChange(newValue)}
                    fullWidth
                    renderInput={params => (
                      <CustomTextField
                        {...params}
                        label={t('chu_de')}
                        placeholder={t('chon_chu_de')}
                        error={!!errors.topic}
                        helperText={errors.topic?.message}
                        required
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* Địa chỉ */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name='address'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    required
                    label={t('dia_chi')}
                    placeholder={t('nhap_dia_chi')}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            {/* Link địa điểm */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name='googleMapLink'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    required
                    label={t('link_dia_diem')}
                    placeholder={t('nhap_link_dia_diem')}
                    error={!!errors.googleMapLink}
                    helperText={errors.googleMapLink?.message}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>

            {/* Tải lên phương tiện */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name='images'
                control={control}
                render={({ field }) => (
                  <Box>
                    <MediaUpload
                      label={
                        <Typography
                          component='span'
                          variant='inherit'
                          sx={{
                            fontWeight: 500,
                            color: errors.images ? '#EA5455' : 'text.primary'
                          }}
                        >
                          {`${t('tai_len_phuong_tien')} *`}
                        </Typography>
                      }
                      value={field.value}
                      onChange={items => field.onChange(items)}
                    />
                    {errors.images && (
                      <Typography
                        variant='caption'
                        sx={{
                          ml: 4,
                          mt: 1,
                          display: 'block',
                          color: '#EA5455'
                        }}
                      >
                        {errors.images.message as string}
                      </Typography>
                    )}
                  </Box>
                )}
              />
            </Grid>

            {/* Mô tả chi tiết */}
            <Grid size={{ xs: 12 }}>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <Box>
                    <Editor
                      value={field.value || ''}
                      onChange={field.onChange}
                      label={`${t('mo_ta')} *`}
                      minHeight={150}
                      disabled={isFetching}
                    />
                    {errors.description && (
                      <Typography
                        variant='caption'
                        sx={{
                          mt: 1,
                          display: 'block',
                          color: '#EA5455'
                        }}
                      >
                        {errors.description.message as string}
                      </Typography>
                    )}
                  </Box>
                )}
              />
            </Grid>

            {/* Số điện thoại */}
            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='phoneNumber'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('so_dien_thoai')}
                      disabled={!phoneNumberEnabled || isFetching}
                      placeholder={t('so_dien_thoai')}
                    />
                  )}
                />
                <Controller
                  name='phoneNumberEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} sx={{ mt: 5 }} />
                  )}
                />
              </Box>
            </Grid>

            {/* Giá vé/ bảng giá (Price) */}
            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='price'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={tTourism('gia_ve_bang_gia')}
                      disabled={!priceEnabled || isFetching}
                      placeholder={tTourism('nhap_gia_ve_bang_gia')}
                    />
                  )}
                />
                <Controller
                  name='priceEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} sx={{ mt: 5 }} />
                  )}
                />
              </Box>
            </Grid>

            {/* Tiện ích (Amenities) */}
            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='amenities'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      multiple
                      options={amenityOptions}
                      value={value || []}
                      disabled={!amenitiesEnabled || isFetching}
                      onChange={(_, newValue) => onChange(newValue)}
                      fullWidth
                      renderInput={params => (
                        <CustomTextField
                          {...params}
                          label={tTourism('tien_ich')}
                          placeholder={tTourism('chon_tien_ich')}
                        />
                      )}
                      renderTags={(tagValue, getTagProps) =>
                        tagValue.map((option, index) => (
                          <Chip label={option} {...getTagProps({ index })} key={option} size='small' />
                        ))
                      }
                    />
                  )}
                />
                <Controller
                  name='amenitiesEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} sx={{ mt: 5 }} />
                  )}
                />
              </Box>
            </Grid>

            {/* Footer Buttons */}
            <Grid size={{ xs: 12 }}>
              <Box display='flex' justifyContent='space-between' alignItems='center' mt={4}>
                <Box display='flex' gap={2}>
                  <Button
                    type='submit'
                    variant='contained'
                    sx={{ bgcolor: '#7367F0', '&:hover': { bgcolor: '#665dd8' } }}
                    loading={updating}
                    disabled={isSubmitting}
                  >
                    {t('cap_nhat')}
                  </Button>
                  <Button
                    variant='outlined'
                    color='primary'
                    sx={{ bgcolor: '#E7E6FF', color: '#7367F0', borderColor: 'transparent' }}
                    disabled={isSubmitting}
                  >
                    {t('xem_truoc')}
                  </Button>
                  <Button
                    variant='outlined'
                    color='secondary'
                    sx={{ bgcolor: '#F1F1F2', color: '#808390', borderColor: 'transparent' }}
                    onClick={() => router.back()}
                    disabled={isSubmitting}
                  >
                    {t('huy')}
                  </Button>
                </Box>
                <Button
                  variant='outlined'
                  color='primary'
                  sx={{ bgcolor: '#E7E6FF', color: '#7367F0', borderColor: 'transparent' }}
                  onClick={onSaveDraft}
                  loading={updating}
                  disabled={isSubmitting}
                >
                  {t('luu_nhap')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  )
}
