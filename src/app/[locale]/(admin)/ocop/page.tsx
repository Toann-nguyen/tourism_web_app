'use client'

import { useEffect, useMemo, useState } from 'react'

import {
  Box,
  Button,
  ButtonGroup,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Paper,
  Switch,
  TableCell,
  TableRow,
  Tooltip,
  Typography
} from '@mui/material'

import { useTranslations } from 'next-intl'

import ContentHeader from '@/components/share/ContentHeader'
import ContentPagination from '@/components/share/ContentPagination'
import type { Column } from '@/components/share/ContentTable'
import ContentTable from '@/components/share/ContentTable'
import CustomTextField from '@core/components/mui/TextField'
import { useActions } from './action'

import ChipStatus from '@/components/share/ChipStatus'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useOcops, useBulkCreateOcop } from '@/hooks/ocop/ocop'
import type { OcopDto, OcopListQueryParams } from '@/lib/api/services/ocop/ocop.service'
import DateTime from '@/utils/date-time'
import { Link as NextLink } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import ImportExcelDialog from '@/components/share/ImportExcelDialog'
import {
  OCOP_EXCEL_COLUMNS_CONFIG,
  isOcopRowInvalid,
  mapOcopExcelRowToDto,
  type OcopExcelRowData
} from '@/types/excel-import/ocop-excel.types'
import { useAppActions } from '@/utils/use-app-actions'

type Row = OcopDto

