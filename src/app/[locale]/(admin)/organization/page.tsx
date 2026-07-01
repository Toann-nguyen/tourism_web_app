'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { useRouter } from 'next/navigation'

import {
  Box,
  Paper,
  MenuItem,
  Button,
  InputAdornment,
  Typography,
  TableRow,
  TableCell,
  Chip,
  Switch,
  IconButton,
  Icon,
  Tooltip
} from '@mui/material'

import { useDialogs } from '@toolpad/core/useDialogs'

import { useDebounce } from 'react-use'

import CustomTextField from '@core/components/mui/TextField'
import { StatsSummary } from '@/components/share/StatsSummary'
import type { Column } from '@/components/share/ContentTable'
import ContentTable from '@/components/share/ContentTable'
import ContentPagination from '@/components/share/ContentPagination'
import ContentHeader from '@/components/share/ContentHeader'
import OrganizationForm from './_form'
import { useActions } from '@/app/[locale]/(admin)/organization/actions'
import { useAppActions } from '@/utils/use-app-actions'
import type { TenantGetResponseDto, TenantListQueryParams } from '@/lib/api'
import { TenantStatus } from '@/lib/api'
import { tenantService } from '@/lib/api/services/tenant.service'
import { useApi } from '@/hooks/useApi'
import CustomIconButton from '@/@core/components/mui/IconButton'

type Row = TenantGetResponseDto

