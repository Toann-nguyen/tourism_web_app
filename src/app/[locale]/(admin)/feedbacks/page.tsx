'use client'

import { useMemo, useState } from 'react'

import {
  Box,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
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
import { FeedbacksStatus } from '@/lib/api/utils/enum'
import { useActions } from './action'

import ChipStatus from '@/components/share/ChipStatus'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useFeedbacks } from '@/hooks/feedback/feedback'
import type { FeedbackDto, FeedbackListQueryParams } from '@/lib/api/services/feedback/feedback.service'
import DateTime from '@/utils/date-time'
import { ROUTES } from '@/constants/routes'
import { Link as NextLink } from '@/i18n/navigation'

type Row = FeedbackDto

const feedbackTypeOptions = [
  { value: 'gop-y', label: 'Góp ý' },
  { value: 'he-thong', label: 'Hệ thống' },
  { value: 'tai-khoan', label: 'Tài khoản' },
  { value: 'ky-thuat', label: 'Kỹ thuật' },
  { value: 'du-lich', label: 'Trải nghiệm du lịch' },
  { value: 'khac', label: 'Khác' }
]

export default function Page() {
  const { handleDelete } = useActions()

  const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } = usePagination()

  const [statusFilter, setStatusFilter] = useState<FeedbacksStatus | 'all'>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const params: FeedbackListQueryParams = {
    page: page + 1,
    perPage: rowsPerPage,
    search: debouncedSearchTerm || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter,
    type: typeFilter === 'all' ? undefined : typeFilter
  }

  const { data, isFetching: loadingTable, refetch } = useFeedbacks(params)

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data.id)

    if (success) {
      refetch()
    }
  }

  const totalEntries = data?._metadata?.pagination?.total ?? 0
  const responsePage = data?._metadata?.pagination?.page ?? 0
  const tableData = data?.data ?? []

  const statsData = useMemo(() => {
    if (typeof window === 'undefined') {
      return { total: 0, totalInProgress: 0, totalPending: 0 }
    }

    try {
      const stored = sessionStorage.getItem('feedbacks')

      if (!stored) {
        return { total: 0, totalInProgress: 0, totalPending: 0 }
      }

      const allData: FeedbackDto[] = JSON.parse(stored)

      return {
        total: allData.length,
        totalInProgress: allData.filter(item => item.status === FeedbacksStatus.IN_PROGRESS).length,
        totalPending: allData.filter(item => item.status === FeedbacksStatus.PENDING).length
      }
    } catch (error) {
      return { total: 0, totalInProgress: 0, totalPending: 0 }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const t = useTranslations('feedbacks')

  const stats = useMemo(() => {
    return [
      {
        value: statsData.total,
        label: t('tong_so'),
        iconBg: '#00CFE829',
        iconColor: 'text-[#00CFE8]',
        icon: 'tabler-message',
        showDivider: true
      },
      {
        value: statsData.totalInProgress,
        label: t('dang_xu_ly'),
        iconBg: 'rgba(255, 159, 67, 0.16)',
        iconColor: 'text-orange-600',
        icon: 'tabler-hourglass'
      },
      {
        value: statsData.totalPending,
        label: t('cho_xu_ly'),
        iconBg: '#FEE2E2',
        iconColor: 'text-red-600',
        icon: 'tabler-hourglass'
      }
    ]
  }, [statsData, t])

  const columns: Column[] = [
    { width: 70, align: 'center', label: t('stt') },
    { width: 250, label: t('ho_ten') },
    { width: 170, label: t('loai_phan_anh') },
    { width: 250, label: 'Email' },
    { width: 170, label: t('so_dien_thoai') },
    { width: 180, align: 'center', label: t('ngay_gui') },
    { width: 180, align: 'center', label: t('trang_thai') },
    { width: 180, align: 'right', label: '' }
  ]

  const renderRow = (row: Row, idx: number) => {
    const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1

    const typeLabel = feedbackTypeOptions.find(opt => opt.value === row.type)?.label || row.type

    return (
      <TableRow key={row.id} hover sx={{ height: 50 }}>
        <TableCell align='center' padding='none'>
          {globalIndex}
        </TableCell>
        <TableCell padding='none'>
          <Tooltip placement='top' title={row.fullName}>
            <Typography className='w-[200px] truncate' color='text.primary' variant='body1'>
              {row.fullName}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell padding='none'>
          <Typography className='w-[140px] truncate' variant='body2' color='text.secondary'>
            {typeLabel}
          </Typography>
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
        <TableCell align='center' padding='none' sx={{ width: 180 }}>
          <Box display='flex' gap={1} justifyContent='center' alignItems='center'>
            <Tooltip placement='top' title={t('xem_chi_tiet')}>
              <IconButton size='small' component={NextLink} href={ROUTES.FEEDBACKS.DETAIL(row.id)}>
                <i className='tabler-eye' />
              </IconButton>
            </Tooltip>
            <Tooltip placement='top' title={t('cap_nhat')}>
              <IconButton size='small' component={NextLink} href={ROUTES.FEEDBACKS.EDIT(row.id)}>
                <i className='tabler-refresh' />
              </IconButton>
            </Tooltip>
            <RowActionMenu onDelete={() => handleDeleteItem(row)} />
          </Box>
        </TableCell>
      </TableRow>
    )
  }

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    setPage(0)
  }

  const handleStatusFilterChange = (value: FeedbacksStatus | 'all') => {
    setStatusFilter(value)
    setPage(0)
  }

  const handleTypeFilterChange = (value: string) => {
    setTypeFilter(value)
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
        sx={{ minWidth: 240 }}
        value={searchTerm}
        onChange={e => handleSearch(e.target.value)}
      />
      <CustomTextField
        select
        value={typeFilter}
        onChange={e => handleTypeFilterChange(e.target.value)}
        sx={{ minWidth: 160 }}
      >
        <MenuItem value='all'>{t('tat_ca_loai')}</MenuItem>
        {feedbackTypeOptions.map(option => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </CustomTextField>
      <CustomTextField
        select
        value={statusFilter}
        onChange={e => handleStatusFilterChange(e.target.value as FeedbacksStatus | 'all')}
        sx={{ minWidth: 150 }}
      >
        <MenuItem value='all'>{t('tat_ca_trang_thai')}</MenuItem>
        <MenuItem value={FeedbacksStatus.PENDING}>{t('cho_xu_ly')}</MenuItem>
        <MenuItem value={FeedbacksStatus.IN_PROGRESS}>{t('dang_xu_ly')}</MenuItem>
        <MenuItem value={FeedbacksStatus.DONE}>{t('da_xu_ly')}</MenuItem>
      </CustomTextField>
    </Box>
  )

  // const headerRight = (
  //   <Button variant="tonal" disabled sx={{ width: 175, height: 40 }}>
  //     {t('khong_ho_tro_tao_moi')}
  //   </Button>
  // )

  return (
    <Box display='flex' flexDirection='column' gap={6} flex={1}>
      <Box display='flex' alignItems='center' gap={1}>
        <Typography variant='body2' color='text.secondary'>
          {t('quan_ly_phan_hoi')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          /
        </Typography>
        <Typography variant='body2' fontWeight={700} color='text.primary'>
          {t('danh_sach_gop_y')}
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
          <ContentHeader title={t('danh_sach_gop_y')} left={headerLeft} />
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
  )
}
