'use client'

import { useMemo, useState } from 'react'

import {
  Box,
  Button,
  ButtonGroup,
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
import RowActionMenu from '@/components/share/RowActionMenu'
import ChipStatus from '@/components/share/ChipStatus'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useRestaurants, useBulkCreateRestaurant } from '@/hooks/category/restaurant/restaurant'
import type {
  RestaurantDto,
  RestaurantListQueryParams
} from '@/lib/api/services/category/restaurant/restaurant.service'
import DateTime from '@/utils/date-time'
import { Link as NextLink } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import ImportExcelDialog from '@/components/share/ImportExcelDialog'
import {
  RESTAURANT_EXCEL_COLUMNS_CONFIG,
  isRestaurantRowInvalid,
  mapRestaurantExcelRowToDto,
  type RestaurantExcelRowData
} from '@/types/excel-import/restaurant-excel.types'
import { useAppActions } from '@/utils/use-app-actions'

import { useActions } from './action'
import { Status } from '@/lib/api/utils/enum'

type Row = RestaurantDto

export default function Page() {
  const { handleDelete, handleSuspend, handleActivate, loading: actionLoading } = useActions()

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const openMenu = Boolean(anchorEl)
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const { mutateAsync: bulkCreate } = useBulkCreateRestaurant()
  const { showNotification } = useAppActions()

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } = usePagination()

  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all')

  const params: RestaurantListQueryParams = {
    page: page + 1,
    perPage: rowsPerPage,
    search: debouncedSearchTerm || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter
  }

  const { data, isFetching: loadingTable, refetch } = useRestaurants(params)

  const totalEntries = data?._metadata?.pagination?.total ?? 0
  const responsePage = data?._metadata?.pagination?.page ?? 1
  const tableData = useMemo(() => data?.data ?? [], [data?.data])

  // Mock stats
  const statsData = useMemo(() => {
    return {
      total: totalEntries,
      totalNew: 0,
      totalActive: tableData.filter(item => item.status === Status.ACTIVE).length,
      totalInactive: tableData.filter(item => item.status === Status.INACTIVE).length
    }
  }, [totalEntries, tableData])

  const handleDeleteItem = async (row: Row) => {
    const success = await handleDelete(row.id)

    if (success) {
      refetch()
    }
  }

  const handleToggleItemStatus = async (row: Row) => {
    const isActive = row.status === Status.ACTIVE

    let success = false

    if (isActive) {
      success = await handleSuspend(row.id)
    } else {
      success = await handleActivate(row.id)
    }

    if (success) {
      refetch()
    }
  }

  const t = useTranslations('restaurants')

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
        value: statsData.totalNew,
        label: t('moi_30_ngay_gan_nhat'),
        iconBg: '#DBEAFF',
        iconColor: 'text-blue-600',
        icon: 'tabler-clock-hour-4'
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
    { width: 250, label: t('ten_nha_hang') },
    { width: 200, label: t('dia_chi') },
    { width: 140, label: t('so_dien_thoai') },
    { width: 140, align: 'center', label: t('ngay_tao') },
    { width: 140, align: 'center', label: t('trang_thai') },
    { width: 140, align: 'right', label: '' }
  ]

  const renderRow = (row: Row, idx: number) => {
    const isActive = row.status === Status.ACTIVE
    const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1

    return (
      <TableRow key={row.id} hover sx={{ height: 50 }}>
        <TableCell align='center' padding='none'>
          {globalIndex}
        </TableCell>
        <TableCell padding='none'>
          <Tooltip title={row.name} placement='top'>
            <Typography color='text.primary' variant='body1' className='w-[250px] truncate'>
              {row.name}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell padding='none'>
          <Tooltip title={row.address || '-'} placement='top'>
            <Typography variant='body2' color='text.secondary' className='w-[200px] truncate'>
              {row.address || '-'}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell padding='none'>
          <Tooltip title={row.phoneNumber || '-'} placement='top'>
            <Typography variant='body2' color='text.secondary' className='w-[140px] truncate'>
              {row.phoneNumber || '-'}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell align='center' padding='none'>
          <Typography variant='body2'>{row.createdAt ? DateTime.format(row.createdAt) : '-'}</Typography>
        </TableCell>
        <TableCell align='center' padding='none'>
          <ChipStatus status={row.status} />
        </TableCell>
        <TableCell align='right' padding='none'>
          <Box display='flex' gap={1} justifyContent='flex-end' alignItems='center'>
            <Tooltip placement='top' title={isActive ? t('khoa') : t('mo_khoa')}>
              <Switch
                checked={isActive}
                onChange={() => handleToggleItemStatus(row)}
                disabled={actionLoading.activating || actionLoading.suspending}
              />
            </Tooltip>

            <RowActionMenu
              viewHref={ROUTES.CATEGORY.RESTAURANT.VIEW(row.id)}
              editHref={ROUTES.CATEGORY.RESTAURANT.EDIT(row.id)}
              onDelete={() => handleDeleteItem(row)}
            />
          </Box>
        </TableCell>
      </TableRow>
    )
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
        onChange={e => {
          setSearchTerm(e.target.value)
          setPage(0)
        }}
      />
      <CustomTextField
        select
        value={statusFilter}
        onChange={e => {
          setStatusFilter(e.target.value as any)
          setPage(0)
        }}
        sx={{ minWidth: 150 }}
      >
        <MenuItem value='all'>{t('tat_ca_trang_thai')}</MenuItem>
        <MenuItem value={Status.ACTIVE}>{t('hoat_dong')}</MenuItem>
        <MenuItem value={Status.INACTIVE}>{t('tam_dung')}</MenuItem>
      </CustomTextField>
    </Box>
  )

  const handleImportRestaurant = async (validRows: RestaurantExcelRowData[]) => {
    const dtoList = validRows.map(mapRestaurantExcelRowToDto)

    await bulkCreate(dtoList)
    refetch()
    showNotification({
      title: t('thanh_cong'),
      message: t('da_nhap_x_nha_hang_thanh_cong', { count: dtoList.length })
    })
  }

  const headerRight = (
    <Box display='flex' alignItems='center'>
      <ButtonGroup variant='contained' color='primary' sx={{ height: 40, borderRadius: 2 }}>
        <Button
          component={NextLink}
          href={ROUTES.CATEGORY.RESTAURANT.CREATE}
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
        <MenuItem
          component={NextLink}
          href={ROUTES.CATEGORY.RESTAURANT.CREATE}
          onClick={handleMenuClose}
          sx={{ gap: 2 }}
        >
          <i className='tabler-file-plus' style={{ fontSize: '1.25rem' }} />
          <Typography>{t('them_moi')}</Typography>
        </MenuItem>
      </Menu>
    </Box>
  )

  return (
    <Box display='flex' flexDirection='column' gap={4} flex={1}>
      <Box display='flex' alignItems='center' gap={1}>
        <Typography variant='body2' color='text.secondary'>
          {t('quan_ly_danh_muc')}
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
          {t('nha_hang_quan_an')}
        </Typography>
      </Box>

      <Box display='flex' flexDirection='column' gap={6} flex={1}>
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
            <ContentHeader title={t('danh_sach_nha_hang')} left={headerLeft} right={headerRight} />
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

      <ImportExcelDialog<RestaurantExcelRowData>
        open={importDialogOpen}
        onClose={() => setImportDialogOpen(false)}
        title={t('nhap_bang_excel')}
        description={t('nhap_bang_excel_mo_ta')}
        columns={RESTAURANT_EXCEL_COLUMNS_CONFIG}
        onImport={handleImportRestaurant}
        isRowInvalid={isRestaurantRowInvalid}
      />
    </Box>
  )
}
