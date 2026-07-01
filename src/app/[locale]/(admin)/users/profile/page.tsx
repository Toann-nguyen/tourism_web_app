'use client'

import { useSession } from 'next-auth/react'

import { Box, Card, CardContent, Divider, Grid, Typography, TableCell, TableRow } from '@mui/material'

import { useTranslations } from 'next-intl'

import { Link as NextLink } from '@/i18n/navigation'

import CustomAvatar from '@core/components/mui/Avatar'
import CustomChip from '@core/components/mui/Chip'
import { useUser } from '@/hooks/user/user'
import { ROUTES } from '@/constants/routes'
import { Status } from '@/lib/api/utils/enum'
import DateTime from '@/utils/date-time'
import type { Column } from '@/components/share/ContentTable'
import ContentTable from '@/components/share/ContentTable'
import ContentPagination from '@/components/share/ContentPagination'

export default function ProfilePage() {
  const t = useTranslations('users')
  const { data: session } = useSession()

  const id = (session?.user as any)?.id || '1'

  const { data: userRes, isFetching } = useUser(id)
  const user = userRes?.data

  const getRoleStyle = (roleName: string) => {
    const name = roleName?.toLowerCase()

    if (name === 'editor') return { color: '#50BCF7', bg: 'rgba(80, 188, 247, 0.16)' }
    if (name === 'quản lý' || name === 'manager') return { color: '#FF9F43', bg: 'rgba(255, 159, 67, 0.16)' }
    if (name === 'admin') return { color: '#8E5DFF', bg: 'rgba(142, 93, 255, 0.16)' }

    return { color: '#808080', bg: 'rgba(128, 128, 128, 0.16)' } // Mặc định
  }

  // Mock data for login sessions
  const loginSessions = [
    { id: 1, session: 'Hà Nội - Chrome trên Windows', date: '01/01/2025' },
    { id: 2, session: 'Hà Nội - Safari trên iPhone', date: '02/01/2025' },
    { id: 3, session: 'Hà Nội - Safari trên iPhone', date: '03/01/2025' }
  ]

  const columns: Column[] = [
    {
      width: 80,
      align: 'center',
      label: <Box sx={{ color: '#2F2B3DE5', fontWeight: 600 }}>{t('stt').toUpperCase()}</Box>
    },
    {
      label: <Box sx={{ pl: 5, color: '#2F2B3DE5', fontWeight: 600 }}>{t('phien_dang_nhap').toUpperCase()}</Box>
    },
    {
      width: 200,
      align: 'right',
      label: <Box sx={{ pr: 8, color: '#2F2B3DE5', fontWeight: 600 }}>{t('ngay_tao').toUpperCase()}</Box>
    }
  ]

  if (isFetching) {
    return <Typography>{t('dang_tai')}</Typography>
  }

  if (!user) {
    return <Typography>{t('khong_tim_thay_tai_khoan')}</Typography>
  }

  return (
    <Box display='flex' flexDirection='column' gap={6}>
      {/* Breadcrumb Area */}
      <Box display='flex' alignItems='center' gap={2}>
        <Typography
          component={NextLink}
          href={ROUTES.USER_MANAGEMENT.LIST}
          variant='body1'
          sx={{ color: 'primary.main', textDecoration: 'none' }}
        >
          {t('danh_sach')}
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {t('my_profile')}
        </Typography>
      </Box>

      {/* User Header Summary Card */}
      <Card>
        <CardContent
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}
        >
          <Box display='flex' alignItems='center' gap={4}>
            <CustomAvatar
              src={user.avatar || undefined}
              alt={user.fullName}
              size={100}
              skin='light'
              color='primary'
              variant='rounded'
            >
              {user.fullName.charAt(0)}
            </CustomAvatar>
            <Box display='flex' flexDirection='column' gap={1}>
              <Box display='flex' alignItems='center' gap={2}>
                <Typography variant='h5' fontWeight={600}>
                  {user.fullName}
                </Typography>
                <CustomChip
                  label={user.status === Status.ACTIVE ? t('hoat_dong') : t('da_khoa')}
                  color={user.status === Status.ACTIVE ? 'success' : 'error'}
                  size='small'
                  round='true'
                />
                {user.role && (
                  <>
                    <Typography variant='body2' color='text.disabled'>
                      |
                    </Typography>
                    <CustomChip
                      label={user.role.name}
                      size='small'
                      sx={{
                        fontWeight: 600,
                        borderRadius: '6px',
                        color: getRoleStyle(user.role.name).color,
                        backgroundColor: getRoleStyle(user.role.name).bg,
                        border: 'none',
                        '& .MuiChip-label': {
                          px: 2
                        }
                      }}
                    />
                  </>
                )}
              </Box>
              <Box display='flex' alignItems='center' gap={2}>
                <Typography variant='body2' color='text.secondary'>
                  {t('dang_ky_tu')} {DateTime.format(user.createdAt)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={6}>
        {/* Left Column: Basic & Contact Info */}
        <Grid size={{ xs: 12, md: 5, lg: 4 }}>
          <Card>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Box>
                <Typography
                  variant='body2'
                  color='text.disabled'
                  sx={{ mb: 4, textTransform: 'uppercase', letterSpacing: '0.8px' }}
                >
                  {t('thong_tin_co_ban')}
                </Typography>
                <Box display='flex' flexDirection='column' gap={2}>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2'>
                      {t('ho_ten')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'right' }}>
                      {user.fullName}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2'>
                      {t('gioi_tinh')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {user.gender === 'female' ? t('nu') : t('nam')}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2'>
                      {t('ngay_sinh')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {user.birthday || '01/01/1998'}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between' gap={2}>
                    <Typography fontWeight={600} variant='body2' sx={{ whiteSpace: 'nowrap' }}>
                      {t('dia_chi')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'right' }}>
                      {user.address || 'Hà Nội'}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Divider />

              <Box>
                <Typography
                  variant='body2'
                  color='text.disabled'
                  sx={{ mb: 4, textTransform: 'uppercase', letterSpacing: '0.8px' }}
                >
                  {t('lien_he')}
                </Typography>
                <Box display='flex' flexDirection='column' gap={2}>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2'>
                      {t('so_dien_thoai')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {user.phoneNumber}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2'>
                      {t('email')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {user.email}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column: Login Sessions List */}
        <Grid size={{ xs: 12, md: 7, lg: 8 }}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ pb: 0 }}>
              <Typography variant='h6' sx={{ mb: 4 }}>
                {t('danh_sach_phien_dang_nhap')}
              </Typography>
            </CardContent>
            <ContentTable
              columns={columns}
              rows={loginSessions}
              renderRow={(row, idx) => (
                <TableRow
                  key={row.id}
                  sx={{
                    '& .MuiTableCell-root': {
                      py: 2,
                      borderBottom: '1px solid',
                      borderColor: 'divider'
                    },
                    '&:last-child .MuiTableCell-root': { borderBottom: 0 }
                  }}
                >
                  <TableCell align='center'>{idx + 1}</TableCell>
                  <TableCell padding='none'>
                    <Box sx={{ pl: 5 }}>
                      <Typography color='text.primary'>{row.session}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align='right' padding='none'>
                    <Box sx={{ pr: 8 }}>
                      <Typography color='text.secondary'>{row.date}</Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            />
            <Box sx={{ mt: 'auto' }}>
              <ContentPagination
                count={loginSessions.length}
                page={0}
                rowsPerPage={10}
                onPageChange={() => {}}
                onRowsPerPageChange={() => {}}
              />
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
