'use client'

import { useEffect, useMemo, useState } from 'react'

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
import { useActions } from './action'

import ChipStatus from '@/components/share/ChipStatus'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useAccommodations, useBulkCreateAccommodation } from '@/hooks/category/accommodation/accommodation'
import type {
  AccommodationDto,
  AccommodationListQueryParams
} from '@/lib/api/services/category/accommodation/accommodation.service'
import DateTime from '@/utils/date-time'
import { Link as NextLink } from '@/i18n/navigation'
import { ROUTES } from '@/constants/routes'
import ImportExcelDialog from '@/components/share/ImportExcelDialog'
import {
  ACCOMMODATION_EXCEL_COLUMNS_CONFIG,
  isAccommodationRowInvalid,
  mapAccommodationExcelRowToDto,
  type AccommodationExcelRowData
} from '@/types/excel-import/accommodation-excel.types'
import { useAppActions } from '@/utils/use-app-actions'
import { Status } from '@/lib/api/utils/enum'

type Row = AccommodationDto

export default function Page() {
  const { handleDelete, handleSuspend, handleActivate, loading: actionLoading } = useActions()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const openMenu = Boolean(anchorEl)
  const [importDialogOpen, setImportDialogOpen] = useState(false)

  const { mutateAsync: bulkCreate } = useBulkCreateAccommodation()
  const { showNotification } = useAppActions()

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } = usePagination()

  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all')

  const params: AccommodationListQueryParams = {
    page: page + 1,
    perPage: rowsPerPage,
    search: debouncedSearchTerm || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter
  }

  const { data, isFetching: loadingTable, refetch } = useAccommodations(params)

  const [statsFromStorage, setStatsFromStorage] = useState<{
    total: number
    totalActive: number
    totalInactive: number
  } | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    try {
      const stored = sessionStorage.getItem('accommodations')

      if (!stored) {
        setStatsFromStorage({ total: 0, totalActive: 0, totalInactive: 0 })

        return
      }

      const allData: AccommodationDto[] = JSON.parse(stored)

      setStatsFromStorage({
        total: allData.length,
        totalActive: allData.filter(item => item.status === Status.ACTIVE).length,
        totalInactive: allData.filter(item => item.status === Status.INACTIVE).length
      })
    } catch (error) {
      setStatsFromStorage({ total: 0, totalActive: 0, totalInactive: 0 })
    }
  }, [data])

  const totalEntries = data?._metadata?.pagination?.total ?? 0
  const responsePage = data?._metadata?.pagination?.page ?? 0
  const tableData = data?.data ?? []

  const statsData = useMemo(() => {
    if (statsFromStorage === null) {
      return { total: 0, totalActive: 0, totalInactive: 0 }
    }

    return statsFromStorage
  }, [statsFromStorage])

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data.id)

    if (success) {
      refetch()
    }
  }

  const handleToggleItemStatus = async (data: Row) => {
    const isActive = data.status === Status.ACTIVE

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

  const t = useTranslations('accommodations')

  const stats = useMemo(() => {
    return [
      {
        value: statsData.total,
        label: t('dia_diem_luu_tru'),
        iconBg: '#F3F4F6',
        iconColor: 'text-gray-900',
        icon: 'tabler-building',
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
    { width: 260, label: t('dia_diem_luu_tru') },
    { width: 200, label: t('dia_chi') },

    { width: 180, align: 'center', label: t('ngay_dang') },
    { width: 160, align: 'center', label: t('trang_thai') },
    { width: 140, align: 'center', label: '' }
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
          <Tooltip placement='top' title={row.name}>
            <Typography className='w-[220px] truncate' color='text.primary' variant='body1'>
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
        <TableCell align='center' padding='none'>
          {DateTime.format(row.createdAt)}
        </TableCell>
        <TableCell align='center' padding='none'>
          <ChipStatus status={row.status} />
        </TableCell>
        <TableCell align='right' padding='none'>
          <Box display='flex' gap={1} justifyContent='center' alignItems='center'>
            <Tooltip placement='top' title={isActive ? t('khoa') : t('mo_khoa')}>
              <Switch
                checked={isActive}
                onChange={() => handleToggleItemStatus(row)}
                disabled={actionLoading.activating || actionLoading.suspending || row.status === 'draft'}
              />
            </Tooltip>

            <RowActionMenu
              viewHref={ROUTES.CATEGORY.ACCOMMODATION.VIEW(row.id)}
              editHref={ROUTES.CATEGORY.ACCOMMODATION.EDIT(row.id)}
              onDelete={() => handleDeleteItem(row)}
            />
          </Box>
        </TableCell>
      </TableRow>
    )
  }

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setPage(0)
  }

  const handleStatusFilterChange = (value: Status | 'all') => {
    setStatusFilter(value)
    setPage(0)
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
        sx={{ minWidth: 300 }}
        value={searchTerm}
        onChange={e => handleSearch(e.target.value)}
      />
      <CustomTextField
        select
        value={statusFilter}
        onChange={e => handleStatusFilterChange(e.target.value as Status | 'all')}
        sx={{ minWidth: 160 }}
      >
        <MenuItem value='all'>{t('tat_ca_trang_thai')}</MenuItem>
        <MenuItem value={Status.ACTIVE}>{t('hoat_dong')}</MenuItem>
        <MenuItem value={Status.INACTIVE}>{t('tam_dung')}</MenuItem>
        <MenuItem value={Status.DRAFT}>{t('luu_nhap')}</MenuItem>
      </CustomTextField>
    </Box>
  )

  const headerRight = (
    <Box display='flex' alignItems='center'>
      <ButtonGroup variant='contained' color='primary' sx={{ height: 40, borderRadius: 2 }}>
        <Button
          component={NextLink}
          href={ROUTES.CATEGORY.ACCOMMODATION.CREATE}
          startIcon={<i className='tabler-plus' />}
          sx={{ px: 4, textTransform: 'none', fontWeight: 500 }}
        >
          {t('them')}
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
          href={ROUTES.CATEGORY.ACCOMMODATION.CREATE}
          onClick={handleMenuClose}
          sx={{ gap: 2 }}
        >
          <i className='tabler-file-plus' style={{ fontSize: '1.25rem' }} />
          <Typography>{t('them')}</Typography>
        </MenuItem>
      </Menu>
    </Box>
  )

  const handleImportAccommodation = async (validRows: AccommodationExcelRowData[]) => {
    const dtoList = validRows.map(mapAccommodationExcelRowToDto)

    await bulkCreate(dtoList)
    refetch()
    showNotification({
      title: t('thanh_cong'),
      message: t('da_nhap_x_dia_diem_luu_tru_thanh_cong', { count: dtoList.length })
    })
  }

  return (
    <Box display='flex' flexDirection='column' gap={6} flex={1}>
      <Box display='flex' alignItems='center' gap={1}>
        <Typography
          component={NextLink}
          href={ROUTES.CATEGORY.ACCOMMODATION.LIST}
          variant='body1'
          sx={{ color: 'primary.main', textDecoration: 'none' }}
        >
          {t('quan_ly_danh_muc')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('danh_sach_dia_diem_luu_tru')}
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
          <ContentHeader title={t('danh_sach_dia_diem_luu_tru')} left={headerLeft} right={headerRight} />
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

      <ImportExcelDialog<AccommodationExcelRowData>
        open={importDialogOpen}
        onClose={() => setImportDialogOpen(false)}
        title={t('nhap_bang_excel_title')}
        description={t('nhap_bang_excel_description')}
        columns={ACCOMMODATION_EXCEL_COLUMNS_CONFIG}
        onImport={handleImportAccommodation}
        isRowInvalid={isAccommodationRowInvalid}
      />
    </Box>
  )
}
