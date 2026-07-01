'use client'

import { useMemo } from 'react'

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
import {
  useCreateFestivalActivity,
  useCreateDraftFestivalActivity
} from '@/hooks/news/festival-activities/festivals-activities'
import { useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useAppActions } from '@/utils/use-app-actions'
import { type MediaFileItem } from '@/lib/api/services/media-upload.service'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import { Status, UploadStatus } from '@/lib/api/utils/enum'
import DateTime from '@/lib/api/utils/date-time'

const createFormSchema = (t: any) =>
  z
    .object({
      topic: z.string().min(1, { message: t('vui_long_nhap_day_du_thong_tin') }),
      name: z.string().min(1, { message: t('vui_long_nhap_ten_le_hoi') }),
      address: z.string().min(1, { message: t('vui_long_nhap_dia_chi') }),
      googleMapLink: z.string().min(1, { message: t('vui_long_nhap_link_dia_diem') }),
      description: z.string().min(1, { message: t('vui_long_nhap_mo_ta_chi_tiet') }),
      images: z.array(z.any()).min(1, { message: t('vui_long_tai_len_phuong_tien') }),

      // Các trường mới với Switch
      operatingTimeEnabled: z.boolean(),
      operatingTimeStart: z.date().optional(),
      operatingTimeEnd: z.date().optional(),
      amenitiesEnabled: z.boolean(),
      amenities: z.array(z.string()).optional(),
      contactPhoneEnabled: z.boolean(),
      managementPhone: z.string().optional(),
      securityPhone: z.string().optional(),
      medicalPhone: z.string().optional()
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
        if (!data.managementPhone?.trim() && !data.securityPhone?.trim() && !data.medicalPhone?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('vui_long_nhap_sdt'),
            path: ['managementPhone']
          })
        }
      }
    })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const amenityOptions = ['Wifi miễn phí', 'Bãi đậu xe', 'Nhà hàng', 'Hồ bơi', 'Phòng tập gym', 'Dịch vụ phòng']

