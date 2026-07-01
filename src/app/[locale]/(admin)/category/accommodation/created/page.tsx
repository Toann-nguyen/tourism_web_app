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
import { useCreateAccommodation, useCreateDraftAccommodation } from '@/hooks/category/accommodation/accommodation'
import { useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useAppActions } from '@/utils/use-app-actions'
import { type MediaFileItem } from '@/lib/api/services/media-upload.service'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import DateTime from '@/lib/api/utils/date-time'
import { UploadStatus, Status } from '@/lib/api/utils/enum'
import { PHONE_REGEX } from '@/lib/api/utils/string'

const createFormSchema = (t: any, tCommon: any) =>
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
      price: z.string().optional(),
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

      // Validation for Contact Phone
      if (data.contactPhoneEnabled) {
        const { managementPhone, securityPhone, medicalPhone } = data

        const hasAtLeastOne = [managementPhone, securityPhone, medicalPhone].some(
          phone => phone && phone.trim().length > 0
        )

        if (!hasAtLeastOne) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: tCommon('vui_long_nhap_sdt'),
            path: ['managementPhone']
          })
        }

        const validatePhoneFormat = (val: string | undefined, fieldName: string) => {
          const trimmedVal = val?.trim()

          if (trimmedVal && !PHONE_REGEX.test(trimmedVal)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('sdt_khong_hop_le'),
              path: [fieldName]
            })
          }
        }

        validatePhoneFormat(managementPhone, 'managementPhone')
        validatePhoneFormat(securityPhone, 'securityPhone')
        validatePhoneFormat(medicalPhone, 'medicalPhone')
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
  const t = useTranslations('accommodations')
  const tCommon = useTranslations('touristDestinations')
  const router = useRouter()
  const { showNotification } = useAppActions()
  const { mutateAsync: createAccommodation, isPending: isCreating } = useCreateAccommodation()
  const { mutateAsync: createDraftAccommodation } = useCreateDraftAccommodation()

  const formSchema = useMemo(() => createFormSchema(t, tCommon), [t, tCommon])

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
    setError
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
      price: '',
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
  const priceEnabled = useWatch({ name: 'priceEnabled', control, defaultValue: true })
  const amenitiesEnabled = useWatch({ name: 'amenitiesEnabled', control, defaultValue: true })
  const contactPhoneEnabled = useWatch({ name: 'contactPhoneEnabled', control, defaultValue: true })

  const { displayError } = useDisplayApiError(setError)

  const preparePayload = (values: FormValues, status: Status) => {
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
      ...rest
    } = values

    // Sắp xếp mảng để ảnh được gắn sao (starred: true) luôn nằm ở vị trí đầu tiên (index 0)
    const sortedMediaItems = [...(rawImages || [])].sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0))

    const rawFiles = sortedMediaItems
      .filter((item: MediaFileItem) => item.status === UploadStatus.DONE && item.file)
      .map((item: MediaFileItem) => item.file)

    const isNewThumbnail = sortedMediaItems.length > 0 && sortedMediaItems[0].starred

    const formattedOperatingTime =
      operatingTimeEnabled && operatingTimeStart && operatingTimeEnd
        ? `${DateTime.format(operatingTimeStart, 'hh:mm A')} - ${DateTime.format(operatingTimeEnd, 'hh:mm A')}`
        : undefined

    return {
      ...rest,
      managementPhone: contactPhoneEnabled ? managementPhone : undefined,
      securityPhone: contactPhoneEnabled ? securityPhone : undefined,
      medicalPhone: contactPhoneEnabled ? medicalPhone : undefined,
      contactPhone: contactPhoneEnabled
        ? [managementPhone, securityPhone, medicalPhone].filter(Boolean).join(', ')
        : undefined,
      images: [],
      rawFiles,
      isNewThumbnail,
      operatingTime: formattedOperatingTime,
      priceList: priceEnabled ? price : undefined,
      amenities: amenitiesEnabled ? (amenities ?? []) : [],
      status
    } as any
  }

  const submitWithStatus = async (values: FormValues, status: Status) => {
    try {
      if (status === Status.DRAFT) {
        const submitData = preparePayload(values, status)

        await createDraftAccommodation(submitData as any)

        showNotification({
          title: tCommon('thanh_cong'),
          message: tCommon('da_luu_nhap_thong_tin' as any)
        })

        router.push(ROUTES.CATEGORY.ACCOMMODATION.LIST)

        return
      }

      const submitData = preparePayload(values, status)

      await createAccommodation(submitData as any)

      showNotification({
        title: t('thanh_cong'),
        message: t('tao_moi_thanh_cong')
      })

      router.push(ROUTES.CATEGORY.ACCOMMODATION.LIST)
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
          {t('danh_sach_dia_diem_luu_tru')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('them_dia_diem_luu_tru')}
        </Typography>
      </Box>

      <Typography variant='h5' fontWeight={700}>
        {t('them_dia_diem_luu_tru')}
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
                    placeholder={t('ten_dia_diem')}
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
                        label={tCommon('chu_de')}
                        error={!!errors.topic}
                        helperText={errors.topic?.message}
                        placeholder={tCommon('chon_chu_de')}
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
                    placeholder={t('dia_chi')}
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
                    label={tCommon('link_dia_diem')}
                    placeholder={tCommon('nhap_link_dia_diem')}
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
                          {`${tCommon('tai_len_phuong_tien')} *`}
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
                      label={`${tCommon('mo_ta_chi_tiet')} *`}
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
                {tCommon('thoi_gian_hoat_dong')} {operatingTimeEnabled && <span style={{ color: '#EA5455' }}>*</span>}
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
                        disabled={!operatingTimeEnabled}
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
                        disabled={!operatingTimeEnabled}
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
                    <Switch checked={value} onChange={e => onChange(e.target.checked)} />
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
                      label={tCommon('gia_ve_bang_gia')}
                      required={priceEnabled}
                      disabled={!priceEnabled}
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
                          label={tCommon('tien_ich')}
                          required={amenitiesEnabled}
                          placeholder={tCommon('chon_tien_ich')}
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
                          label={tCommon('sdt_quan_ly')}
                          required={contactPhoneEnabled}
                          disabled={!contactPhoneEnabled}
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
                          label={tCommon('sdt_an_ninh')}
                          disabled={!contactPhoneEnabled}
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
                          label={tCommon('sdt_y_te')}
                          disabled={!contactPhoneEnabled}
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
                    disabled={isSubmitting}
                  >
                    {tCommon('them_moi')}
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
                    onClick={() => router.back()}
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
                  disabled={isSubmitting || isCreating}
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
