'use client'

import { useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography, Switch, Autocomplete, Chip } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import type { SubmitHandler } from 'react-hook-form'
import { Controller, useForm, useWatch } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import MediaUpload from '@/components/share/MultiMediaUploader'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { useDisplayApiError } from '@/hooks/common/error'
import { useTouristDestination, useUpdateTouristDestination } from '@/hooks/category/tourism/tourist-destination'
import { useRouter, Link as NextLink } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useAppActions } from '@/utils/use-app-actions'
import { type MediaFileItem } from '@/lib/api/services/media-upload.service'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import type {
  TouristDestinationCreateRequestDto,
  TouristDestinationUpdateRequestDto
} from '@/lib/api/services/category/tourism/tourist-destination.service'
import DateTime from '@/lib/api/utils/date-time'
import { Status, UploadStatus } from '@/lib/api/utils/enum'
import { PHONE_REGEX } from '@/lib/api/utils/string'

type TFunction = ReturnType<typeof useTranslations>

const createFormSchema = (t: TFunction) =>
  z
    .object({
      topic: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
      name: z.string().min(1, { message: t('vui_long_nhap_ten_dia_diem') }),
      address: z.string().min(1, { message: t('vui_long_nhap_dia_chi') }),
      googleMapLink: z.string().min(1, { message: t('vui_long_nhap_link_dia_diem') }),
      description: z.string().min(1, { message: t('vui_long_nhap_mo_ta_chi_tiet') }),
      images: z.array(z.any()).min(1, { message: t('vui_long_tai_len_phuong_tien') }),

      // Các trường mới với Switch
      operatingTimeEnabled: z.boolean(),
      operatingTimeStart: z.date().optional(),
      operatingTimeEnd: z.date().optional(),
      priceEnabled: z.boolean(),
      price: z.coerce.number({ invalid_type_error: t('vui_long_nhap_day_du_thong_tin') }).optional(),
      amenitiesEnabled: z.boolean(),
      amenities: z.array(z.string()).optional(),
      contactPhoneEnabled: z.boolean(),
      managementPhone: z.string().optional(),
      securityPhone: z.string().optional(),
      medicalPhone: z.string().optional(),
      tour360Link: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
      tour360Description: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
      tour360GuideLink: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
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
        .max(180, t('kinh_do_lon_hon_180'))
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
      if (data.priceEnabled && (!data.price || data.price === 0)) {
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

      // Validation for Contact Phone
      if (data.contactPhoneEnabled) {
        let hasPhone = false

        if (data.managementPhone && data.managementPhone.trim()) {
          hasPhone = true

          if (!PHONE_REGEX.test(data.managementPhone.trim())) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('sdt_khong_hop_le'),
              path: ['managementPhone']
            })
          }
        }

        if (data.securityPhone && data.securityPhone.trim()) {
          hasPhone = true

          if (!PHONE_REGEX.test(data.securityPhone.trim())) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('sdt_khong_hop_le'),
              path: ['securityPhone']
            })
          }
        }

        if (data.medicalPhone && data.medicalPhone.trim()) {
          hasPhone = true

          if (!PHONE_REGEX.test(data.medicalPhone.trim())) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('sdt_khong_hop_le'),
              path: ['medicalPhone']
            })
          }
        }

        if (!hasPhone) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('vui_long_nhap_sdt'),
            path: ['managementPhone']
          })
        }
      }
    })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const getDefaultStartTime = () => new Date(new Date().setHours(8, 0, 0, 0))
const getDefaultEndTime = () => new Date(new Date().setHours(17, 0, 0, 0))

const topicOptions = [
  { value: 'nghi-duong', label: 'Nghỉ dưỡng' },
  { value: 'tham-quan', label: 'Tham quan' },
  { value: 'van-hoa', label: 'Văn hóa' },
  { value: 'tam-linh', label: 'Tâm linh' }
]

const amenityOptions = ['Wifi miễn phí', 'Bãi đậu xe', 'Nhà hàng', 'Hồ bơi', 'Phòng tập gym', 'Dịch vụ phòng']