export default function Page() {
  const { handleDelete, handleSuspend, handleActivate, loading: actionLoading } = useActions()

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const openMenu = Boolean(anchorEl)
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const { mutateAsync: bulkCreate } = useBulkCreateOcop()
  const { showNotification } = useAppActions()
  const [isMounted, setIsMounted] = useState(false)

  const [statsData, setStatsData] = useState({
    total: 0,
    totalActive: 0,
    totalInactive: 0
  })

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } = usePagination()

  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'draft' | 'all'>('all')

  const params: OcopListQueryParams = {
    page: page + 1,
    perPage: rowsPerPage,
    search: debouncedSearchTerm || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter
  }

  const { data, isFetching: loadingTable, refetch } = useOcops(params)

  const totalEntries = data?._metadata?.pagination?.total ?? 0
  const responsePage = data?._metadata?.pagination?.page ?? 0
  const tableData = data?.data ?? []

  useEffect(() => {
    setIsMounted(true)

    if (typeof window === 'undefined') return

    try {
      const stored = sessionStorage.getItem('ocops')

      if (!stored) return

      const allData: OcopDto[] = JSON.parse(stored)

      setStatsData({
        total: allData.length,
        totalActive: allData.filter(item => item.status === 'active').length,
        totalInactive: allData.filter(item => item.status === 'inactive').length
      })
    } catch (error) {
      console.error(error)
    }
  }, [data])

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data.id)

    if (success) {
      refetch()
    }
  }

  const handleToggleItemStatus = async (data: Row) => {
    const isActive = data.status === 'active'

    let success = false

    if (isActive) {
      success = await handleSuspend(data.id)
    } else {
      success = await handleActivate(data.id)
    }

    if (success) {
      refetch()
    }
  }

  const t = useTranslations('ocop')

  const stats = useMemo(() => {
    return [
      {
        value: statsData.total,
        label: t('tong_so'),
        iconBg: '#F3F4F6',
        iconColor: 'text-gray-900',
        icon: 'tabler-shopping-bag',
        showDivider: true
      },
      {
        value: statsData.totalActive,
        label: t('dang_hoat_dong'),
        iconBg: '#D1FAE5',
        iconColor: 'text-green-600',
        icon: 'tabler-circle-check'
      },
      {
        value: statsData.totalInactive,
        label: t('tam_dung'),
        iconBg: '#FEE2E2',
        iconColor: 'text-red-600',
        icon: 'tabler-ban'
      }
    ]
  }, [statsData, t])

  const columns: Column[] = [
    { width: 60, align: 'center', label: t('stt') },
    { width: 250, label: t('ten_san_pham') },
    { width: 200, label: t('dia_chi') },
    { width: 220, label: 'Email' },
    { width: 140, label: t('so_dien_thoai') },
    { width: 140, align: 'center', label: t('ngay_tao') },
    { width: 140, align: 'center', label: t('trang_thai') },
    { width: 140, align: 'right', label: '' }
  ]

  const renderRow = (row: Row, idx: number) => {
    const isActive = row.status === 'active'
    const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1

    return (
      <TableRow key={row.id} hover sx={{ height: 50 }}>
        <TableCell align='center' padding='none'>
          {globalIndex}
        </TableCell>
        <TableCell padding='none'>
          <Tooltip placement='top' title={row.name}>
            <Typography className='w-[250px] truncate' color='text.primary' variant='body1'>
              {row.name}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell padding='none'>
          <Tooltip placement='top' title={row.address}>
            <Typography className='w-[250px] truncate' variant='body2' color='text.secondary'>
              {row.address || '-'}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell padding='none'>
          <Typography className='w-[250px] truncate' variant='body2' color='text.secondary'>
            {row.email || '-'}
          </Typography>
        </TableCell>
        <TableCell padding='none'>
          <Typography variant='body2' color='text.secondary'>
            {row.phoneNumber || '-'}
          </Typography>
        </TableCell>
        <TableCell align='center' padding='none'>
          {DateTime.format(row.createdAt)}
        </TableCell>
        <TableCell align='center' padding='none'>
          <ChipStatus status={row.status} />
        </TableCell>
        <TableCell align='right' padding='none'>
          <Box display='flex' gap={1} justifyContent='flex-end'>
            <Tooltip placement='top' title={isActive ? t('khoa') : t('mo_khoa')}>
              <Switch
                checked={isActive}
                onChange={() => handleToggleItemStatus(row)}
                disabled={actionLoading.activating || actionLoading.suspending}
              />
            </Tooltip>
            {/* <Tooltip placement="top" title={t('xem_chi_tiet')}>
                            <IconButton component={NextLink} href={ROUTES.CATEGORY.OCOP.DETAIL(row.id)}>
                                <i className="tabler-eye" />
                            </IconButton>
                        </Tooltip> */}
            <Tooltip placement='top' title={t('sua')}>
              <IconButton component={NextLink} href={ROUTES.CATEGORY.OCOP.EDIT(row.id)}>
                <i className='tabler-edit' />
              </IconButton>
            </Tooltip>
            <Tooltip placement='top' title={t('xoa')}>
              <IconButton onClick={() => handleDeleteItem(row)} loading={actionLoading.deleting}>
                <i className='tabler-trash' />
              </IconButton>
            </Tooltip>
          </Box>
        </TableCell>
      </TableRow>
    )
  }

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setPage(0)
  }

  const handleStatusFilterChange = (value: 'active' | 'inactive' | 'draft' | 'all') => {
    setStatusFilter(value)
    setPage(0)
  }

  const handleImportOcop = async (validRows: OcopExcelRowData[]) => {
    const dtoList = validRows.map(mapOcopExcelRowToDto)

    await bulkCreate(dtoList)
    refetch()
    showNotification({
      title: t('thanh_cong'),
      message: t('da_nhap_x_san_pham_thanh_cong', { count: dtoList.length })
    })
  }

  const headerLeft = (
    <Box
      display='flex'
      gap={2}
      sx={{
        flexDirection: { xs: 'column', md: 'row' },
        width: { xs: '100%', md: 'auto' }
      }}
    >
      <CustomTextField
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position='start'>
                <i className='tabler-search' />
              </InputAdornment>
            )
          }
        }}
        placeholder={t('tim_kiem')}
        sx={{ minWidth: 240 }}
        value={searchTerm}
        onChange={e => handleSearch(e.target.value)}
      />
      <CustomTextField
        select
        value={statusFilter}
        onChange={e => handleStatusFilterChange(e.target.value as 'active' | 'inactive' | 'draft' | 'all')}
        sx={{ minWidth: 150 }}
      >
        <MenuItem value='all'>{t('tat_ca_trang_thai')}</MenuItem>
        <MenuItem value='active'>{t('hoat_dong')}</MenuItem>
        <MenuItem value='draft'>{t('luu_nhap')}</MenuItem>
        <MenuItem value='inactive'>{t('tam_dung')}</MenuItem>
      </CustomTextField>
    </Box>
  )

  const headerRight = (
    <Box display='flex' alignItems='center'>
      <ButtonGroup variant='contained' color='primary' sx={{ height: 40, borderRadius: 2 }}>
        <Button
          component={NextLink}
          href={ROUTES.CATEGORY.OCOP.CREATE}
          startIcon={<i className='tabler-plus' />}
          sx={{ px: 4, textTransform: 'none', fontWeight: 500 }}
        >
          {t('them_moi')}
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
        <MenuItem component={NextLink} href={ROUTES.CATEGORY.OCOP.CREATE} onClick={handleMenuClose} sx={{ gap: 2 }}>
          <i className='tabler-file-plus' style={{ fontSize: '1.25rem' }} />
          <Typography>{t('them_moi')}</Typography>
        </MenuItem>
      </Menu>
    </Box>
  )

  if (!isMounted) {
    return null
  }

  return (
    <Box display='flex' flexDirection='column' gap={6} flex={1}>
      <Box display='flex' alignItems='center' gap={1}>
        <Typography variant='body2' color='text.secondary'>
          {t('quan_ly_danh_muc')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('san_pham_ocop')}
        </Typography>
      </Box>

      <Box>
        <Box className='hidden xl:block'>
          <StatsSummary stats={stats} />
        </Box>
        <Box className='grid grid-cols-1 md:grid-cols-2 gap-4 xl:hidden'>
          {stats.map((stat, index) => (
            <StatsSummary key={index} stats={[{ ...stat, showDivider: false }]} />
          ))}
        </Box>
      </Box>

      <Paper className='flex flex-col flex-1 p-0 common-paper' elevation={0}>
        <Box p={6} pb={0}>
          <ContentHeader title={t('danh_sach_san_pham')} left={headerLeft} right={headerRight} />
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

      <ImportExcelDialog<OcopExcelRowData>
        open={importDialogOpen}
        onClose={() => setImportDialogOpen(false)}
        title={t('nhap_bang_excel')}
        description={t('nhap_bang_excel_mo_ta')}
        columns={OCOP_EXCEL_COLUMNS_CONFIG}
        onImport={handleImportOcop}
        isRowInvalid={isOcopRowInvalid}
      />
    </Box>
  )
}