export default function Page() {
  const t = useTranslations('festivalsEvents')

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

  const router = useRouter()
  const { showNotification } = useAppActions()
  const { mutateAsync: createFestivalActivity, isPending: isCreating } = useCreateFestivalActivity()
  const { mutateAsync: createDraft, isPending: isSavingDraft } = useCreateDraftFestivalActivity()

  const formSchema = useMemo(() => createFormSchema(t), [t])

  const getDefaultStartTime = () => new Date(new Date().setHours(8, 0, 0, 0))
  const getDefaultEndTime = () => new Date(new Date().setHours(17, 0, 0, 0))

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    getValues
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
      amenitiesEnabled: true,
      amenities: [],
      contactPhoneEnabled: true,
      managementPhone: '',
      securityPhone: '',
      medicalPhone: ''
    },
    mode: 'onBlur'
  })

  // Watch switches
  const operatingTimeEnabled = useWatch({ name: 'operatingTimeEnabled', control, defaultValue: true })
  const amenitiesEnabled = useWatch({ name: 'amenitiesEnabled', control, defaultValue: true })
  const contactPhoneEnabled = useWatch({ name: 'contactPhoneEnabled', control, defaultValue: true })

  const preparePayload = (values: FormValues, status: Status) => {
    const {
      operatingTimeEnabled,
      operatingTimeStart,
      operatingTimeEnd,
      amenitiesEnabled,
      amenities,
      contactPhoneEnabled,
      managementPhone,
      securityPhone,
      medicalPhone,
      images,
      ...otherValues
    } = values

    const rawFiles = (images || [])
      .filter((item: MediaFileItem) => item.status === UploadStatus.DONE && item.file)
      .map((item: MediaFileItem) => item.file)

    let formattedOperatingTime = undefined

    if (operatingTimeEnabled && operatingTimeStart && operatingTimeEnd) {
      formattedOperatingTime = `${DateTime.format(operatingTimeStart, 'hh:mm A')} - ${DateTime.format(
        operatingTimeEnd,
        'hh:mm A'
      )}`
    }

    return {
      ...otherValues,
      status,
      rawFiles,
      images: [],
      operatingTime: formattedOperatingTime,
      amenities: amenitiesEnabled ? amenities : [],
      contactPhone: contactPhoneEnabled
        ? [managementPhone, securityPhone, medicalPhone].filter(Boolean).join(', ')
        : undefined
    }
  }

  const { displayError } = useDisplayApiError(setError)

  const onSaveDraft = async () => {
    const values = getValues()

    try {
      const submitData = preparePayload(values, Status.DRAFT)

      await createDraft(submitData as any)

      showNotification({
        title: t('thanh_cong'),
        message: t('da_luu_nhap_thong_tin')
      })

      router.push(ROUTES.NEWS.FESTIVALS_ACTIVITIES.LIST)
    } catch (error) {
      displayError(error)
    }
  }

  const onSubmit: SubmitHandler<FormValues> = async data => {
    try {
      const submitData = preparePayload(data, Status.ACTIVE)

      await createFestivalActivity(submitData as any)

      showNotification({
        title: t('thanh_cong'),
        message: t('tao_moi_thanh_cong')
      })
      router.push(ROUTES.NEWS.FESTIVALS_ACTIVITIES.LIST)
    } catch (error) {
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
        <Typography variant='body2' color='text.secondary'>
          {t('le_hoi_va_hoat_dong')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('them_moi')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('them_moi')}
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
                        disabled={!operatingTimeEnabled}
                        placeholderText={t('vi_du_08_00_am')}
                        customInput={
                          <CustomTextField
                            {...field}
                            fullWidth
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
                        timeCaption={t('thoi_gian')}
                        dateFormat='h:mm aa'
                        disabled={!operatingTimeEnabled}
                        placeholderText={t('vi_du_05_00_pm')}
                        customInput={
                          <CustomTextField
                            {...field}
                            fullWidth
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
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} />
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
                      disabled={!amenitiesEnabled}
                      onChange={(_, newValue) => onChange(newValue)}
                      fullWidth
                      renderInput={params => (
                        <CustomTextField
                          {...params}
                          label={t('tien_ich')}
                          placeholder={t('chon_tien_ich')}
                          error={!!errors.amenities}
                          helperText={errors.amenities?.message}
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
                          disabled={!contactPhoneEnabled}
                          placeholder={t('vi_du_1234_567_890')}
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
                          disabled={!contactPhoneEnabled}
                          placeholder={t('vi_du_1234_567_890')}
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
                          disabled={!contactPhoneEnabled}
                          placeholder={t('vi_du_1234_567_890')}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
                <Controller
                  name='contactPhoneEnabled'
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
                    loading={isCreating}
                    disabled={isSubmitting || isSavingDraft}
                  >
                    {t('them_moi')}
                  </Button>
                  <Button
                    variant='outlined'
                    color='primary'
                    sx={{ bgcolor: '#E7E6FF', color: '#7367F0', borderColor: 'transparent' }}
                    disabled={isSubmitting || isSavingDraft}
                  >
                    {t('xem_truoc')}
                  </Button>
                  <Button
                    variant='outlined'
                    color='secondary'
                    sx={{ bgcolor: '#F1F1F2', color: '#808390', borderColor: 'transparent' }}
                    onClick={() => router.back()}
                    disabled={isSubmitting || isSavingDraft}
                  >
                    {t('huy')}
                  </Button>
                </Box>
                <Button
                  variant='outlined'
                  color='primary'
                  sx={{ bgcolor: '#E7E6FF', color: '#7367F0', borderColor: 'transparent' }}
                  onClick={onSaveDraft}
                  loading={isSavingDraft}
                  disabled={isSubmitting || isCreating}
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
