'use client'

import { useMemo } from 'react'

import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  Paper,
  TableCell,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'

import { useTranslations } from 'next-intl'

import ContentHeader from '@/components/share/ContentHeader'
import ContentPagination from '@/components/share/ContentPagination'
import type { Column } from '@/components/share/ContentTable'
import ContentTable from '@/components/share/ContentTable'
import CustomTextField from '@core/components/mui/TextField'
import { useActions } from './action'

import CustomIconButton from '@/@core/components/mui/IconButton'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useFaqs } from '@/hooks/faq/faq'
import type { FaqDto, FaqListQueryParams } from '@/lib/api/services/faq/faq.service'
import { ROUTES } from '@/constants/routes'
import { Link as NextLink } from '@/i18n/navigation'

type Row = FaqDto

export default function Page() {
  const { handleDelete, loading: actionLoading } = useActions()

  const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } =
    usePagination()

  const params: FaqListQueryParams = {
    page: page + 1,
    perPage: rowsPerPage,
    search: debouncedSearchTerm || undefined,
  }

  const { data, isFetching: loadingTable, refetch } = useFaqs(params)

  const totalEntries = data?._metadata?.pagination?.total ?? 0
  const responsePage = data?._metadata?.pagination?.page ?? 0
  const tableData = data?.data ?? []

  const statsData = useMemo(() => {
    if (typeof window === 'undefined') {
      return { total: 0, totalNew: 0 }
    }

    try {
      const stored = sessionStorage.getItem('faqs')

      if (!stored) {
        return { total: 0, totalNew: 0 }
      }

      const allData: FaqDto[] = JSON.parse(stored)
      const thirtyDaysAgo = new Date()

      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      return {
        total: allData.length,
        totalNew: allData.filter(item => item.createdAt && new Date(item.createdAt) >= thirtyDaysAgo).length,
      }
    } catch (error) {
      return { total: 0, totalNew: 0 }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data.id)

    if (success) {
      refetch()
    }
  }

  const t = useTranslations('faq')

  const stats = useMemo(() => {
    return [
      {
        value: statsData.total,
        label: 'FAQ',
        iconBg: '#F3F4F6',
        iconColor: 'text-gray-900',
        icon: 'tabler-help-circle',
        showDivider: true,
      },
      {
        value: statsData.totalNew,
        label: t('moi_30_ngay_gan_nhat'),
        iconBg: '#DBEAFF',
        iconColor: 'text-blue-600',
        icon: 'tabler-clock-hour-4',
      },

    ]
  }, [statsData, t])

  const columns: Column[] = [
    { width: 60, align: 'center', label: t('stt') },
    { width: 300, label: t('cau_hoi') },
    { width: 400, label: t('giai_dap') },
    { width: 140, align: 'center', label: '' },
  ]

  const renderRow = (row: Row, idx: number) => {
    const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1

    return (
      <TableRow key={row.id} hover sx={{ height: 50 }}>
        <TableCell align="center" padding="none">
          {String(globalIndex).padStart(2, '0')}
        </TableCell>
        <TableCell padding="none">
          <Tooltip placement="top" title={row.question}>
            <Typography className="w-[280px] truncate" color="text.primary" variant="body1">
              {row.question}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell padding="none">
          <Tooltip placement="top" title={row.answer}>
            <Typography className="w-[380px] truncate" color="text.secondary" variant="body2">
              {row.answer}
            </Typography>
          </Tooltip>
        </TableCell>

        <TableCell align="right" padding="none">
          <Box display="flex" gap={1} justifyContent="flex-end">
            <Tooltip placement="top" title={t('xem')}>
              <IconButton component={NextLink} href={ROUTES.FAQ.DETAIL(row.id)}>
                <i className="tabler-eye" />
              </IconButton>
            </Tooltip>
            <Tooltip placement="top" title={t('xoa')}>
              <IconButton onClick={() => handleDeleteItem(row)} loading={actionLoading.deleting}>
                <i className="tabler-trash" />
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

  const headerLeft = (
    <Box display="flex" gap={2}
      sx={{
        flexDirection: { xs: 'column', md: 'row' },
        width: { xs: '100%', md: 'auto' }
      }}>
      <CustomTextField
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <i className="tabler-search" />
              </InputAdornment>
            ),
          },
        }}
        placeholder={t('tim_kiem')}
        sx={{ minWidth: 300 }}
        value={searchTerm}
        onChange={e => handleSearch(e.target.value)}
      />

    </Box>
  )

  const headerRight = (
    <>
      <CustomIconButton
        component={NextLink}
        href={ROUTES.FAQ.CREATE}
        variant="contained"
        className="flex md:hidden"
        color="primary"
        sx={{ width: { xs: '100%', md: 'auto' } }}
      >
        <i className="tabler-plus" />
      </CustomIconButton>
      <Button
        component={NextLink}
        href={ROUTES.FAQ.CREATE}
        variant="contained"
        startIcon={<i className="tabler-plus" />}
        color="primary"
        className="hidden md:flex"
        sx={{ width: { xs: '100%', md: 175 }, height: 40 }}
      >
        {t('them')}
      </Button>
    </>
  )

  return (
    <Box display="flex" flexDirection="column" gap={6} flex={1}>
      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2" color="text.secondary">
          {t('quan_ly_phan_hoi')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" fontWeight={700} color="text.primary">
          {t('danh_sach_faq')}
        </Typography>
      </Box>
      <Box>
        <Box className="hidden xl:block">
          <StatsSummary stats={stats} />
        </Box>
        <Box className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:hidden">
          {stats.map((stat, index) => (
            <StatsSummary key={index} stats={[{ ...stat, showDivider: false }]} />
          ))}
        </Box>
      </Box>

      <Paper className="flex flex-col flex-1 p-0 common-paper" elevation={0}>
        <Box p={6} pb={0}>
          <ContentHeader title={t('danh_sach_faq')} left={headerLeft} right={headerRight} />
        </Box>
        <Box flex={1} display="flex" flexDirection="column">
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

