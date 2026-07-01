/* eslint-disable newline-before-return */
'use client'

import { useEffect, useMemo } from 'react'

import { useRouter, useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography, Switch, Autocomplete, Chip } from '@mui/material'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, type SubmitHandler } from 'react-hook-form'
import * as z from 'zod'
import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import Editor from '@/components/share/TextEditor/RichTextEditor'
import MediaUpload from '@/components/share/MultiMediaUploader'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import { useDisplayApiError } from '@/hooks/common/error'
import { useRestaurant, useUpdateRestaurant } from '@/hooks/category/restaurant/restaurant'
import { Link as NextLink } from '@/i18n/navigation'
import { useAppActions } from '@/utils/use-app-actions'
import { ROUTES } from '@/constants/routes'
import { type MediaFileItem } from '@/lib/api/services/media-upload.service'
import { UploadStatus } from '@/lib/api/utils/enum'

const editFormSchema = (t: any) =>
  z
    .object({
      type: z.enum(['nha_hang', 'quan_an'], {
        errorMap: () => ({ message: t('vui_long_nhap_chu_de') })
      }),
      name: z.string().min(1, { message: t('vui_long_nhap_ten_nha_hang') }),
      address: z.string().min(1, { message: t('vui_long_nhap_dia_chi') }),
      googleMapLink: z.string().min(1, { message: t('vui_long_nhap_link_dia_diem') }),
      latitude: z.coerce
        .number({ invalid_type_error: t('vui_long_nhap_vi_do') })
        .min(-90, t('vi_do_nho_hon_90'))
        .max(90, t('vi_do_lon_hon_90'))
        .refine(
          val => {
            const parts = val.toString().split('.')

            return !parts[1] || parts[1].length <= 8
          },
          { message: t('do_chinh_xac_qua_cao') }
        ),
      longitude: z.coerce
        .number({ invalid_type_error: t('vui_long_nhap_kinh_do') })
        .min(-180, t('kinh_do_nho_hon_180'))
        .max(180, t('kinh_do_lon_hon_180')),
      images: z.array(z.any()).min(1, { message: t('vui_long_tai_len_phuong_tien') }),
      description: z.string().min(1, { message: t('vui_long_nhap_mo_ta_chi_tiet') }),

      operatingTimeEnabled: z.boolean(),
      operatingTimeStart: z.date().optional(),
      operatingTimeEnd: z.date().optional(),

      priceEnabled: z.boolean(),
      price: z.string().optional(),

      amenitiesEnabled: z.boolean(),
      amenities: z.array(z.string()).optional(),

      phoneEnabled: z.boolean(),
      phoneNumber: z.string().optional()
    })
    .superRefine((data, ctx) => {
      // Validation for Operating Time
      if (data.operatingTimeEnabled) {
        if (!data.operatingTimeStart) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('vui_long_nhap_day_du_thong_tin'),
            path: ['operatingTimeStart']
          })
        }

        if (!data.operatingTimeEnd) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('vui_long_nhap_day_du_thong_tin'),
            path: ['operatingTimeEnd']
          })
        }
      }

      // Validation for Price
      if (data.priceEnabled && (!data.price || data.price.trim() === '')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('vui_long_nhap_day_du_thong_tin'),
          path: ['price']
        })
      }

      // Validation for Amenities
      if (data.amenitiesEnabled && (!data.amenities || data.amenities.length === 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('vui_long_nhap_day_du_thong_tin'),
          path: ['amenities']
        })
      }

      // Validation for Phone
      if (data.phoneEnabled && (!data.phoneNumber || !data.phoneNumber.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t('vui_long_nhap_sdt'),
          path: ['phoneNumber']
        })
      }
    })

type FormValues = z.infer<ReturnType<typeof editFormSchema>>

const amenityOptions = [
  'Wifi miễn phí',
  'Bãi đậu xe',
  'Nhà hàng',
  'Hồ bơi',
  'Phòng tập gym',
  'Dịch vụ phòng',
  'Điều hòa',
  'Giặt ủi'
]