export default function Page() {
  const t = useTranslations('touristDestinations')
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const { showNotification } = useAppActions()
  const { data: destinationRes, isFetching } = useTouristDestination(id)
  const { mutateAsync: updateDestination, isPending: isUpdating } = useUpdateTouristDestination()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
    setError,
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: '',
      name: '',
      address: '',
      googleMapLink: '',
      description: '',
      images: [],
      operatingTimeEnabled: true,
      operatingTimeStart: getDefaultStartTime(),
      operatingTimeEnd: getDefaultEndTime(),
      priceEnabled: true,
      price: 0,
      amenitiesEnabled: true,
      amenities: [],
      contactPhoneEnabled: true,
      managementPhone: '',
      securityPhone: '',
      medicalPhone: '',
      tour360Link: '',
      tour360Description: '',
      tour360GuideLink: '',
      latitude: 0,
      longitude: 0
    },
    mode: 'onBlur'
  })

  const { displayError } = useDisplayApiError(setError)

  // Hydrate data from API
  useEffect(() => {
    const detail = destinationRes?.data

    if (detail) {
      // Parse operating time string back to Dates via DateTime
      let startTime = getDefaultStartTime()
      let endTime = getDefaultEndTime()

      if (detail.operatingTime) {
        const [startStr, endStr] = detail.operatingTime.split(' - ')

        startTime = DateTime.parseTime(startStr) || getDefaultStartTime()
        endTime = DateTime.parseTime(endStr) || getDefaultEndTime()
      }

      // Convert existing URLs to MediaFileItem
      const existingImages: MediaFileItem[] = (detail.images || []).map((url: string, index: number) => ({
        id: `existing_${index}_${url}`,
        file: undefined,
        raw: undefined,
        preview: url,
        status: UploadStatus.DONE,
        error: null,
        progress: 100,
        starred: index === 0
      }))

      const resetData: FormValues = {
        topic: detail.topic || '',
        name: detail.name || '',
        address: detail.address || '',
        googleMapLink: detail.googleMapLink || '',
        description: detail.description || '',
        images: existingImages,

        operatingTimeEnabled: !!detail.operatingTime,
        operatingTimeStart: startTime,
        operatingTimeEnd: endTime,

        priceEnabled: !!detail.price,
        price: detail.price ? Number(detail.price) : 0,

        amenitiesEnabled: !!(detail.amenities && detail.amenities.length > 0),
        amenities: detail.amenities || [],

        contactPhoneEnabled: !!(detail.managementPhone || detail.securityPhone || detail.medicalPhone),
        managementPhone: detail.managementPhone || '',
        securityPhone: detail.securityPhone || '',
        medicalPhone: detail.medicalPhone || '',
        tour360Link: detail.tour360Link || '',
        tour360Description: detail.tour360Description || '',
        tour360GuideLink: detail.tour360GuideLink || '',
        latitude: detail.latitude ? Number(detail.latitude) : 0,
        longitude: detail.longitude ? Number(detail.longitude) : 0
      }

      reset(resetData)
    }
  }, [destinationRes, reset])

  // useWatch switches
  const operatingTimeEnabled = useWatch({ name: 'operatingTimeEnabled', control, defaultValue: true })
  const priceEnabled = useWatch({ name: 'priceEnabled', control, defaultValue: true })
  const amenitiesEnabled = useWatch({ name: 'amenitiesEnabled', control, defaultValue: true })
  const contactPhoneEnabled = useWatch({ name: 'contactPhoneEnabled', control, defaultValue: true })

  const prepareSubmitData = (values: FormValues): TouristDestinationUpdateRequestDto => {
    const {
      images: rawImages,
      operatingTimeEnabled,
      operatingTimeStart,
      operatingTimeEnd,
      priceEnabled,
      price,
      amenitiesEnabled,
      amenities,
      contactPhoneEnabled,
      managementPhone,
      securityPhone,
      medicalPhone,
      tour360Link,
      tour360Description,
      tour360GuideLink,
      latitude,
      longitude,
      ...rest
    } = values

    // Sắp xếp mảng để ảnh được gắn sao (starred: true) luôn nằm ở vị trí đầu tiên (index 0)
    const sortedMediaItems = [...(rawImages || [])].sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0))

    // Logic split: new files (chưa upload) và existing URLs (ảnh cũ từ server)
    // Type predicate giúp TypeScript narrow File | undefined → File sau filter
    const rawFiles = sortedMediaItems
      .filter(
        (item: MediaFileItem): item is MediaFileItem & { file: File } =>
          item.status === UploadStatus.DONE && !!item.file && !item.id.startsWith('existing_')
      )
      .map(item => item.file)

    const existingImages = sortedMediaItems
      .filter(
        (item: MediaFileItem): item is MediaFileItem & { preview: string } =>
          item.id.startsWith('existing_') && !!item.preview
      )
      .map(item => item.preview)

    const isNewThumbnail =
      sortedMediaItems.length > 0 && sortedMediaItems[0].starred && !sortedMediaItems[0].id.startsWith('existing_')

    // Format operating time if enabled
    let formattedOperatingTime = undefined

    if (operatingTimeEnabled && operatingTimeStart && operatingTimeEnd) {
      formattedOperatingTime = `${DateTime.format(
        operatingTimeStart,
        'hh:mm A'
      )} - ${DateTime.format(operatingTimeEnd, 'hh:mm A')}`
    }

    return {
      ...rest,
      rawFiles: rawFiles,
      images: existingImages,
      isNewThumbnail,
      operatingTime: formattedOperatingTime,
      price: priceEnabled ? price : undefined,
      amenities: amenitiesEnabled ? (amenities ?? []) : [],
      managementPhone: contactPhoneEnabled ? managementPhone : undefined,
      securityPhone: contactPhoneEnabled ? securityPhone : undefined,
      medicalPhone: contactPhoneEnabled ? medicalPhone : undefined,
      contactPhone: contactPhoneEnabled
        ? [managementPhone, securityPhone, medicalPhone].filter(Boolean).join(', ')
        : undefined,
      tour360Link,
      tour360Description,
      tour360GuideLink,
      latitude,
      longitude,
      status: Status.ACTIVE
    } as any
  }

  const submitWithStatus = async (values: FormValues, status: Status) => {
    try {
      const submitData = prepareSubmitData(values)

      await updateDestination({
        id,
        data: { ...submitData, status } as TouristDestinationCreateRequestDto
      })

      showNotification({
        title: t('thanh_cong'),
        message: status === Status.DRAFT ? t('da_luu_nhap_thong_tin' as any) : t('cap_nhat_thanh_cong')
      })

      router.push(ROUTES.CATEGORY.TOURISM.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  const onSaveDraft = async () => {
    await submitWithStatus(getValues(), Status.DRAFT)
  }

  const onSubmit: SubmitHandler<FormValues> = async data => {
    await submitWithStatus(data, Status.ACTIVE)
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
          href={ROUTES.CATEGORY.TOURISM.LIST}
          variant='body1'
          sx={{ color: 'primary.main', textDecoration: 'none' }}
        >
          {t('dia_diem_du_lich')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('sua')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('chinh_sua_dia_diem')}
      </Typography>

      <Paper className='p-6 common-paper' elevation={0} sx={{ borderRadius: '8px' }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={5}>
            {/* Tên lưu trú & Chủ đề */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ten_dia_diem')}
                    required
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    placeholder={t('nhap_ten_dia_diem')}
                    disabled={isFetching}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Controller
                name='topic'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    options={topicOptions}
                    value={topicOptions.find(option => option.value === field.value) || null}
                    onChange={(_, newValue) => field.onChange(newValue?.value || '')}
                    getOptionLabel={option => option.label || ''}
                    disabled={isFetching}
                    renderInput={params => (
                      <CustomTextField
                        {...params}
                        fullWidth
                        label={t('chu_de')}
                        error={!!errors.topic}
                        helperText={errors.topic?.message}
                        placeholder={t('chon_chu_de')}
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
                        {t('vi_do')} <span style={{ color: '#EA5455' }}>*</span>
                      </Typography>
                    }
                    type='number'
                    placeholder={t('nhap_vi_do')}
                    error={!!errors.latitude}
                    helperText={errors.latitude?.message}
                    disabled={isFetching}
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
                        {t('kinh_do')} <span style={{ color: '#EA5455' }}>*</span>
                      </Typography>
                    }
                    type='number'
                    placeholder={t('nhap_kinh_do')}
                    error={!!errors.longitude}
                    helperText={errors.longitude?.message}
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
                      label={`${t('mo_ta_chi_tiet')} *`}
                      minHeight={150}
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

            {/* Tour360 */}
            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' sx={{ mb: 1 }}>
                {t('tour360')} <span style={{ color: '#EA5455' }}>*</span>
              </Typography>
              <Paper variant='outlined' sx={{ p: 4, borderRadius: '8px', border: '1px solid #DBDADE' }}>
                <Grid container spacing={4}>
                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name='tour360Link'
                      control={control}
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          fullWidth
                          label={t('link_tour360')}
                          required
                          placeholder={t('nhap_link_tour360')}
                          error={!!errors.tour360Link}
                          helperText={errors.tour360Link?.message}
                          disabled={isFetching}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name='tour360Description'
                      control={control}
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          fullWidth
                          multiline
                          rows={4}
                          label={t('mo_ta_tour360')}
                          required
                          placeholder={t('nhap_mo_ta_tour360')}
                          error={!!errors.tour360Description}
                          helperText={errors.tour360Description?.message}
                          disabled={isFetching}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Controller
                      name='tour360GuideLink'
                      control={control}
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          fullWidth
                          label={t('link_huong_dan_tour360')}
                          required
                          placeholder={t('nhap_link_huong_dan_tour360')}
                          error={!!errors.tour360GuideLink}
                          helperText={errors.tour360GuideLink?.message}
                          disabled={isFetching}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            {/* Thời gian hoạt động */}
            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' sx={{ mb: 1 }}>
                {t('thoi_gian_hoat_dong')} {operatingTimeEnabled && <span style={{ color: '#EA5455' }}>*</span>}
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
                        disabled={!operatingTimeEnabled || isFetching}
                        placeholderText='Ví dụ: 08:00 AM'
                        customInput={
                          <CustomTextField
                            {...field}
                            fullWidth
                            required={operatingTimeEnabled}
                            error={!!errors.operatingTimeStart}
                            helperText={errors.operatingTimeStart?.message}
                          />
                        }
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
                        disabled={!operatingTimeEnabled || isFetching}
                        placeholderText='Ví dụ: 05:00 PM'
                        customInput={
                          <CustomTextField
                            {...field}
                            fullWidth
                            required={operatingTimeEnabled}
                            error={!!errors.operatingTimeEnd}
                            helperText={errors.operatingTimeEnd?.message}
                          />
                        }
                      />
                    )}
                  />
                </Box>
                <Controller
                  name='operatingTimeEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} disabled={isFetching} />
                  )}
                />
              </Box>
            </Grid>

            {/* Giá vé/ bảng giá */}
            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Controller
                  name='price'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('gia_ve_bang_gia')}
                      required={priceEnabled}
                      disabled={!priceEnabled || isFetching}
                      placeholder={t('nhap_gia_ve_bang_gia')}
                      type='number'
                      error={!!errors.price}
                      helperText={errors.price?.message}
                    />
                  )}
                />
                <Controller
                  name='priceEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch
                      checked={value}
                      onChange={e => onChange(e.target.checked)}
                      sx={{ mt: 5 }}
                      disabled={isFetching}
                    />
                  )}
                />
              </Box>
            </Grid>

            {/* Tiện ích */}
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
                          label={t('tien_ich')}
                          required={amenitiesEnabled}
                          placeholder={t('chon_tien_ich')}
                          error={!!errors.amenities}
                          helperText={errors.amenities?.message}
                        />
                      )}
                      renderTags={(tagValue, getTagProps) =>
                        tagValue.map((option, index) => (
                          <Chip label={option} {...getTagProps({ index })} key={index} size='small' />
                        ))
                      }
                    />
                  )}
                />
                <Controller
                  name='amenitiesEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch
                      checked={value}
                      onChange={e => onChange(e.target.checked)}
                      sx={{ mt: 5 }}
                      disabled={isFetching}
                    />
                  )}
                />
              </Box>
            </Grid>

            {/* SĐT liên hệ */}
            <Grid size={{ xs: 12 }}>
              <Box display='flex' alignItems='center' gap={2}>
                <Grid container spacing={5} sx={{ flex: 1 }}>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Controller
                      name='managementPhone'
                      control={control}
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          fullWidth
                          label={t('sdt_quan_ly')}
                          required={contactPhoneEnabled}
                          disabled={!contactPhoneEnabled || isFetching}
                          placeholder='1234-567-890'
                          error={!!errors.managementPhone}
                          helperText={errors.managementPhone?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Controller
                      name='securityPhone'
                      control={control}
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          fullWidth
                          label={t('sdt_an_ninh')}
                          disabled={!contactPhoneEnabled || isFetching}
                          placeholder='1234-567-890'
                          error={!!errors.securityPhone}
                          helperText={errors.securityPhone?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Controller
                      name='medicalPhone'
                      control={control}
                      render={({ field }) => (
                        <CustomTextField
                          {...field}
                          fullWidth
                          label={t('sdt_y_te')}
                          disabled={!contactPhoneEnabled || isFetching}
                          placeholder='1234-567-890'
                          error={!!errors.medicalPhone}
                          helperText={errors.medicalPhone?.message}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
                <Controller
                  name='contactPhoneEnabled'
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Switch
                      checked={value}
                      onChange={e => onChange(e.target.checked)}
                      sx={{ mt: 5 }}
                      disabled={isFetching}
                    />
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
                    loading={isUpdating}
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
                  loading={isUpdating}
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
