'use client'

import { useParams } from 'next/navigation'

import { Box, Chip, Grid, IconButton, Paper, Typography, Skeleton, Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'

import { Link as NextLink, useRouter } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import { useRestaurant } from '@/hooks/category/restaurant/restaurant'

const typeOptions = [
  { value: 'nha_hang', label: 'Nhà hàng' },
  { value: 'quan_an', label: 'Quán ăn' },
  { value: 'cafe', label: 'Cà phê' },
  { value: 'bar', label: 'Bar/Pub' },
  { value: 'quan_com', label: 'Quán cơm' }
]

export default function Page() {
  const t = useTranslations('restaurants')

  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const { data: restaurantRes, isFetching } = useRestaurant(id)
  const detail = restaurantRes?.data

  const typeLabel = typeOptions.find(opt => opt.value === detail?.type)?.label || detail?.type || '-'

  if (isFetching) {
    return (
      <Box display='flex' flexDirection='column' gap={6} p={6}>
        <Skeleton variant='rectangular' height={40} width='30%' />
        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton variant='rectangular' height={100} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton variant='rectangular' height={100} />
          </Grid>
        </Grid>
        <Skeleton variant='rectangular' height={400} />
      </Box>
    )
  }

  return (
    <Box display='flex' flexDirection='column' gap={6} flex={1}>
      {/* Breadcrumb */}
      <Box display='flex' alignItems='center' gap={1}>
        <Typography variant='body2' color='text.secondary'>
          {t('danh_sach_nha_hang')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography
          component={NextLink}
          href={ROUTES.CATEGORY.RESTAURANT.LIST}
          variant='body2'
          fontWeight={700}
          color='text.primary'
          sx={{ textDecoration: 'none' }}
        >
          {t('xem_chi_tiet')}
        </Typography>
      </Box>

      {/* Basic Info Row */}
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper
            className='p-4 common-paper'
            elevation={0}
            sx={{ height: '100%', display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <Typography variant='subtitle1' fontWeight={700} sx={{ minWidth: 120 }}>
              {t('ten_nha_hang')}
            </Typography>
            <Typography variant='body1' color='text.primary'>
              {detail?.name || '-'}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            className='p-4 common-paper'
            elevation={0}
            sx={{ height: '100%', display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <Typography variant='subtitle1' fontWeight={700} sx={{ minWidth: 80 }}>
              {t('loai_hinh')}
            </Typography>
            <Typography variant='body1' color='text.primary'>
              {typeLabel}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Main Preview Section */}
      <Paper className='p-6 common-paper' elevation={0}>
        <Grid container spacing={6}>
          {/* Main Image */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box
              sx={{
                position: 'relative',
                borderRadius: '8px',
                overflow: 'hidden',
                aspectRatio: '3/2',
                bgcolor: '#F3F4F6'
              }}
            >
              {detail?.images?.[0] ? (
                <Box
                  component='img'
                  src={detail.images[0]}
                  alt={detail.name}
                  sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <Box display='flex' alignItems='center' justifyContent='center' height='100%'>
                  <i className='tabler-photo text-4xl text-gray-400' />
                </Box>
              )}
            </Box>
          </Grid>

          {/* Address & Link */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={4}>
              <Box>
                <Box display='flex' alignItems='center' gap={2} mb={2}>
                  <i className='tabler-map-pin' style={{ color: '#FF9F43', fontSize: '1.5rem' }} />
                  <Typography variant='h6' fontWeight={700}>
                    {t('dia_chi')}
                  </Typography>
                </Box>
                <Typography variant='body1' color='text.secondary' sx={{ ml: 8 }}>
                  {detail?.address || '-'}
                </Typography>
              </Box>

              <Box>
                <Box display='flex' alignItems='center' gap={2} mb={2}>
                  <i className='tabler-link' style={{ color: '#28C76F', fontSize: '1.5rem' }} />
                  <Typography variant='h6' fontWeight={700}>
                    {t('link_dia_diem')}
                  </Typography>
                </Box>
                <Typography
                  component='a'
                  href={detail?.googleMapLink}
                  target='_blank'
                  variant='body1'
                  color='primary'
                  sx={{ ml: 8, textDecoration: 'underline' }}
                >
                  {detail?.googleMapLink
                    ? detail.googleMapLink.length > 50
                      ? detail.googleMapLink.substring(0, 50) + '...'
                      : detail.googleMapLink
                    : '-'}
                </Typography>
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Detail Description */}
      <Paper className='p-6 common-paper' elevation={0}>
        <Typography variant='h6' fontWeight={700} mb={4}>
          {t('mo_ta_chi_tiet')}
        </Typography>
        <Typography
          variant='body1'
          color='text.secondary'
          dangerouslySetInnerHTML={{ __html: detail?.description || '-' }}
        />
      </Paper>

      {/* Media Uploads Column */}
      <Paper className='p-6 common-paper' elevation={0}>
        <Box display='flex' justifyContent='space-between' alignItems='center' mb={4}>
          <Typography variant='h6' fontWeight={700}>
            {t('hinh_anh')}
          </Typography>
          <Box display='flex' gap={1}>
            <IconButton size='small' sx={{ border: '1px solid #E6E6E8' }}>
              <i className='tabler-chevron-left' />
            </IconButton>
            <IconButton size='small' sx={{ border: '1px solid #E6E6E8' }}>
              <i className='tabler-chevron-right' />
            </IconButton>
          </Box>
        </Box>
        <Box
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
              <Box key={idx} sx={{ minWidth: 280, width: 280 }}>
                <Box
                  sx={{
                    borderRadius: '8px',
                    overflow: 'hidden',
                    aspectRatio: '16/9',
                    mb: 2,
                    position: 'relative',
                    bgcolor: '#F3F4F6'
                  }}
                >
                  <Box component='img' src={img} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {idx === 0 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        bgcolor: 'rgba(255,255,255,0.8)',
                        borderRadius: '50%',
                        p: 1,
                        display: 'flex'
                      }}
                    >
                      <i className='tabler-player-play-filled text-2xl' />
                    </Box>
                  )}
                </Box>
                <Typography variant='body2' fontWeight={500} noWrap>
                  {idx === 0 ? 'Video - ' : 'Ảnh - '} {detail.name}
                </Typography>
                <Typography variant='caption' color='text.disabled'>
                  1.2 mb
                </Typography>
              </Box>
            ))
          ) : (
            <Typography variant='body2' color='text.disabled'>
              {t('chua_co_du_lieu')}
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Bottom Info Row */}
      <Grid container spacing={4}>
        {/* Contact Phone */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper className='p-6 common-paper' elevation={0} sx={{ height: '100%' }}>
            <Box display='flex' alignItems='center' gap={2} mb={4}>
              <i className='tabler-phone' style={{ color: '#00CFE8', fontSize: '1.5rem' }} />
              <Typography variant='h6' fontWeight={700}>
                {t('sdt_lien_he')}
              </Typography>
            </Box>
            <Stack spacing={3}>
              <Box display='flex' justifyContent='space-between'>
                <Typography variant='body2' color='text.secondary'>
                  {t('so_dien_thoai')}
                </Typography>
                <Typography variant='body2' fontWeight={500}>
                  {detail?.phoneNumber || '-'}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>

        {/* Amenities */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Box display='flex' flexDirection='column' gap={4} height='100%'>
            <Paper className='p-6 common-paper' elevation={0} sx={{ flex: 1 }}>
              <Box display='flex' alignItems='center' gap={2} mb={4}>
                <i className='tabler-sparkles' style={{ color: '#8E5DFF', fontSize: '1.5rem' }} />
                <Typography variant='h6' fontWeight={700}>
                  {t('tien_ich')}
                </Typography>
              </Box>
              <Box display='flex' flexWrap='wrap' gap={2}>
                {detail?.amenities && detail.amenities.length > 0 ? (
                  detail.amenities.map((item, idx) => (
                    <Chip key={idx} label={item} sx={{ bgcolor: '#E9E7FF', color: '#7367F0', fontWeight: 500 }} />
                  ))
                ) : (
                  <Typography variant='body2' color='text.disabled'>
                    {t('chua_co_du_lieu')}
                  </Typography>
                )}
              </Box>
            </Paper>
            <Paper className='p-6 common-paper' elevation={0}>
              <Box display='flex' alignItems='center' gap={2} mb={2}>
                <i className='tabler-wallet' style={{ color: '#28C76F', fontSize: '1.5rem' }} />
                <Typography variant='h6' fontWeight={700}>
                  {t('gia_bua_an')}
                </Typography>
              </Box>
              <Chip label={detail?.price || '-'} sx={{ bgcolor: '#E0F9ED', color: '#28C76F', fontWeight: 500 }} />
            </Paper>
          </Box>
        </Grid>

        {/* Operating Time */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            className='p-6 common-paper'
            elevation={0}
            sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
          >
            <Box display='flex' alignItems='center' gap={2} mb={4}>
              <i className='tabler-clock' style={{ color: '#FF9F43', fontSize: '1.5rem' }} />
              <Typography variant='h6' fontWeight={700}>
                {t('thoi_gian_hoat_dong')}
              </Typography>
            </Box>
            <Box display='flex' alignItems='center' gap={2}>
              <Box
                sx={{
                  flex: 1,
                  p: 2,
                  border: '1px solid #E6E6E8',
                  borderRadius: '4px',
                  textAlign: 'center',
                  bgcolor: '#F8F8F9'
                }}
              >
                <Typography variant='body1'>{detail?.operatingTime?.split(' - ')[0] || '-'}</Typography>
              </Box>
              <Typography>-</Typography>
              <Box
                sx={{
                  flex: 1,
                  p: 2,
                  border: '1px solid #E6E6E8',
                  borderRadius: '4px',
                  textAlign: 'center',
                  bgcolor: '#F8F8F9'
                }}
              >
                <Typography variant='body1'>{detail?.operatingTime?.split(' - ')[1] || '-'}</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Action Bar */}
      <Box display='flex' justifyContent='center' gap={4} mt={6}>
        <Button
          variant='tonal'
          color='primary'
          onClick={() => router.back()}
          sx={{
            px: 12,
            py: 3,
            fontSize: '1rem',
            fontWeight: 600,
            minWidth: '160px'
          }}
        >
          {t('quay_lai')}
        </Button>
      </Box>
    </Box>
  )
}
