'use client'

import { useState } from 'react'

import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
  ButtonGroup,
  Menu,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'

import { useTranslations } from 'next-intl'
import { useForm, Controller } from 'react-hook-form'
import { useDialogs } from '@toolpad/core/useDialogs'

import { Link as NextLink } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'

import AdminAccountForm from './_form'

import ContentHeader from '@/components/share/ContentHeader'
import ContentPagination from '@/components/share/ContentPagination'
import type { Column } from '@/components/share/ContentTable'
import ContentTable from '@/components/share/ContentTable'
import CustomTextField from '@core/components/mui/TextField'
import CustomChip from '@core/components/mui/Chip'
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import { useActions } from './action'

import { usePagination } from '@/hooks/common/pagination'
import { useSort } from '@/hooks/common/useSort'

// import { useReportDateRange } from '@/hooks/reports/useDestinationReport'
import {
  useAdminAccounts,
  useBulkCreateAdminAccount,
  useAssignAdminAccountRole
} from '@/hooks/admin-account/admin-account'
import type { AdminAccountDto } from '@/lib/api/services/admin-account/admin-account.service'
import type { AdminAccountListQueryParams } from '@/types/api-pagination'
import ImportExcelDialog from '@/components/share/ImportExcelDialog'
import {
  ADMIN_ACCOUNT_EXCEL_COLUMNS_CONFIG,
  isAdminAccountRowInvalid,
  mapAdminAccountExcelRowToDto,
  type AdminAccountExcelRowData
} from '@/types/excel-import/admin-account-excel.types'
import { useAppActions } from '@/utils/use-app-actions'
import DateTime from '@/utils/date-time'
import { Role, ROLE_CONFIG } from '@/lib/api/utils/enum'

type Row = AdminAccountDto