export default function Page() {
  const dialogs = useDialogs()
  const router = useRouter()
  const { showNotification } = useAppActions()
  const { handleDelete, handleLock, handleUnLock, loading: actionLoading } = useActions()

  // State for pagination and filtering
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')

  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm])

  const [statusFilter, setStatusFilter] = useState<TenantStatus | 'all'>('all')

  const { pagination, data: tableData, loading: tableLoading, execute: fetchTable } = useApi(tenantService.list)
  const { data: statsData, execute: fetchStats } = useApi(tenantService.getStats)

  // Extract data from API response - apiResponse is the ResponsePagingDto itself
  const totalEntries = pagination?.total ?? 0

  const handleFetchTable = useCallback(() => {
    const params: TenantListQueryParams = {
      page: page + 1, // API uses 1-based pagination
      perPage: rowsPerPage,
      search: debouncedSearchTerm || undefined,
      status: statusFilter === 'all' ? undefined : statusFilter
    }

    fetchStats()
    fetchTable(params)
  }, [page, rowsPerPage, debouncedSearchTerm, statusFilter, fetchTable, fetchStats])

  useEffect(() => {
    handleFetchTable()
  }, [handleFetchTable])

  const openAddDialog = () => {
    dialogs.open(OrganizationForm, {
      onSubmit: (success, data) => {
        if (success) {
          router.push(`/organization/${data?._id}`)
          showNotification({
            message: 'Tạo tổ chức mới thành công!',
            title: 'Thành công!'
          })
        }
      }
    })
  }

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data.name, data._id)

    if (success) {
      handleFetchTable()
    }
  }

  const handleToggleItemStatus = async (data: Row) => {
    const isActive = data.status === TenantStatus.active

    let success = false

    if (isActive) {
      success = await handleLock(data._id)
    } else {
      success = await handleUnLock(data._id)
    }

    if (success) {
      handleFetchTable()
    }
  }

  const stats = useMemo(() => {
    return [
      {
        value: statsData?.total ?? 0,
        label: 'Tổ chức',
        iconBg: '#F3F4F6',
        iconColor: 'text-gray-900',
        icon: 'tabler-building-bank',
        showDivider: true
      },
      {
        value: statsData?.totalNew ?? 0,
        label: 'Mới (30 ngày gần nhất)',
        iconBg: '#DBEAFF',
        iconColor: 'text-blue-600',
        icon: 'tabler-building-bank'
      },
      {
        value: statsData?.totalActive ?? 0,
        label: 'Đang hoạt động',
        iconBg: '#D1FAE5',
        iconColor: 'text-green-600',
        icon: 'tabler-building-bank'
      },
      {
        value: statsData?.totalInactive ?? 0,
        label: 'Dừng hoạt động',
        iconBg: '#FEE2E2',
        iconColor: 'text-red-600',
        icon: 'tabler-building-bank'
      }
    ]
  }, [statsData])

  const columns: Column[] = [
    { width: 60, align: 'center', label: 'STT' },
    { width: 220, label: 'TÊN TRƯỜNG' },
    {
      align: 'right',
      label: (
        <>
          LỚP HỌC{' '}
          <Typography variant='body2' color='text.secondary' sx={{ fontSize: '12px' }}>
            Đang hoạt động
          </Typography>
        </>
      )
    },
    {
      align: 'right',
      label: (
        <>
          GIÁO VIÊN{' '}
          <Typography variant='body2' color='text.secondary' sx={{ fontSize: '12px' }}>
            Đang hoạt động
          </Typography>
        </>
      )
    },
    {
      align: 'right',
      label: (
        <>
          HỌC VIÊN{' '}
          <Typography variant='body2' color='text.secondary' sx={{ fontSize: '12px' }}>
            Đang hoạt động
          </Typography>
        </>
      )
    },
    { align: 'center', label: 'TRẠNG THÁI' },
    { label: 'THỜI HẠN' },
    { width: 100, label: '' }
  ]

  const renderRow = (row: Row, idx: number) => {
    const isActive = row.status === TenantStatus.active
    const globalIndex = page * rowsPerPage + idx + 1

    return (
      <TableRow key={row._id} hover sx={{ height: 50 }}>
        <TableCell align='center'>{globalIndex}</TableCell>
        <TableCell>
          <Typography className='w-[220px] truncate' color='text.primary' variant='body1' fontWeight={600}>
            {row.name}
          </Typography>
        </TableCell>
        <TableCell align='right'>{row.stats?.totalClass ?? 0}</TableCell>
        <TableCell align='right'>{row.stats?.totalTeacher ?? 0}</TableCell>
        <TableCell align='right'>{row.stats?.totalStudent ?? 0}</TableCell>
        <TableCell align='center'>
          <Chip
            label={row.status === TenantStatus.active ? 'Hoạt động' : 'Tạm dừng'}
            color={isActive ? 'success' : 'error'}
            variant='tonal'
          />
        </TableCell>
        <TableCell>
          <Box display='flex' gap={1} alignItems='start'>
            {row.packageExpiredAt ? <Icon color='warning' fontSize='small' className='tabler-alert-triangle' /> : <></>}
            {new Date(row.packageExpiredAt).toLocaleDateString('vi-VN')}
          </Box>
        </TableCell>
        <TableCell>
          <Box display='flex' gap={1}>
            <Tooltip
              placement='top'
              title={isActive ? 'Khoá' : 'Mở khoá'}
            >
              <Switch
                checked={isActive}
                onChange={() => handleToggleItemStatus(row)}
                disabled={actionLoading.activating || actionLoading.suspending}
              />
            </Tooltip>
            <Tooltip
              placement='top'
              title='Xem'
            >
              <IconButton
                onClick={() => {
                  router.push(`/organization/${row._id}`)
                }}
              >
                <i className='tabler-eye' />
              </IconButton>
            </Tooltip>
            <Tooltip
              placement='top'
              title='Xóa'
            >
              <IconButton onClick={() => handleDeleteItem(row)}>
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
    setPage(0) // Reset to first page when searching
  }

  const handleStatusFilterChange = (value: TenantStatus | 'all') => {
    setStatusFilter(value)
    setPage(0) // Reset to first page when filtering
  }

  const headerLeft = (
    <Box display='flex' gap={2}>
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
        placeholder='Tìm trường học'
        sx={{ minWidth: 300 }}
        value={searchTerm}
        onChange={e => handleSearch(e.target.value)}
      />
      <CustomTextField
        select
        value={statusFilter}
        onChange={e => handleStatusFilterChange(e.target.value as TenantStatus | 'all')}
        sx={{ minWidth: 160 }}
      >
        <MenuItem value='all'>Tất cả trạng thái</MenuItem>
        <MenuItem value={TenantStatus.active}>Hoạt động</MenuItem>
        <MenuItem value={TenantStatus.inactive}>Tạm dừng</MenuItem>
      </CustomTextField>
    </Box>
  )

  const headerRight = (
    <>
      <Tooltip
        placement='top'
        title='Tạo tổ chức'
      >

        <CustomIconButton
          variant="contained"
          className='flex md:hidden'
          color="primary"
          onClick={openAddDialog}
        >
          <i className='tabler-plus' />
        </CustomIconButton>
      </Tooltip>
      <Button
        variant='contained'
        startIcon={<i className='tabler-plus' />}
        color='primary'
        className='hidden md:flex'
        sx={{ width: 150, height: 40 }}
        onClick={openAddDialog}
      >
        Tạo tổ chức
      </Button>
    </>
  );

  // useEffect(() => {
  //   showNotification({
  //     message: 'Có 2 tổ chức sắp hết hạn.Vui lòng kiểm tra!',
  //     severity: 'warning',
  //     title: 'Chú ý',
  //   })
  // }, [showNotification]);

  return (
    <Box display='flex' flexDirection='column' gap={6} flex={1}>
      <StatsSummary stats={stats} />
      <Paper className='flex flex-col flex-1 p-0 common-paper' elevation={0}>
        <Box p={6} pb={0}>
          <ContentHeader title='Danh sách tổ chức' left={headerLeft} right={headerRight} />
        </Box>
        <Box flex={1} display='flex' flexDirection='column'>
          <ContentTable
            columns={columns}
            rows={tableData ?? []}
            loading={tableLoading}
            renderRow={renderRow}
            emptyText='Chưa có dữ liệu.'
            calcheight={450}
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
