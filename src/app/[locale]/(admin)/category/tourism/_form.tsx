'use client'

// MUI Imports
import { useCallback, useEffect } from 'react'

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Typography } from '@mui/material'

import type { DialogProps } from '@toolpad/core/useDialogs'

// React

// React Hook Form + Zod
import { zodResolver } from '@hookform/resolvers/zod'
import type { SubmitHandler } from 'react-hook-form'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

// Custom MUI Components
import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'

// API
import { useDisplayApiError } from '@/hooks/common/error'
import { useCreateTouristDestination, useUpdateTouristDestination } from '@/hooks/category/tourism/tourist-destination'
import type { TouristDestinationDto } from '@/lib/api/services/category/tourism/tourist-destination.service'

// Zod schema for the create form
const createFormSchema = (t: any) =>
  z.object({
    name: z.string().min(1, { message: t('vui_long_nhap_ten_dia_diem') }),
    address: z.string().optional(),
    description: z.string().optional()
  })

// Type-safe schema types
type FormValues = z.infer<ReturnType<typeof createFormSchema>>

interface FormProps {
  onSubmit?: (success: boolean) => void
  data?: TouristDestinationDto
  isEdit?: boolean
}

const initialData: FormValues = {
  name: '',
  address: '',
  description: ''
}

const TouristDestinationForm = ({ open, onClose, payload }: DialogProps<FormProps>) => {
  const t = useTranslations('touristDestinations')
  const isEdit = payload?.isEdit ?? false

  // API hooks
  const { mutateAsync: executeCreate } = useCreateTouristDestination()
  const { mutateAsync: executeUpdate } = useUpdateTouristDestination()

  // Transform API data to form data
  const getDefaultValues = useCallback((): FormValues => {
    if (payload?.data) {
      return {
        name: payload.data.name,
        address: payload.data.address ?? '',
        description: payload.data.description ?? ''
      }
    }

    return initialData
  }, [payload?.data])

  // Set up form
  const formSchema = createFormSchema(t)

  const {
    control,
    handleSubmit: hookFormSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
    mode: 'onBlur'
  })

  // Reset form when data changes
  useEffect(() => {
    reset(getDefaultValues())
  }, [getDefaultValues, open, reset])

  const { displayError } = useDisplayApiError(setError)

  const onSubmit: SubmitHandler<FormValues> = async data => {
    try {
      if (isEdit && payload?.data?.id) {
        await executeUpdate({ id: payload.data.id, data })
      } else {
        await executeCreate(data)
      }

      onClose()
      payload?.onSubmit?.(true)
    } catch (error) {
      payload?.onSubmit?.(false)
      displayError(error)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => onClose()}
      maxWidth={false}
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          p: 4,
          width: '640px',
          height: 'auto',
          maxWidth: '90%'
        }
      }}
      component={'form'}
      slotProps={{ root: () => ({ noValidate: true }) }}
      onSubmit={hookFormSubmit(onSubmit)}
    >
      <DialogTitle component={'div'}>
        <Typography variant='h4' align={'center'} mb={2}>
          {isEdit ? t('chinh_sua_dia_diem') : t('them_dia_diem')}
        </Typography>
        <Typography variant='body1' color='text.secondary' align={'center'}>
          {t('vui_long_nhap_day_du_thong_tin')}
        </Typography>
        <IconButton aria-label='close' onClick={() => onClose()} sx={{ position: 'absolute', right: 12, top: 12 }}>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Grid container spacing={6}>
          <Grid size={{ xs: 12 }}>
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={t('ten_dia_diem')}
                  required={true}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  placeholder={t('ten_dia_diem')}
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
                  label={
                    <>
                      {t('dia_chi')}{' '}
                      <Typography component='span' fontSize={14} lineHeight={1} color='text.disabled'>
                        {t('khong_bat_buoc')}
                      </Typography>
                    </>
                  }
                  error={!!errors.address}
                  helperText={errors.address?.message}
                  placeholder={t('dia_chi')}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Controller
              name='description'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label={
                    <>
                      {t('mo_ta')}{' '}
                      <Typography component='span' fontSize={14} lineHeight={1} color='text.disabled'>
                        {t('khong_bat_buoc')}
                      </Typography>
                    </>
                  }
                  multiline
                  rows={3}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                  placeholder={t('mo_ta')}
                />
              )}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center' }}>
        <Button
          variant='contained'
          type='submit'
          loading={isSubmitting}
          disabled={isSubmitting}
          loadingPosition='start'
        >
          {isEdit ? t('cap_nhat') : t('tao_moi')}
        </Button>
        <Button variant='tonal' onClick={() => onClose()} color='secondary' disabled={isSubmitting}>
          {t('huy_bo')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default TouristDestinationForm
