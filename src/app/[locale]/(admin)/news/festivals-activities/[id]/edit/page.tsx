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
import { useFestivalActivity, useUpdateFestivalActivity } from '@/hooks/news/festival-activities/festivals-activities'
import { useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useAppActions } from '@/utils/use-app-actions'
import { type MediaFileItem } from '@/lib/api/services/media-upload.service'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import type { FestivalActivityCreateRequestDto } from '@/lib/api/services/news/festivals-activities/festivals-activities.service'
import DateTime from '@/lib/api/utils/date-time'
import { UploadStatus, Status } from '@/lib/api/utils/enum'

const createFormSchema = (t: any) =>
  z.object({
    topic: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
    name: z.string().min(1, { message: t('vui_long_nhap_ten_le_hoi') }),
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
    description: z.string().min(1, { message: t('vui_long_nhap_mo_ta_chi_tiet') }),
    images: z.array(z.any()).min(1, { message: t('vui_long_tai_len_phuong_tien') }),

    // Các trường mới với Switch
    operatingTimeEnabled: z.boolean(),
    operatingTimeStart: z.date().optional(),
    operatingTimeEnd: z.date().optional(),
    amenitiesEnabled: z.boolean(),
    amenities: z.array(z.string()).optional(),
    contactPhoneEnabled: z.boolean(),
    contactPhone: z.string().optional()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const getDefaultStartTime = () => {
  const d = new Date()

  d.setHours(8, 0, 0, 0)

  return d
}

const getDefaultEndTime = () => {
  const d = new Date()

  d.setHours(17, 0, 0, 0)

  return d
}

const amenityOptions = ['Wifi miễn phí', 'Bãi đậu xe', 'Nhà hàng', 'Hồ bơi', 'Phòng tập gym', 'Dịch vụ phòng']

export default function Page() {
  const t = useTranslations('festivalsEvents')
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const topicOptions = useMemo(
    () => [
      { value: 'van-hoa', label: t('van_hoa') },
      { value: 'the-thao', label: t('the_thao') },
      { value: 'le-hoi', label: t('le_hoi') },
      { value: 'nghiep-vu', label: t('nghiep_vu') },
      { value: 'khuyen-mai', label: t('khuyen_mai') }
    ],
    [t]
  )

  const { showNotification } = useAppActions()
  const { data: festivalActivityRes, isFetching } = useFestivalActivity(id)
  const { mutateAsync: updateEvent, isPending: isUpdating } = useUpdateFestivalActivity()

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
      latitude: 0,
      longitude: 0,
      description: '',
      images: [],
      operatingTimeEnabled: true,
      operatingTimeStart: getDefaultStartTime(),
      operatingTimeEnd: getDefaultEndTime(),
      amenitiesEnabled: true,
      amenities: [],
      contactPhoneEnabled: true,
      contactPhone: ''
    },
    mode: 'onBlur'
  })

  const { displayError } = useDisplayApiError(setError)

  // Hydrate data from API
  useEffect(() => {
    const detail = festivalActivityRes?.data

    if (detail) {
      let startTime = getDefaultStartTime()
      let endTime = getDefaultEndTime()

      if (detail.operatingTime) {
        const parts = detail.operatingTime.split(' - ')

        if (parts.length === 2) {
          startTime = DateTime.parseTime(parts[0]) || getDefaultStartTime()
          endTime = DateTime.parseTime(parts[1]) || getDefaultEndTime()
        }
      }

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

      const resetData: FormValues = {
        topic: detail.topic || '',
        name: detail.name || '',
        address: detail.address || '',
        googleMapLink: detail.googleMapLink || '',
        latitude: detail.latitude ? Number(detail.latitude) : 0,
        longitude: detail.longitude ? Number(detail.longitude) : 0,
        description: detail.description || '',
        images: existingImages,

        operatingTimeEnabled: !!detail.operatingTime,
        operatingTimeStart: startTime,
        operatingTimeEnd: endTime,

        amenitiesEnabled: !!(detail.amenities && detail.amenities.length > 0),
        amenities: detail.amenities || [],

        contactPhoneEnabled: !!detail.contactPhone,
        contactPhone: detail.contactPhone || ''
      }

      reset(resetData)
    }
  }, [festivalActivityRes, reset])

  // useWatch switches
  const operatingTimeEnabled = useWatch({ name: 'operatingTimeEnabled', control, defaultValue: true })
  const amenitiesEnabled = useWatch({ name: 'amenitiesEnabled', control, defaultValue: true })
  const contactPhoneEnabled = useWatch({ name: 'contactPhoneEnabled', control, defaultValue: true })

  const prepareSubmitData = (values: FormValues) => {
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
      formattedOperatingTime = `${DateTime.format(values.operatingTimeStart, 'hh:mm A')} - ${DateTime.format(values.operatingTimeEnd, 'hh:mm A')}`
    }

    return {
      ...values,
      rawFiles: rawFiles,
      images: existingImages,
      operatingTime: formattedOperatingTime,
      amenities: values.amenitiesEnabled ? values.amenities : [],
      contactPhone: values.contactPhoneEnabled ? values.contactPhone : undefined
    }
  }

  const submitWithStatus = async (values: FormValues, status: Status) => {
    try {
      const submitData = prepareSubmitData(values)

      await updateEvent({
        id,
        data: { ...submitData, status } as FestivalActivityCreateRequestDto
      })

      showNotification({
        title: t('thanh_cong'),
        message: status === Status.DRAFT ? t('da_luu_nhap_thong_tin') : t('cap_nhat_thanh_cong')
      })

      router.push(ROUTES.NEWS.FESTIVALS_ACTIVITIES.LIST)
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
        <Typography variant='body2' color='text.secondary'>
          {t('le_hoi_va_hoat_dong')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('sua')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('sua')}
      </Typography>

      <Paper className='p-6 common-paper' elevation={0} sx={{ borderRadius: '8px' }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={5}>
            {/* Tên lễ hội & Chủ đề */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={t('ten_le_hoi')}
                    required
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    placeholder={t('nhap_ten_le_hoi')}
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

            {/* Thời gian hoạt động */}
            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' sx={{ mb: 1 }}>
                {t('thoi_gian_hoat_dong')}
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
                        timeCaption={t('thoi_gian')}
                        dateFormat='h:mm aa'
                        disabled={!operatingTimeEnabled || isFetching}
                        placeholderText={t('vi_du_08_00_am')}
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
                        timeCaption={t('thoi_gian')}
                        dateFormat='h:mm aa'
                        disabled={!operatingTimeEnabled || isFetching}
                        placeholderText={t('vi_du_05_00_pm')}
                        customInput={<CustomTextField {...field} fullWidth />}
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
                        <CustomTextField {...params} label={t('tien_ich')} placeholder={t('chon_tien_ich')} />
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
                <Controller
                  name='contactPhone'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      label={t('sdt_lien_he')}
                      disabled={!contactPhoneEnabled || isFetching}
                      placeholder={t('nhap_so_dien_thoai')}
                    />
                  )}
                />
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
