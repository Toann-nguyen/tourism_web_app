'use client'

import { useState } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Typography,
  TableCell,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  TextField,
  Alert
} from '@mui/material'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import { useTranslations } from 'next-intl'

import { Link as NextLink } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'

import CustomAvatar from '@core/components/mui/Avatar'
import CustomChip from '@core/components/mui/Chip'
import ContentTable from '@/components/share/ContentTable'
import type { Column } from '@/components/share/ContentTable'
import ContentPagination from '@/components/share/ContentPagination'

import { usePagination } from '@/hooks/common/pagination'
import {
  useAdminAccount,
  useAdminAccountLoginSessions,
  useTerminateAdminAccountSession,
  useAssignAdminAccountRole,
  useResetAdminAccountPassword
} from '@/hooks/admin-account/admin-account'
import { useActions } from '../action'
import { useAppActions } from '@/utils/use-app-actions'
import { Role, Status, ROLE_CONFIG } from '@/lib/api/utils/enum'

export default function AdminAccountDetailPage() {
  const t = useTranslations('admin_account')
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string

  const { data: adminRes, isFetching } = useAdminAccount(id)
  const admin = adminRes?.data

  const { handleDelete: deleteAccount, loading: actionLoading } = useActions()

  const { page, rowsPerPage, setPage, setRowsPerPage } = usePagination()
  const { showNotification } = useAppActions()

  const { data: sessionsRes, isFetching: loadingSessions } = useAdminAccountLoginSessions(id, {
    page: page + 1,
    perPage: rowsPerPage
  })

  const loginSessions = sessionsRes?.data ?? []
  const totalSessions = sessionsRes?._metadata?.pagination?.total ?? 0

  const [openConfirmTerminal, setOpenConfirmTerminal] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)

  const [openAssignRole, setOpenAssignRole] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role>(Role.USER)
  const [openResetPassword, setOpenResetPassword] = useState(false)
  const [showCopySuccess, setShowCopySuccess] = useState(false)

  const terminateMutation = useTerminateAdminAccountSession()
  const assignRoleMutation = useAssignAdminAccountRole()
  const resetPasswordMutation = useResetAdminAccountPassword()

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

  const onDeleteAccount = async () => {
    if (!admin) return

    const success = await deleteAccount(admin.id)

    if (success) {
      router.push(ROUTES.ADMIN_ACCOUNTS.LIST)
    }
  }

  const handleOpenConfirmTerminal = (sessionId: string) => {
    setSelectedSessionId(sessionId)
    setOpenConfirmTerminal(true)
  }

  const handleTerminateSession = async () => {
    if (admin && selectedSessionId) {
      terminateMutation.mutate(
        { id: admin.id, sessionId: selectedSessionId },
        {
          onSuccess: () => {
            showNotification({ message: t('xoa_phien_dang_nhap_thanh_cong'), severity: 'success' })
            setOpenConfirmTerminal(false)
            setSelectedSessionId(null)
          }
        }
      )
    }
  }

  const onResetPasswordSubmit = (data: PasswordFormData) => {
    if (admin) {
      resetPasswordMutation.mutate(
        { id: admin.id, data: { password: data.password } },
        {
          onSuccess: () => {
            showNotification({ message: t('thanh_cong_cap_mat_khau_moi'), severity: 'success' })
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
      width: 150,
      align: 'right',
      label: <Box sx={{ pr: 5, color: '#2F2B3DE5', fontWeight: 600 }}>{t('ngay_tao').toUpperCase()}</Box>
    },
    {
      width: 80,
      align: 'center',
      label: ''
    }
  ]

  if (isFetching) {
    return <Typography sx={{ p: 6 }}>{t('dang_tai')}</Typography>
  }

  if (!admin) {
    return <Typography sx={{ p: 6 }}>{t('khong_tim_thay_tai_khoan')}</Typography>
  }

  return (
    <Box display='flex' flexDirection='column' gap={6}>
      {/* Breadcrumb / Top Navigation */}
      <Box display='flex' alignItems='center' gap={2}>
        <Box
          component={NextLink}
          href={ROUTES.ADMIN_ACCOUNTS.LIST}
          sx={{ display: 'flex', alignItems: 'center', gap: 1, textDecoration: 'none', color: '#7367F0' }}
        >
          <i className='tabler-chevron-left' />
          <Typography variant='body1' sx={{ color: 'inherit' }}>
            {t('danh_sach') || 'Danh sách'}
          </Typography>
        </Box>
        <Typography variant='body1' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {admin.fullName}
        </Typography>
      </Box>

      {/* Profile Header Card */}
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
              src={admin.avatar}
              alt={admin.fullName}
              size={100}
              variant='rounded'
              skin='light'
              color='primary'
              sx={{ width: { xs: 70, sm: 100 }, height: { xs: 70, sm: 100 } }}
            >
              {admin.fullName.charAt(0)}
            </CustomAvatar>
            <Box display='flex' flexDirection='column' gap={1} width={{ xs: '100%', sm: 'auto' }}>
              <Box
                display='flex'
                flexDirection={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                gap={{ xs: 1, sm: 2 }}
              >
                <Typography variant='h5' fontWeight={600} sx={{ color: '#4B465C' }}>
                  {admin.fullName}
                </Typography>
                <Box display='flex' gap={2} alignItems='center'>
                  <CustomChip
                    label={admin.status === Status.ACTIVE ? t('hoat_dong') || 'Hoạt động' : t('da_khoa') || 'Đã khóa'}
                    color={admin.status === Status.ACTIVE ? 'success' : 'error'}
                    size='small'
                    round='true'
                    sx={{ height: 24 }}
                  />
                  {admin.role && (
                    <>
                      <Typography variant='body2' color='text.disabled' sx={{ display: { xs: 'none', sm: 'block' } }}>
                        |
                      </Typography>
                      <CustomChip
                        label={t(admin.role)}
                        size='small'
                        sx={{
                          fontWeight: 600,
                          borderRadius: '6px',
                          color: ROLE_CONFIG[admin.role].textColor,
                          backgroundColor: ROLE_CONFIG[admin.role].bg,
                          border: 'none',
                          '& .MuiChip-label': {
                            px: 2
                          }
                        }}
                      />
                    </>
                  )}
                </Box>
              </Box>
              <Box display='flex' alignItems='center' gap={2}>
                <Typography variant='body2' color='text.secondary'>
                  <i className='tabler-calendar-event' style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                  {t('dang_ky_tu') || 'Đăng ký từ'} {new Date(admin.createdAt).toLocaleDateString('vi-VN')}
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
              variant='tonal'
              onClick={() => {
                setSelectedRole(admin.role || Role.USER)
                setOpenAssignRole(true)
              }}
              sx={{
                color: '#7367F0',
                backgroundColor: '#7367F01A',
                textTransform: 'none',
                borderRadius: '8px',
                px: { xs: 3, sm: 6 },
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              {t('phan_quyen_tai_khoan')}
            </Button>
            <Button
              variant='tonal'
              color='error'
              onClick={onDeleteAccount}
              disabled={actionLoading.deleting}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                px: { xs: 3, sm: 10 },
                width: { xs: '100%', sm: 'auto' },
                backgroundColor: '#FF4C511A'
              }}
            >
              {t('xoa_tai_khoan') || 'Xóa tài khoản'}
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={6}>
        {/* Left Section - Info cards */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Box display='flex' flexDirection='column' gap={6}>
            {/* Basic Info Card */}
            <Card sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 6 }}>
                <Typography
                  variant='body2'
                  color='text.disabled'
                  sx={{ mb: 4, textTransform: 'uppercase', letterSpacing: '1px' }}
                >
                  {t('thong_tin_co_ban')}
                </Typography>
                <Box display='flex' flexDirection='column' gap={3}>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('ho_va_ten')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.fullName}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('gioi_tinh')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.gender === 'female' ? t('nu') : admin.gender === 'male' ? t('nam') : '-'}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('ngay_sinh')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.birthday ? new Date(admin.birthday).toLocaleDateString('vi-VN') : '-'}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between' gap={4}>
                    <Typography fontWeight={600} variant='body2' color='text.primary' sx={{ whiteSpace: 'nowrap' }}>
                      {t('dia_chi')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'right' }}>
                      {admin.address || '-'}
                    </Typography>
                  </Box>
                </Box>

                <Typography
                  variant='body2'
                  color='text.disabled'
                  sx={{ mt: 8, mb: 4, textTransform: 'uppercase', letterSpacing: '1px' }}
                >
                  {t('lien_he')}
                </Typography>
                <Box display='flex' flexDirection='column' gap={3}>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('so_dien_thoai')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.phoneNumber}
                    </Typography>
                  </Box>
                  <Box display='flex' justifyContent='space-between'>
                    <Typography fontWeight={600} variant='body2' color='text.primary'>
                      {t('email')}:
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {admin.email}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Login Info Card */}
            <Card sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 6 }}>
                <Typography
                  variant='body2'
                  color='text.disabled'
                  sx={{ mb: 4, textTransform: 'uppercase', letterSpacing: '1px' }}
                >
                  {t('thong_tin_dang_nhap')}
                </Typography>
                <Box display='flex' alignItems='center' gap={2} sx={{ mb: 4 }}>
                  <Typography fontWeight={600} variant='body2' color='text.primary'>
                    {t('ten_dang_nhap')}:
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {admin.email}
                  </Typography>
                </Box>
                <Box display='flex' justifyContent='center'>
                  <Button
                    variant='outlined'
                    onClick={() => setOpenResetPassword(true)}
                    sx={{
                      color: '#7367F0',
                      borderColor: '#7367F0',
                      textTransform: 'none',
                      borderRadius: '8px',
                      width: '100%'
                    }}
                    fullWidth
                  >
                    {t('cap_mat_khau_moi')}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Grid>

        {/* Right Section - Login Sessions Table */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ borderRadius: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ p: 6, pb: 0 }}>
              <Typography variant='h6' fontWeight={600} sx={{ mb: 6, color: '#4B465C' }}>
                {t('danh_sach_phien_dang_nhap')}
              </Typography>
            </CardContent>

            <ContentTable
              columns={columns}
              rows={loginSessions}
              loading={loadingSessions}
              renderRow={(row, idx) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    '& .MuiTableCell-root': {
                      py: 2,
                      borderBottom: '1px solid',
                      borderColor: 'divider'
                    },
                    '&:last-child .MuiTableCell-root': { borderBottom: 0 }
                  }}
                >
                  <TableCell align='center'>{page * rowsPerPage + idx + 1}</TableCell>
                  <TableCell padding='none'>
                    <Box sx={{ pl: 5 }}>
                      <Typography variant='body2' color='text.primary' fontWeight={500}>
                        {row.session}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align='right' padding='none'>
                    <Box sx={{ pr: 5 }}>
                      <Typography variant='body2' color='text.secondary'>
                        {row.date}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align='center' padding='none'>
                    <IconButton size='small' onClick={() => handleOpenConfirmTerminal(row.id)}>
                      <i className='tabler-circle-x text-gray-400' />
                    </IconButton>
                  </TableCell>
                </TableRow>
              )}
            />
            <Box sx={{ mt: 'auto', p: 4 }}>
              <ContentPagination
                count={totalSessions}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={newPage => setPage(newPage)}
                onRowsPerPageChange={e => {
                  setRowsPerPage(parseInt(e.target.value, 10))
                  setPage(0)
                }}
              />
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Confirm Termination Session Dialog */}
      <Dialog
        open={openConfirmTerminal}
        onClose={() => setOpenConfirmTerminal(false)}
        maxWidth='xs'
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: 3, p: 4 } }}
      >
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 80,
              height: 80,
              borderRadius: '50%',
              backgroundColor: '#FFF4F4',
              color: '#FF4C51',
              mb: 6
            }}
          >
            <i className='tabler-alert-circle' style={{ fontSize: '3rem' }} />
          </Box>
          <Typography variant='body1' sx={{ color: 'text.secondary', mb: 6, px: 2 }}>
            {t('thong_bao_xoa_phien_dang_nhap', { name: admin?.fullName })}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 3, pb: 4 }}>
          <Button
            variant='contained'
            color='error'
            onClick={handleTerminateSession}
            disabled={terminateMutation.isPending}
            sx={{ minWidth: 120, borderRadius: 2 }}
          >
            {t('xac_nhan')}
          </Button>
          <Button
            variant='tonal'
            color='secondary'
            onClick={() => setOpenConfirmTerminal(false)}
            sx={{ minWidth: 120, borderRadius: 2, backgroundColor: '#f1f1f2' }}
          >
            {t('quay_lai')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Role Dialog */}
      <Dialog
        open={openAssignRole}
        onClose={() => setOpenAssignRole(false)}
        maxWidth='sm'
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: 3, p: 4 } }}
      >
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 600, fontSize: '1.25rem', pb: 2 }}>
          {t('vui_long_chon_vai_tro_de_gan_cho_tai_khoan')}
        </DialogTitle>
        <DialogContent sx={{ mt: 4 }}>
          <FormControl fullWidth>
            <InputLabel id='role-select-label'>{t('vai_tro')}</InputLabel>
            <Select
              labelId='role-select-label'
              id='role-select'
              value={selectedRole}
              label={t('vai_tro')}
              onChange={e => setSelectedRole(e.target.value as Role)}
              sx={{ borderRadius: 2 }}
            >
              <MenuItem value={Role.USER}>{t('user')}</MenuItem>
              <MenuItem value={Role.EDITOR}>{t('editor')}</MenuItem>
              <MenuItem value={Role.ADMIN}>{t('admin')}</MenuItem>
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
              if (admin) {
                assignRoleMutation.mutate(
                  { id: admin.id, roleId: selectedRole },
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