export default function Page() {
  const t = useTranslations('admin_account')
  const { handleDelete, loading: actionLoading } = useActions()
  const dialogs = useDialogs()
  const { mutateAsync: bulkCreate } = useBulkCreateAdminAccount()
  const assignRoleMutation = useAssignAdminAccountRole()
  const { showNotification } = useAppActions()

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const openMenu = Boolean(anchorEl)
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const { control, watch } = useForm({
    defaultValues: {
      role: 'all' as Role | 'all',
      fromDate: null as Date | null,
      toDate: null as Date | null
    }
  })

  const [roleFilter, fromDate, toDate] = watch(['role', 'fromDate', 'toDate'])
  const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } = usePagination()

  const [permissionDialog, setPermissionDialog] = useState<{ open: boolean; row: Row | null; role: string }>({
    open: false,
    row: null,
    role: ''
  })

  const { order, toggleSort } = useSort('createdAt', 'desc')

  const handleToggleSort = (field: string) => {
    toggleSort(field)
    setPage(0)
  }

  const queryParams: AdminAccountListQueryParams = {
    page: page + 1,
    perPage: rowsPerPage,
    search: debouncedSearchTerm || undefined,
    role: roleFilter === 'all' ? undefined : roleFilter,
    fromDate: fromDate ? fromDate.toISOString().split('T')[0] : undefined,
    toDate: toDate ? toDate.toISOString().split('T')[0] : undefined,
    orderBy: order.field,
    orderDirection: order.direction
  }

  const { data, isFetching: loadingTable, refetch } = useAdminAccounts(queryParams)

  const totalEntries = data?._metadata?.pagination?.total ?? 0
  const responsePage = data?._metadata?.pagination?.page ?? 0
  const tableData = data?.data ?? []

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleOpenCreate = () => {
    handleMenuClose()
    dialogs.open(AdminAccountForm, {
      onSubmit: success => {
        if (success) refetch()
      }
    })
  }

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data.id)

    if (success) {
      refetch()
    }
  }

  const columns: Column[] = [
    { width: 50, align: 'center', label: t('stt') },
    { width: 250, label: t('ho_ten') },
    { width: 300, label: t('email') },
    { width: 150, label: t('so_dien_thoai') },
    {
      width: 180,
      align: 'center',
      label: (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            cursor: 'pointer',
            userSelect: 'none'
          }}
          onClick={() => handleToggleSort('createdAt')}
        >
          <Typography variant='body2' sx={{ fontWeight: 600, color: '#2F2B3DE5' }}>
            {t('ngay_dang_ky').toUpperCase()}
          </Typography>
          <i
            className='tabler-arrows-up-down'
            style={{ fontSize: '1.1rem', color: order.field === 'createdAt' ? '#7367F0' : '#6B7280' }}
          />
        </Box>
      )
    },
    {
      width: 140,
      align: 'center',
      label: (
        <Typography variant='body2' sx={{ fontWeight: 600, color: '#2F2B3DE5' }}>
          {t('vai_tro').toUpperCase()}
        </Typography>
      )
    },
    { width: 140, align: 'right', label: '' }
  ]

  const renderRow = (row: Row, idx: number) => {
    const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1

    return (
      <TableRow key={row.id} hover sx={{ height: 50 }}>
        <TableCell align='center' padding='none'>
          {globalIndex}
        </TableCell>
        <TableCell padding='none'>
          <Typography color='text.primary' variant='body1'>
            {row.fullName}
          </Typography>
        </TableCell>
        <TableCell padding='none'>
          <Typography variant='body2' color='text.secondary'>
            {row.email}
          </Typography>
        </TableCell>
        <TableCell padding='none'>
          <Typography variant='body2' color='text.secondary'>
            {row.phoneNumber}
          </Typography>
        </TableCell>
        <TableCell align='center' padding='none'>
          <Typography variant='body2' color='text.secondary'>
            {DateTime.format(row.createdAt)}
          </Typography>
        </TableCell>
        <TableCell align='center' padding='none'>
          <CustomChip
            round='true'
            variant='tonal'
            size='small'
            color={ROLE_CONFIG[row.role].color}
            label={t(ROLE_CONFIG[row.role].label as any)}
            sx={{ fontWeight: 500, textTransform: 'capitalize' }}
          />
        </TableCell>
        <TableCell align='right' padding='none'>
          <Box display='flex' gap={1} justifyContent='flex-end'>
            <Tooltip placement='top' title={t('xem_chi_tiet' as any)}>
              <IconButton component={NextLink} href={ROUTES.ADMIN_ACCOUNTS.DETAIL(row.id)}>
                <i className='tabler-eye' />
              </IconButton>
            </Tooltip>
            <Tooltip placement='top' title={t('phan_quyen' as any)}>
              <IconButton
                onClick={() => {
                  setPermissionDialog({
                    open: true,
                    row,
                    role: row.role || Role.USER
                  })
                }}
              >
                <i className='tabler-user' />
              </IconButton>
            </Tooltip>
            <Tooltip placement='top' title={t('xoa' as any)}>
              <IconButton onClick={() => handleDeleteItem(row)} loading={actionLoading.deleting}>
                <i className='tabler-trash' />
              </IconButton>
            </Tooltip>
          </Box>
        </TableCell>
      </TableRow>
    )
  }

  const headerLeft = (
    <Box
      display='flex'
      gap={4}
      sx={{
        flexDirection: { xs: 'column', md: 'row' },
        width: { xs: '100%', md: 'auto' },
        alignItems: 'center'
      }}
    >
      <CustomTextField
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position='start'>
                <i className='tabler-search text-gray-400' style={{ fontSize: '1.25rem' }} />
              </InputAdornment>
            )
          }
        }}
        placeholder={t('tim_kiem' as any)}
        sx={{ minWidth: 280, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        value={searchTerm}
        onChange={e => {
          setSearchTerm(e.target.value)
          setPage(0)
        }}
      />

      <Controller
        name='role'
        control={control}
        render={({ field }) => (
          <CustomTextField
            select
            {...field}
            sx={{ minWidth: 180, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='tabler-user-cog text-gray-400' />
                  </InputAdornment>
                )
              },
              select: {
                IconComponent: () => (
                  <i className='tabler-chevron-down mr-2' style={{ fontSize: '1.2rem', color: '#666' }} />
                )
              }
            }}
          >
            <MenuItem value='all'>{t('tat_ca_vai_tro')}</MenuItem>
            <MenuItem value={Role.ADMIN}>{t(Role.ADMIN)}</MenuItem>
            <MenuItem value={Role.EDITOR}>{t(Role.EDITOR)}</MenuItem>
            {/* <MenuItem value={Role.USER}>{t(Role.USER)}</MenuItem> */}
          </CustomTextField>
        )}
      />

      <Controller
        name='fromDate'
        control={control}
        render={({ field }) => (
          <AppReactDatepicker
            selected={field.value}
            onChange={(date: Date | null) => {
              field.onChange(date)
              setPage(0)
            }}
            showMonthYearPicker
            dateFormat='MM/yyyy'
            placeholderText={t('filter_from_date' as any)}
            customInput={
              <CustomTextField
                sx={{
                  width: { xs: '100%', md: 150 },
                  '& .MuiOutlinedInput-root': { borderRadius: 2 }
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position='start'>
                        <i className='tabler-calendar' />
                      </InputAdornment>
                    )
                  }
                }}
              />
            }
          />
        )}
      />

      <Controller
        name='toDate'
        control={control}
        render={({ field }) => (
          <AppReactDatepicker
            selected={field.value}
            onChange={(date: Date | null) => {
              field.onChange(date)
              setPage(0)
            }}
            showMonthYearPicker
            dateFormat='MM/yyyy'
            minDate={fromDate ?? undefined}
            placeholderText={t('filter_to_date' as any)}
            customInput={
              <CustomTextField
                sx={{
                  width: { xs: '100%', md: 150 },
                  '& .MuiOutlinedInput-root': { borderRadius: 2 }
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position='start'>
                        <i className='tabler-calendar' />
                      </InputAdornment>
                    )
                  }
                }}
              />
            }
          />
        )}
      />
    </Box>
  )

  const headerRight = (
    <Box display='flex' alignItems='center'>
      <ButtonGroup variant='contained' color='primary' sx={{ height: 40, borderRadius: 2 }}>
        <Button
          startIcon={<i className='tabler-plus' />}
          sx={{ px: 4, textTransform: 'none', fontWeight: 500 }}
          onClick={handleOpenCreate}
        >
          {t('tao_ho_so_moi')}
        </Button>
        <Button size='small' sx={{ minWidth: 40, p: 0 }} onClick={handleMenuClick}>
          <i className='tabler-chevron-down' />
        </Button>
      </ButtonGroup>
      <Menu
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        sx={{
          '& .MuiPaper-root': {
            borderRadius: 2,
            mt: 1,
            minWidth: 180,
            boxShadow: '0px 4px 18px 0px rgba(15, 20, 34, 0.1)'
          }
        }}
      >
        <MenuItem
          onClick={() => {
            handleMenuClose()
            setImportDialogOpen(true)
          }}
          sx={{ gap: 2 }}
        >
          <i className='tabler-file-import' style={{ fontSize: '1.25rem', color: '#7367F0' }} />
          <Typography color='primary.main'>{t('nhap_bang_excel')}</Typography>
        </MenuItem>
        <MenuItem onClick={handleOpenCreate} sx={{ gap: 2 }}>
          <i className='tabler-file-plus' style={{ fontSize: '1.25rem' }} />
          <Typography>{t('tao_ho_so_moi')}</Typography>
        </MenuItem>
      </Menu>
    </Box>
  )

  const handleImportAdminAccounts = async (validRows: AdminAccountExcelRowData[]) => {
    const dtoList = validRows.map(mapAdminAccountExcelRowToDto)

    await bulkCreate(dtoList)
    refetch()
    showNotification({
      title: t('thanh_cong'),
      message: t('nhap_thanh_cong', { count: dtoList.length })
    })
  }

  return (
    <>
      <Box display='flex' flexDirection='column' gap={6} flex={1}>
        <Box display='flex' alignItems='center' gap={1}>
          <Typography variant='body2' color='text.secondary'>
            {t('quan_ly_danh_muc')}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            /
          </Typography>
          <Typography variant='body2' fontWeight={700} color='text.primary'>
            {t('danh_sach_tai_khoan')}
          </Typography>
        </Box>

        <Paper className='flex flex-col flex-1 p-0 common-paper' elevation={0}>
          <Box p={6} pb={0}>
            <ContentHeader title={t('danh_sach_tai_khoan')} left={headerLeft} right={headerRight} />
          </Box>
          <Box flex={1} display='flex' flexDirection='column'>
            <ContentTable
              columns={columns}
              rows={tableData ?? []}
              loading={loadingTable}
              renderRow={renderRow}
              emptyText={t('chua_co_du_lieu')}
              calcheight={400}
            />
            <ContentPagination
              page={page}
              rowsPerPage={rowsPerPage}
              count={totalEntries}
              onPageChange={newPage => setPage(newPage)}
              onRowsPerPageChange={e => {
                setRowsPerPage(parseInt(e.target.value, 10))
                setPage(0)
              }}
            />
          </Box>
        </Paper>
      </Box>

      <ImportExcelDialog<AdminAccountExcelRowData>
        open={importDialogOpen}
        onClose={() => setImportDialogOpen(false)}
        title={t('nhap_bang_excel')}
        description={t('vui_long_nhap_ho_so_bang_excel')}
        columns={ADMIN_ACCOUNT_EXCEL_COLUMNS_CONFIG}
        onImport={handleImportAdminAccounts}
        isRowInvalid={isAdminAccountRowInvalid}
      />

      <Dialog
        open={permissionDialog.open}
        onClose={() => setPermissionDialog(prev => ({ ...prev, open: false }))}
        maxWidth='sm'
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: 3, p: 4 } }}
      >
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 600, fontSize: '1.25rem', pb: 2 }}>
          {t('vui_long_chon_vai_tro_de_gan_cho_tai_khoan')}
        </DialogTitle>
        <DialogContent sx={{ mt: 4 }}>
          <CustomTextField
            select
            fullWidth
            value={permissionDialog.role}
            onChange={e => setPermissionDialog(prev => ({ ...prev, role: e.target.value as Role }))}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          >
            <MenuItem value={Role.USER}>
              <Box display='flex' alignItems='center' gap={2}>
                <i className='tabler-user' style={{ fontSize: '1.25rem', color: '#28C76F' }} />
                {t(Role.USER as any)}
              </Box>
            </MenuItem>
            <MenuItem value={Role.EDITOR}>
              <Box display='flex' alignItems='center' gap={2}>
                <i className='tabler-edit' style={{ fontSize: '1.25rem', color: '#00CFE8' }} />
                {t(Role.EDITOR as any)}
              </Box>
            </MenuItem>
            <MenuItem value={Role.ADMIN}>
              <Box display='flex' alignItems='center' gap={2}>
                <i className='tabler-shield-check' style={{ fontSize: '1.25rem', color: '#7367F0' }} />
                {t(Role.ADMIN as any)}
              </Box>
            </MenuItem>
          </CustomTextField>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 3, pb: 4, mt: 4 }}>
          <Button
            id='btn-confirm-assign-role'
            variant='contained'
            color='primary'
            disabled={assignRoleMutation.isPending}
            onClick={() => {
              if (permissionDialog.row) {
                assignRoleMutation.mutate(
                  { id: permissionDialog.row.id, roleId: permissionDialog.role },
                  {
                    onSuccess: () => {
                      showNotification({ message: t('thanh_cong'), severity: 'success' })
                      setPermissionDialog(prev => ({ ...prev, open: false }))
                      refetch()
                    },
                    onError: () => {
                      showNotification({ message: t('loi_thuc_hien'), severity: 'error' })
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
            onClick={() => setPermissionDialog(prev => ({ ...prev, open: false }))}
            sx={{ minWidth: 120, borderRadius: 2, px: 6, backgroundColor: '#f1f1f2' }}
          >
            {t('quay_lai')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