export default function Page() {
  const t = useTranslations('restaurants')
  const tCommon = useTranslations('touristDestinations')
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const { showNotification } = useAppActions()

  const { data: restaurant, isLoading } = useRestaurant(id)
  const { mutateAsync: updateRestaurant, isPending: updating } = useUpdateRestaurant()

  const formSchema = useMemo(() => editFormSchema(t), [t])

  const typeOptions = useMemo(
    () => [
      { value: 'nha_hang', label: t('nha_hang') },
      { value: 'quan_an', label: t('quan_an') }
    ],
    [t]
  )

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    setError,
    reset,
    getValues
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onBlur',
    defaultValues: {
      type: 'nha_hang',
      name: '',
      address: '',
      googleMapLink: '',
      latitude: 0,
      longitude: 0,
      images: [],
      description: '',
      operatingTimeEnabled: true,
      operatingTimeStart: undefined,
      operatingTimeEnd: undefined,
      priceEnabled: true,
      price: '',
      amenitiesEnabled: true,
      amenities: [],
      phoneEnabled: true,
      phoneNumber: ''
    }
  })

  const operatingTimeEnabled = watch('operatingTimeEnabled')
  const priceEnabled = watch('priceEnabled')
  const amenitiesEnabled = watch('amenitiesEnabled')
  const phoneEnabled = watch('phoneEnabled')

  const { displayError } = useDisplayApiError(setError)

  useEffect(() => {
    const defaultStart = new Date()

    defaultStart.setHours(8, 0, 0, 0)
    const defaultEnd = new Date()

    defaultEnd.setHours(17, 0, 0, 0)

    const currentValues = getValues()

    reset({
      ...currentValues,
      operatingTimeStart: currentValues.operatingTimeStart || defaultStart,
      operatingTimeEnd: currentValues.operatingTimeEnd || defaultEnd
    })
  }, [reset, getValues])

  useEffect(() => {
    if (restaurant?.data) {
      const data = restaurant.data

      let startTime: Date | undefined = undefined
      let endTime: Date | undefined = undefined

      if (data.operatingTime) {
        const [startStr, endStr] = data.operatingTime.split(' - ')

        const parseTime = (timeStr: string) => {
          if (!timeStr) return undefined
          const [time, ampm] = timeStr.split(' ')
          const timeParts = time.split(':').map(Number)

          let hours = timeParts[0]
          const minutes = timeParts[1]

          const date = new Date()

          if (ampm === 'PM' && hours < 12) hours += 12
          if (ampm === 'AM' && hours === 12) hours = 0
          date.setHours(hours, minutes, 0, 0)

          return date
        }

        startTime = parseTime(startStr)
        endTime = parseTime(endStr)
      }

      const defaultStart = new Date()

      defaultStart.setHours(8, 0, 0, 0)
      const defaultEnd = new Date()

      defaultEnd.setHours(17, 0, 0, 0)

      const existingImages: MediaFileItem[] = (data.images || []).map((img: any, index: number) => {
        if (typeof img === 'object' && img !== null && 'id' in img) {
          return img as MediaFileItem
        }

        const url = typeof img === 'string' ? img : ''

        return {
          id: `existing_${index}_${url}`,
          file: undefined,
          raw: undefined,
          preview: url,
          status: UploadStatus.DONE,
          error: null,
          progress: 100,
          starred: index === 0
        }
      })

      reset({
        type: data.type as FormValues['type'],
        name: data.name || '',
        address: data.address || '',
        googleMapLink: data.googleMapLink || '',
        latitude: data.latitude ? Number(data.latitude) : 0,
        longitude: data.longitude ? Number(data.longitude) : 0,
        images: existingImages,
        description: data.description || '',
        operatingTimeEnabled: true,
        operatingTimeStart: startTime || defaultStart,
        operatingTimeEnd: endTime || defaultEnd,
        priceEnabled: true,
        price: data.price || '',
        amenitiesEnabled: true,
        amenities: data.amenities || [],
        phoneEnabled: true,
        phoneNumber: data.phoneNumber || ''
      })
    }
  }, [restaurant, reset])

  const onSubmit: SubmitHandler<FormValues> = async values => {
    try {
      const rawFiles = (values.images || [])
        .filter(
          (item: MediaFileItem) => item.status === UploadStatus.DONE && item.file && !item.id.startsWith('existing_')
        )
        .map((item: MediaFileItem) => item.file)

      const existingImages = (values.images || [])
        .filter((item: MediaFileItem) => item.id.startsWith('existing_'))
        .map((item: MediaFileItem) => item.preview) as string[]

      let formattedOperatingTime = undefined

      if (values.operatingTimeEnabled && values.operatingTimeStart && values.operatingTimeEnd) {
        const formatTime = (d: Date) => {
          const h = d.getHours()
          const m = d.getMinutes()
          const ampm = h >= 12 ? 'PM' : 'AM'
          const h12 = h % 12 || 12
          const hStr = h12 < 10 ? `0${h12}` : `${h12}`
          const mStr = m < 10 ? `0${m}` : `${m}`

          return `${hStr}:${mStr} ${ampm}`
        }

        formattedOperatingTime = `${formatTime(values.operatingTimeStart)} - ${formatTime(values.operatingTimeEnd)}`
      }

      const payload = {
        name: values.name,
        type: values.type,
        address: values.address,
        description: values.description,
        phoneNumber: values.phoneEnabled ? values.phoneNumber : undefined,
        googleMapLink: values.googleMapLink,
        latitude: values.latitude,
        longitude: values.longitude,
        rawFiles: rawFiles,
        images: existingImages,
        operatingTime: formattedOperatingTime,
        price: values.priceEnabled ? values.price : undefined,
        amenities: values.amenitiesEnabled ? values.amenities : [],
        status: 'active'
      }

      await updateRestaurant({ id, data: payload as any })
      showNotification({
        title: t('thanh_cong'),
        message: t('cap_nhat_thanh_cong')
      })
      router.push(ROUTES.CATEGORY.RESTAURANT.LIST)
    } catch (error: any) {
      displayError(error)
    }
  }

  const onSaveDraft = async () => {
    const values = watch()

    try {
      const rawFiles = (values.images || [])
        .filter(
          (item: MediaFileItem) => item.status === UploadStatus.DONE && item.file && !item.id.startsWith('existing_')
        )
        .map((item: MediaFileItem) => item.file)

      const existingImages = (values.images || [])
        .filter((item: MediaFileItem) => item.id.startsWith('existing_'))
        .map((item: MediaFileItem) => item.preview) as string[]

      let formattedOperatingTime = undefined

      if (values.operatingTimeEnabled && values.operatingTimeStart && values.operatingTimeEnd) {
        const formatTime = (d: Date) => {
          const h = d.getHours()
          const m = d.getMinutes()
          const ampm = h >= 12 ? 'PM' : 'AM'
          const h12 = h % 12 || 12
          const hStr = h12 < 10 ? `0${h12}` : `${h12}`
          const mStr = m < 10 ? `0${m}` : `${m}`

          return `${hStr}:${mStr} ${ampm}`
        }

        formattedOperatingTime = `${formatTime(values.operatingTimeStart)} - ${formatTime(values.operatingTimeEnd)}`
      }

      const payload = {
        name: values.name,
        type: values.type,
        address: values.address,
        description: values.description,
        phoneNumber: values.phoneEnabled ? values.phoneNumber : undefined,
        googleMapLink: values.googleMapLink,
        latitude: values.latitude,
        longitude: values.longitude,
        rawFiles: rawFiles,
        images: existingImages,
        operatingTime: formattedOperatingTime,
        price: values.priceEnabled ? values.price : undefined,
        amenities: values.amenitiesEnabled ? values.amenities : [],
        status: 'draft'
      }

      await updateRestaurant({ id, data: payload as any })
      showNotification({
        title: t('thanh_cong'),
        message: tCommon('da_luu_nháp_thong_tin')
      })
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
          color='text.secondary'
          sx={{ textDecoration: 'none' }}
        >
          {t('nha_hang_quan_an')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {t('chinh_sua_nha_hang')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('chinh_sua_nha_hang')}
      </Typography>

      <Paper className='p-6 common-paper' elevation={0} sx={{ borderRadius: '8px' }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={5}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ten_nha_hang')}
                    required
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    placeholder={t('ten_nha_hang')}
                    disabled={isLoading}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Controller
                name='type'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    options={typeOptions}
                    value={typeOptions.find(option => option.value === field.value) || null}
                    onChange={(_, newValue) => field.onChange(newValue?.value as FormValues['type'])}
                    getOptionLabel={option => option.label || ''}
                    renderInput={params => (
                      <CustomTextField
                        {...params}
                        fullWidth
                        label={tCommon('chu_de')}
                        error={!!errors.type}
                        helperText={errors.type?.message}
                        placeholder={tCommon('chon_chu_de')}
                      />
                    )}
                    disabled={isLoading}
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
                    label={t('dia_chi')}
                    placeholder={t('dia_chi')}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                    disabled={isLoading}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name='googleMapLink'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={tCommon('link_dia_diem')}
                    placeholder={tCommon('nhap_link_dia_diem')}
                    error={!!errors.googleMapLink}
                    helperText={errors.googleMapLink?.message}
                    disabled={isLoading}
                  />
                )}
              />
            </Grid>

            {/* Latitude & Longitude */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='latitude'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={
                      <Typography component='span' sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {tCommon('vi_do')} <span style={{ color: '#EA5455' }}>*</span>
                      </Typography>
                    }
                    type='number'
                    placeholder={tCommon('nhap_vi_do')}
                    error={!!errors.latitude}
                    helperText={errors.latitude?.message}
                    disabled={isLoading}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='longitude'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={
                      <Typography component='span' sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {tCommon('kinh_do')} <span style={{ color: '#EA5455' }}>*</span>
                      </Typography>
                    }
                    type='number'
                    placeholder={tCommon('nhap_kinh_do')}
                    error={!!errors.longitude}
                    helperText={errors.longitude?.message}
                    disabled={isLoading}
                  />
                )}
              />
            </Grid>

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
                          {tCommon('tai_len_phuong_tien')}
                        </Typography>
                      }
                      value={field.value || []}
                      onChange={items => field.onChange(items)}
                    />
                  </Box>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <Box>
                    <Editor
                      value={field.value || ''}
                      onChange={field.onChange}
                      label={`${tCommon('mo_ta_chi_tiet')}`}
                      minHeight={150}
                      disabled={isLoading}
                    />
                  </Box>
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' sx={{ mb: 1 }}>
                {tCommon('thoi_gian_hoat_dong')}
              </Typography>
              <Box display='flex' alignItems='flex-start' gap={2}>
                <Box sx={{ flex: 1 }}>
                  <Controller
                    name='operatingTimeStart'
                    control={control}
                    render={({ field }) => (
                      <AppReactDatepicker
                        selected={field.value}
                        onChange={date => field.onChange(date)}
                        showTimeSelect
                        showTimeSelectOnly
                        timeIntervals={15}
                        timeCaption='Thời gian'
                        dateFormat='h:mm aa'
                        disabled={!operatingTimeEnabled || isLoading}
                        placeholderText='Ví dụ: 08:00 AM'
                        customInput={<CustomTextField {...field} fullWidth />}
                      />
                    )}
                  />
                </Box>
                <Typography sx={{ mt: 2 }}>-</Typography>
                <Box sx={{ flex: 1 }}>
                  <Controller
                    name='operatingTimeEnd'
                    control={control}
                    render={({ field }) => (
                      <AppReactDatepicker
                        selected={field.value}
                        onChange={date => field.onChange(date)}
                        showTimeSelect
                        showTimeSelectOnly
                        timeIntervals={15}
                        timeCaption='Thời gian'
                        dateFormat='h:mm aa'
                        disabled={!operatingTimeEnabled || isLoading}
                        placeholderText='Ví dụ: 05:00 PM'
                        customInput={<CustomTextField {...field} fullWidth />}
                      />
                    )}
                  />
                </Box>
                <Controller
                  name='operatingTimeEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} />
                  )}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='price'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={tCommon('gia_ve_bang_gia')}
                      disabled={!priceEnabled || isLoading}
                      placeholder={tCommon('nhap_gia_ve_bang_gia')}
                      error={!!errors.price}
                      helperText={errors.price?.message}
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
                      disabled={!amenitiesEnabled || isLoading}
                      onChange={(_, newValue) => onChange(newValue)}
                      fullWidth
                      renderInput={params => (
                        <CustomTextField
                          {...params}
                          label={tCommon('tien_ich')}
                          placeholder={tCommon('chon_tien_ich')}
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
                      disabled={!phoneEnabled || isLoading}
                      placeholder={tCommon('nhap_so_dien_thoai')}
                    />
                  )}
                />
                <Controller
                  name='phoneEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} sx={{ mt: 5 }} />
                  )}
                />
              </Box>
            </Grid>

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
                    {tCommon('xem_truoc')}
                  </Button>
                  <Button
                    variant='outlined'
                    color='secondary'
                    sx={{ bgcolor: '#F1F1F2', color: '#808390', borderColor: 'transparent' }}
                    component={NextLink}
                    href={ROUTES.CATEGORY.RESTAURANT.LIST}
                    disabled={isSubmitting}
                  >
                    {tCommon('huy')}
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
                  {tCommon('luu_nhap')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  )
}
