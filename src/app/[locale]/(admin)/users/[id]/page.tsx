'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  Typography,
  TableCell,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  IconButton,
  TextField,
  Alert
} from '@mui/material'

import { useTranslations } from 'next-intl'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import { useAppActions } from '@/utils/use-app-actions'
import { Link as NextLink } from '@/i18n/navigation'

import CustomAvatar from '@core/components/mui/Avatar'
import CustomChip from '@core/components/mui/Chip'
import { useUser, useAssignRole, useResetPassword } from '@/hooks/user/user'
import { ROUTES } from '@/constants/routes'
import { Status } from '@/lib/api/utils/enum'
import DateTime from '@/utils/date-time'
import type { Column } from '@/components/share/ContentTable'
import ContentTable from '@/components/share/ContentTable'
import ContentPagination from '@/components/share/ContentPagination'

import { useActions } from '../action'

export default function Page() {
  const t = useTranslations('users')
  const params = useParams()
  const id = params?.id as string

  const { data: userRes, isFetching } = useUser(id)
  const user = userRes?.data

  const { handleSuspend, handleActivate, loading: actionLoading } = useActions()
  const { showNotification } = useAppActions()

  const [openAssignRole, setOpenAssignRole] = useState(false)
  const [selectedRole, setSelectedRole] = useState('')
  const [openResetPassword, setOpenResetPassword] = useState(false)
  const [showCopySuccess, setShowCopySuccess] = useState(false)

  const assignRoleMutation = useAssignRole()
  const resetPasswordMutation = useResetPassword()

  const passwordSchema = z.object({
    password: z
      .string()
      .min(8, t('yeu_cau_mat_khau_1'))
      .regex(/[A-Z]/, t('yeu_cau_mat_khau_2'))
      .regex(/[a-z]/, t('yeu_cau_mat_khau_3'))
      .regex(/[0-9]/, t('yeu_cau_mat_khau_4'))
      .regex(/[^A-Za-z0-9]/, t('yeu_cau_mat_khau_5'))
  })

  type PasswordFormData = z.infer<typeof passwordSchema>

  const {
    register,
    handleSubmit,
    watch,
    reset: resetForm,
    formState: { errors }
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: '' }
  })

  const onResetPasswordSubmit = (data: PasswordFormData) => {
    if (user) {
      resetPasswordMutation.mutate(
        { id: user.id, data: { password: data.password } },
        {
          onSuccess: () => {
            showNotification({ message: t('thanh_cong'), severity: 'success' })
            setOpenResetPassword(false)
            resetForm()
          },
          onError: () => {
            showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
          }
        }
      )
    }
  }

  const handleCopyPassword = () => {
    const password = watch('password')

    if (password) {
      navigator.clipboard.writeText(password)
      setShowCopySuccess(true)
      setTimeout(() => setShowCopySuccess(false), 2000)
    }
  }

  const onToggleLock = async () => {
    if (!user) return

    if (user.status === Status.ACTIVE) {
      await handleSuspend(user.id)
    } else {
      await handleActivate(user.id)
    }
  }

  // Mock data for login sessions
  const loginSessions = [
    { id: 1, session: 'Hà Nội - Chrome trên Windows', date: '01/01/2025' },
    { id: 2, session: 'Hà Nội - Safari trên iPhone', date: '02/01/2025' },
    { id: 3, session: 'Hà Nội - Safari trên iPhone', date: '03/01/2025' }
  ]

  const columns: Column[] = [
    {
      width: 50,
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
      <Box display='flex' alignItems='center' gap={2} sx={{ flexWrap: 'wrap' }}>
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
          {user.fullName}
        </Typography>
      </Box>

      {/* User Header Summary Card */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            p: { xs: 4, sm: 6 },
            gap: { xs: 4, md: 4 }
          }}
        >
          <Box
            display='flex'
            flexDirection={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            gap={{ xs: 3, sm: 4 }}
            width={{ xs: '100%', sm: 'auto' }}
          >
            <CustomAvatar
              src={user.id === '1' ? '/images/avatars/1.png' : undefined}
              alt={user.fullName}
              size={100}
              skin='light'
              color='primary'
              variant='rounded'
              sx={{ width: { xs: 70, sm: 100 }, height: { xs: 70, sm: 100 } }}
            >
              {user.fullName.charAt(0)}
            </CustomAvatar>
            <Box display='flex' flexDirection='column' gap={1} width={{ xs: '100%', sm: 'auto' }}>
              <Box
                display='flex'
                flexDirection={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                gap={{ xs: 1, sm: 2 }}
              >
                <Typography variant='h5' fontWeight={600}>
                  {user.fullName}
                </Typography>
                <Box display='flex' gap={2} alignItems='center'>
                  <CustomChip
                    label={user.status === Status.ACTIVE ? t('hoat_dong') : t('tam_dung')}
                    color={user.status === Status.ACTIVE ? 'success' : 'error'}
                    size='small'
                    round='true'
                    sx={{ height: 24 }}
                  />
                </Box>
              </Box>
              <Box display='flex' alignItems='center' gap={2}>
                <Typography variant='body2' color='text.secondary'>
                  <i className='tabler-calendar-event' style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                  {t('dang_ky_tu')} {DateTime.format(user.createdAt)}
                </Typography>
              </Box>
            </Box>
          </Box>
          <Box
            display='flex'
            flexDirection={{ xs: 'column', sm: 'row' }}
            gap={{ xs: 2, sm: 4 }}
            width={{ xs: '100%', md: 'auto' }}
          >
            <Button
              id='btn-lock-account'
              variant='tonal'
              color={user.status === Status.ACTIVE ? 'error' : 'success'}
              onClick={onToggleLock}
              disabled={user.status === Status.ACTIVE ? actionLoading.suspending : actionLoading.activating}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                px: { xs: 3, sm: 10 },
                width: { xs: '100%', sm: 'auto' },
                backgroundColor: user.status === Status.ACTIVE ? '#FF4C511A' : '#28C76F1A'
              }}
            >
              {user.status === Status.ACTIVE ? t('khoa_tai_khoan') : t('mo_khoa')}
            </Button>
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

              <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
                <Button
                  id='btn-reset-password'
                  variant='tonal'
                  fullWidth
                  color='primary'
                  onClick={() => setOpenResetPassword(true)}
                >
                  {t('cap_mat_khau_moi')}
                </Button>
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

      {/* Assign Role Dialog */}
      <Dialog
        open={openAssignRole}
        onClose={() => setOpenAssignRole(false)}
        maxWidth='sm'
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: 3, p: 4 } }}
      >
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 600, fontSize: '1.25rem', pb: 2 }}>
          {t('Vui_long_chon_vai_tro_de_gan_cho_tai_khoan')}
        </DialogTitle>
        <DialogContent sx={{ mt: 4 }}>
          <FormControl fullWidth>
            <InputLabel id='role-select-label'>{t('vai_tro')}</InputLabel>
            <Select
              labelId='role-select-label'
              id='role-select'
              value={selectedRole}
              label={t('vai_tro')}
              onChange={e => setSelectedRole(e.target.value)}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value='user'>{t('user')}</MenuItem>
              <MenuItem value='editor'>{t('editor')}</MenuItem>
              <MenuItem value='manager'>{t('manager')}</MenuItem>
              <MenuItem value='admin'>{t('admin')}</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 3, pb: 4, mt: 4 }}>
          <Button
            id='btn-confirm-assign-role'
            variant='contained'
            color='primary'
            disabled={assignRoleMutation.isPending}
            onClick={() => {
              if (user) {
                assignRoleMutation.mutate(
                  { id: user.id, roleId: selectedRole },
                  {
                    onSuccess: () => {
                      showNotification({ message: t('gan_quyen_thanh_cong'), severity: 'success' })
                      setOpenAssignRole(false)
                    },
                    onError: () => {
                      showNotification({ message: t('co_loi_xay_ra'), severity: 'error' })
                    }
                  }
                )
              }
            }}
            sx={{ minWidth: 120, borderRadius: 2, px: 6 }}
          >
            {t('xac_nhan')}
          </Button>
          <Button
            id='btn-cancel-assign-role'
            variant='tonal'
            color='secondary'
            onClick={() => setOpenAssignRole(false)}
            sx={{ minWidth: 120, borderRadius: 2, px: 6, backgroundColor: '#f1f1f2' }}
          >
            {t('quay_lai')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog
        open={openResetPassword}
        onClose={() => {
          setOpenResetPassword(false)
          resetForm()
        }}
        maxWidth='sm'
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: 3, p: 4 } }}
      >
        <DialogTitle sx={{ textAlign: 'left', fontWeight: 600, fontSize: '1.5rem', pb: 2 }}>
          {t('cung_cap_mat_khau_moi')}
        </DialogTitle>
        <DialogContent>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 4 }}>
            {t('mo_ta_cap_mat_khau_moi')}
          </Typography>
          <Box component='ul' sx={{ pl: 4, mb: 6, color: 'text.secondary', fontSize: '0.875rem' }}>
            <li>{t('yeu_cau_mat_khau_1')}</li>
            <li>{t('yeu_cau_mat_khau_2')}</li>
            <li>{t('yeu_cau_mat_khau_3')}</li>
            <li>{t('yeu_cau_mat_khau_4')}</li>
            <li>{t('yeu_cau_mat_khau_5')}</li>
          </Box>

          <form id='form-reset-password' onSubmit={handleSubmit(onResetPasswordSubmit)}>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
              {t('mat_khau_moi')}
            </Typography>
            <TextField
              fullWidth
              {...register('password')}
              error={!!errors.password}
              helperText={errors.password?.message}
              placeholder={t('nhap_mat_khau_moi')}
              size='small'
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton onClick={handleCopyPassword} edge='end'>
                        <i className='tabler-copy' style={{ fontSize: '1.25rem' }} />
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            {showCopySuccess && (
              <Alert
                severity='success'
                icon={false}
                sx={{
                  mt: 2,
                  bgcolor: '#E8F5E9',
                  color: '#2E7D32',
                  '& .MuiAlert-message': { p: 0 }
                }}
              >
                {t('mat_khau_da_duoc_sao_chep')}
              </Alert>
            )}
          </form>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 3, pb: 4, mt: 4 }}>
          <Button
            variant='tonal'
            color='secondary'
            onClick={() => {
              setOpenResetPassword(false)
              resetForm()
            }}
            sx={{ minWidth: 120, borderRadius: 2, px: 6, backgroundColor: '#f1f1f2' }}
          >
            {t('huy_bo')}
          </Button>
          <Button
            form='form-reset-password'
            type='submit'
            variant='contained'
            color='primary'
            disabled={resetPasswordMutation.isPending}
            sx={{ minWidth: 150, borderRadius: 2, px: 6 }}
          >
            {t('luu_va_ap_dung')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
