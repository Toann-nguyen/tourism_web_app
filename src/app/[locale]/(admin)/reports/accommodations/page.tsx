'use client'

import { useMemo, useState } from 'react'

import {
    Box,
    Button,
    IconButton,
    InputAdornment,
    MenuItem,
    Paper,
    Switch,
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
import AppReactDatepicker from '@/components/share/AppReactDatepicker'
import { useActions } from './action'

import ChipStatus from '@/components/share/ChipStatus'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useAccommodationReports, useReportDateRange } from '@/hooks/reports/useAccommodationReport'
import type { AccommodationReportDto, AccommodationReportListQueryParams } from '@/lib/api/services/reports/accommodation-report.service'
import { ROUTES } from '@/constants/routes'
import { Link as NextLink } from '@/i18n/navigation'

type Row = AccommodationReportDto

export default function Page() {
    const { handleDelete, handleSuspend, handleActivate, loading: actionLoading } = useActions()

    const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } =
        usePagination()

    const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'pending' | 'all'>('all')

    // Initialize date range with current month
    const defaultDateRange = useReportDateRange('month')
    const [fromDate, setFromDate] = useState<Date | null>(new Date(defaultDateRange.from))
    const [toDate, setToDate] = useState<Date | null>(new Date(defaultDateRange.to))

    const params: AccommodationReportListQueryParams = {
        page: page + 1,
        perPage: rowsPerPage,
        search: debouncedSearchTerm || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter,
        fromDate: fromDate ? fromDate.toISOString().split('T')[0] : undefined,
        toDate: toDate ? toDate.toISOString().split('T')[0] : undefined,
    }

    const { data, isFetching: loadingTable, refetch } = useAccommodationReports(params)

    const totalEntries = data?._metadata?.pagination?.total ?? 0
    const responsePage = data?._metadata?.pagination?.page ?? 0
    const tableData = data?.data ?? []

    const statsData = useMemo(() => {
        if (typeof window === 'undefined') {
            return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
        }

        try {
            const STORAGE_KEY = 'accommodation_reports_v1'
            const stored = sessionStorage.getItem(STORAGE_KEY)

            if (!stored) {
                return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
            }

            const allData: AccommodationReportDto[] = JSON.parse(stored)
            const thirtyDaysAgo = new Date()

            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

            return {
                total: allData.length,
                totalNew: allData.filter(item => item.createdAt && new Date(item.createdAt) >= thirtyDaysAgo).length,
                totalActive: allData.filter(item => item.status === 'active').length,
                totalInactive: allData.filter(item => item.status === 'inactive' || item.status === 'pending').length,
            }
        } catch (error) {
            return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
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

    const t = useTranslations('reports')

    const stats = useMemo(() => {
        return [
            {
                value: statsData.total,
                label: t('tong_so') || 'Tổng số',
                iconBg: '#F3F4F6',
                iconColor: 'text-gray-900',
                icon: 'tabler-building',
                showDivider: true,
            },
            {
                value: statsData.totalNew,
                label: t('moi_30_ngay_gan_nhat') || 'Mới (30 ngày gần nhất)',
                iconBg: '#DBEAFF',
                iconColor: 'text-blue-600',
                icon: 'tabler-clock-hour-4',
            },
            {
                value: statsData.totalActive,
                label: t('dang_hoat_dong') || 'Đang hoạt động',
                iconBg: '#D1FAE5',
                iconColor: 'text-green-600',
                icon: 'tabler-circle-check',
            },
            {
                value: statsData.totalInactive,
                label: t('chua_duyet') || 'Chưa duyệt',
                iconBg: '#FEE2E2',
                iconColor: 'text-red-600',
                icon: 'tabler-ban',
            },
        ]
    }, [statsData, t])

    const columns: Column[] = [
        { width: 60, align: 'center', label: t('stt') || 'STT' },
        { width: 250, label: t('ten_luu_tru') || 'Tên lưu trú' },
        { width: 150, align: 'center', label: t('bai_tuyen_truyen') || 'Bài tuyên truyền' },
        { width: 150, align: 'center', label: t('luot_quan_tam') || 'Lượt quan tâm' },
        { width: 150, align: 'center', label: t('phan_anh') || 'Phản ánh' },
        { width: 140, align: 'center', label: t('trang_thai') || 'Trạng thái' },
        { width: 140, align: 'right', label: '' },
    ]

    const renderRow = (row: Row, idx: number) => {
        const isActive = row.status === 'active'
        const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1

        return (
            <TableRow key={row.id} hover sx={{ height: 50 }}>
                <TableCell align="center" padding="none">
                    {globalIndex}
                </TableCell>
                <TableCell padding="none">
                    <Tooltip placement="top" title={row.name}>
                        <Typography className="w-[250px] truncate" color="text.primary" variant="body1">
                            {row.name}
                        </Typography>
                    </Tooltip>
                </TableCell>
                <TableCell align="center" padding="none">
                    <Typography variant="body1" color="text.secondary">
                        {row.propagandaPosts}
                    </Typography>
                </TableCell>
                <TableCell align="center" padding="none">
                    <Typography variant="body1" color="text.secondary">
                        {new Intl.NumberFormat('vi-VN').format(row.interests)}
                    </Typography>
                </TableCell>
                <TableCell align="center" padding="none">
                    <Typography variant="body1" color="text.secondary">
                        {row.feedbacks}
                    </Typography>
                </TableCell>
                <TableCell align="center" padding="none">
                    <ChipStatus status={row.status} />
                </TableCell>
                <TableCell align="right" padding="none">
                    <Box display="flex" gap={1} justifyContent="flex-end">
                        <Tooltip placement="top" title={isActive ? t('khoa') : t('mo_khoa')}>
                            <Switch
                                checked={isActive}
                                onChange={() => handleToggleItemStatus(row)}
                                disabled={actionLoading.activating || actionLoading.suspending}
                            />
                        </Tooltip>
                        <Tooltip placement="top" title={t('sua') || 'Sửa'}>
                            <IconButton component={NextLink} href={ROUTES.REPORTS.ACCOMMODATION.EDIT(row.id)}>
                                <i className="tabler-edit" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip placement="top" title={t('xoa') || 'Xóa'}>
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

    const handleStatusFilterChange = (value: 'active' | 'inactive' | 'pending' | 'all') => {
        setStatusFilter(value)
        setPage(0)
    }

    const headerLeft = (
        <Box display="flex" gap={2} flexWrap="wrap"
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
                placeholder={t('tim_kiem') || 'Tìm kiếm'}
                sx={{
                    width: {
                        xs: '100%',
                        md: 'calc(50% - 8px)',
                        lg: 240
                    }
                }}
                value={searchTerm}
                onChange={e => handleSearch(e.target.value)}
            />
            <CustomTextField
                select
                value={statusFilter}
                onChange={e => handleStatusFilterChange(e.target.value as 'active' | 'inactive' | 'pending' | 'all')}
                sx={{
                    width: {
                        xs: '100%',
                        md: 'calc(50% - 8px)',
                        lg: 160
                    }
                }}
            >
                <MenuItem value="all">{t('tat_ca_trang_thai') || 'Tất cả trạng thái'}</MenuItem>
                <MenuItem value="active">{t('hoat_dong') || 'Hoạt động'}</MenuItem>
                <MenuItem value="pending">{t('chua_duyet') || 'Chờ duyệt'}</MenuItem>
                <MenuItem value="inactive">{t('tam_dung') || 'Tạm dừng'}</MenuItem>
            </CustomTextField>
            <AppReactDatepicker
                selected={fromDate}
                onChange={(date: Date | null) => {
                    setFromDate(date)
                    setPage(0)
                }}
                placeholderText="Từ ngày"
                dateFormat="dd/MM/yyyy"
                customInput={
                    <CustomTextField
                        sx={{ width: { xs: '100%', md: 'calc(100% - 8px)', lg: 140 } }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <i className="tabler-calendar" />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                }
            />
            <AppReactDatepicker
                selected={toDate}
                onChange={(date: Date | null) => {
                    setToDate(date)
                    setPage(0)
                }}
                placeholderText="Đến ngày"
                dateFormat="dd/MM/yyyy"
                minDate={fromDate ?? undefined}
                customInput={
                    <CustomTextField
                        sx={{ width: { xs: '100%', md: 'calc(0% - 8px)', lg: 140 } }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <i className="tabler-calendar" />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                }
            />
        </Box>
    )

    const headerRight = (
        <Box display="flex" gap={2}
            sx={{
                flexDirection: { xs: 'column', md: 'row' },
                width: { xs: '100%', md: 'auto' }
            }}>
            <Button
                variant="contained"
                color="primary"
                startIcon={<i className="tabler-file-spreadsheet" />}
                sx={{ height: 40, whiteSpace: 'nowrap' }}
                onClick={() => console.log('Export Excel')}
            >
                {t('xuat_excel')}
            </Button>

            <Button
                variant="outlined"
                color="primary"
                startIcon={<i className="tabler-file-type-pdf" />}
                sx={{ height: 40, whiteSpace: 'nowrap' }}
                onClick={() => console.log('Export PDF')}
            >
                {t('xuat_pdf')}
            </Button>
            <Button
                component={NextLink}
                href={ROUTES.REPORTS.ACCOMMODATION.CREATE}
                variant="contained"
                startIcon={<i className="tabler-plus" />}
                color="primary"
                sx={{ width: { xs: '100%', md: 175 }, height: 40 }}
            >
                {t('them')}
            </Button>
        </Box>
    )

    return (
        <Box display="flex" flexDirection="column" gap={4} flex={1}>

            <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body2" color="text.secondary">
                    {t('bao_cao')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    /
                </Typography>
                <Typography variant="body2" fontWeight={700} color="text.primary">
                    {t('bao_cao_theo_luu_tru')}
                </Typography>
            </Box>

            <Box display="flex" flexDirection="column" gap={6} flex={1}>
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
                        <ContentHeader title={t('bao_cao_theo_luu_tru') || 'Báo cáo theo lưu trú'} left={headerLeft} right={headerRight} />
                    </Box>
                    <Box flex={1} display="flex" flexDirection="column">
                        <ContentTable
                            columns={columns}
                            rows={tableData ?? []}
                            loading={loadingTable}
                            renderRow={renderRow}
                            emptyText={t('chua_co_du_lieu') || 'Chưa có dữ liệu'}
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
        </Box>
    )
}
