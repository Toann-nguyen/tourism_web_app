/* eslint-disable newline-before-return */
'use client'

import { useEffect, useMemo, useRef } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, MenuItem, Paper, Typography, IconButton, Skeleton, Stack } from '@mui/material'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

import { useTranslations } from 'next-intl'
import { useSnackbar } from 'notistack'

import CustomTextField from '@core/components/mui/TextField'
import { ROUTES } from '@/constants/routes'
import { useFeedback, useUpdateFeedback } from '@/hooks/feedback/feedback'
import { useRouter } from '@/i18n/navigation'
import { Direction, FeedbacksStatus } from '@/lib/api/utils/enum'
import DateTime from '@/utils/date-time'

const createFormSchema = () =>
  z.object({
    status: z.nativeEnum(FeedbacksStatus),
    type: z.string().optional(),
    locationName: z.string().optional(),
    content: z.string().optional()
  })

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function Page() {
  const t = useTranslations('feedbacks')
  const { enqueueSnackbar } = useSnackbar()
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const { data: feedbackRes, isFetching } = useFeedback(id)
  const detail = feedbackRes?.data

  const updateFeedback = useUpdateFeedback()

  const scrollRef = useRef<HTMLDivElement>(null)

  const handleScroll = (direction: Direction) => {
    if (scrollRef.current) {
      const scrollAmount = 300

      scrollRef.current.scrollBy({
        left: direction === Direction.LEFT ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

  const formSchema = useMemo(() => createFormSchema(), [])

  const { control, handleSubmit, reset } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: FeedbacksStatus.PENDING,
      type: '',
      locationName: '',
      content: ''
    }
  })

  useEffect(() => {
    if (detail) {
      reset({
        status: detail.status,
        type: detail.type ?? '',
        locationName: detail.locationName ?? '',
        content: detail.content ?? ''
      })
    }
  }, [detail, reset])

  const onSubmit = async (data: FormValues) => {
    try {
      await updateFeedback.mutateAsync({
        id,
        data: {
          status: data.status
        }
      })
      enqueueSnackbar(t('cap_nhat_trang_thai_thanh_cong'), { variant: 'success' })
      router.push(ROUTES.FEEDBACKS.LIST)
    } catch (error) {
      enqueueSnackbar('Có lỗi xảy ra', { variant: 'error' })
    }
  }

  if (isFetching) {
    return (
      <Box display='flex' flexDirection='column' gap={6} p={6}>
        <Skeleton variant='rectangular' height={40} width='30%' />
        <Skeleton variant='rectangular' height={200} />
        <Skeleton variant='rectangular' height={400} />
      </Box>
    )
  }

  return (
    <Box display='flex' flexDirection='column' gap={6} flex={1}>
      {/* Breadcrumb */}
      <Box display='flex' alignItems='center' gap={1}>
        <Typography variant='body2' color='text.secondary'>
          {t('gop_y_va_phan_anh')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {detail?.fullName || t('nguoi_gui')}
        </Typography>
      </Box>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={6}>
          {/* Top Row: Sender Info, Date, Status */}
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper className='p-4 common-paper' elevation={0}>
                <Typography variant='subtitle2' fontWeight={700} mb={2}>
                  {t('nguoi_gui')}
                </Typography>
                <CustomTextField fullWidth value={detail?.fullName || ''} disabled placeholder={t('ho_ten')} />
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper className='p-4 common-paper' elevation={0}>
                <Typography variant='subtitle2' fontWeight={700} mb={2}>
                  {t('ngay_gui')}
                </Typography>
                <CustomTextField
                  fullWidth
                  value={detail?.createdAt ? DateTime.format(detail.createdAt) : ''}
                  disabled
                />
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper className='p-4 common-paper' elevation={0}>
                <Typography variant='subtitle2' fontWeight={700} mb={2}>
                  {t('trang_thai')}
                </Typography>
                <Controller
                  name='status'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField {...field} select fullWidth disabled>
                      <MenuItem value={FeedbacksStatus.PENDING}>{t('cho_xu_ly')}</MenuItem>
                      <MenuItem value={FeedbacksStatus.IN_PROGRESS}>{t('dang_xu_ly')}</MenuItem>
                      <MenuItem value={FeedbacksStatus.DONE}>{t('da_xu_ly')}</MenuItem>
                    </CustomTextField>
                  )}
                />
              </Paper>
            </Grid>
          </Grid>

          {/* Middle Row: Category, Detailed Category */}
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper className='p-4 common-paper' elevation={0}>
                <Typography variant='subtitle2' fontWeight={700} mb={2}>
                  {t('danh_muc')}
                </Typography>
                <CustomTextField fullWidth value={detail?.locationType || detail?.type || ''} disabled />
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <Paper className='p-4 common-paper' elevation={0}>
                <Typography variant='subtitle2' fontWeight={700} mb={2}>
                  {t('danh_muc_chi_tiet')}
                </Typography>
                <CustomTextField fullWidth value={detail?.locationName || ''} disabled />
              </Paper>
            </Grid>
          </Grid>

          {/* Bottom Section: Images and Content */}
          <Grid container spacing={4}>
            {/* Left: Images */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper className='p-6 common-paper' elevation={0} sx={{ height: '100%' }}>
                <Box display='flex' justifyContent='space-between' alignItems='center' mb={4}>
                  <Typography variant='h6' fontWeight={700}>
                    {t('anh_phan_hoi')}
                  </Typography>
                  <Box display='flex' gap={1}>
                    <IconButton
                      size='small'
                      sx={{ border: '1px solid #E6E6E8' }}
                      onClick={() => handleScroll(Direction.LEFT)}
                    >
                      <i className='tabler-chevron-left' />
                    </IconButton>
                    <IconButton
                      size='small'
                      sx={{ border: '1px solid #E6E6E8' }}
                      onClick={() => handleScroll(Direction.RIGHT)}
                    >
                      <i className='tabler-chevron-right' />
                    </IconButton>
                  </Box>
                </Box>
                <Box
                  ref={scrollRef}
                  sx={{
                    display: 'flex',
                    gap: 4,
                    overflowX: 'auto',
                    pb: 2,
                    '&::-webkit-scrollbar': { height: '6px' },
                    '&::-webkit-scrollbar-thumb': { bgcolor: '#E6E6E8', borderRadius: '3px' }
                  }}
                >
                  {detail?.images && detail.images.length > 0 ? (
                    detail.images.map((img, idx) => (
                      <Box key={idx} sx={{ minWidth: '100%', width: '100%' }}>
                        <Box
                          sx={{
                            borderRadius: '8px',
                            overflow: 'hidden',
                            aspectRatio: '16/9',
                            position: 'relative',
                            bgcolor: '#F3F4F6',
                            border: '1px solid #E6E6E8'
                          }}
                        >
                          <Box component='img' src={img} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </Box>
                      </Box>
                    ))
                  ) : (
                    <Box
                      sx={{
                        width: '100%',
                        aspectRatio: '16/9',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: '#F3F4F6',
                        border: '1px dashed #E6E6E8'
                      }}
                    >
                      <Typography variant='body2' color='text.disabled'>
                        {t('chua_co_du_lieu')}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Paper>
            </Grid>

            {/* Right: Title and Content */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack spacing={4} height='100%'>
                <Paper className='p-4 common-paper' elevation={0}>
                  <Typography variant='subtitle2' fontWeight={700} mb={2}>
                    {t('tieu_de_phan_hoi')}
                  </Typography>
                  <CustomTextField fullWidth value={detail?.type || ''} disabled />
                </Paper>
                <Paper className='p-4 common-paper' elevation={0} sx={{ flex: 1 }}>
                  <Typography variant='subtitle2' fontWeight={700} mb={2}>
                    {t('phan_hoi')}
                  </Typography>
                  <CustomTextField
                    fullWidth
                    multiline
                    rows={8}
                    value={detail?.content || ''}
                    disabled
                    sx={{
                      '& .MuiInputBase-root': {
                        alignItems: 'flex-start'
                      }
                    }}
                  />
                </Paper>
              </Stack>
            </Grid>
          </Grid>

          {/* Action Bar */}
          <Box display='flex' justifyContent='center' gap={4} mt={4}>
            <Button
              variant='contained'
              color='primary'
              type='submit'
              loading={updateFeedback.isPending}
              sx={{
                px: 10,
                py: 2,
                fontSize: '1rem',
                fontWeight: 600,
                minWidth: '140px'
              }}
            >
              {t('cap_nhat')}
            </Button>
            <Button
              variant='tonal'
              color='secondary'
              onClick={() => router.back()}
              sx={{
                px: 10,
                py: 2,
                fontSize: '1rem',
                fontWeight: 600,
                minWidth: '140px'
              }}
            >
              {t('huy')}
            </Button>
          </Box>
        </Stack>
      </form>
    </Box>
  )
}
