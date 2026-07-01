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
import { useActions } from './action'

import CustomIconButton from '@/@core/components/mui/IconButton'
import ChipStatus from '@/components/share/ChipStatus'
import { StatsSummary } from '@/components/share/StatsSummary'
import { usePagination } from '@/hooks/common/pagination'
import { useSharedPosts } from '@/hooks/news/shared-post'
import type { SharedPostDto, SharedPostListQueryParams } from '@/lib/api/services/category/shared-post/shared-post.service'

import { ROUTES } from '@/constants/routes'
import DateTime from '@/utils/date-time'
import { Link as NextLink } from '@/i18n/navigation'

type Row = SharedPostDto

const topicOptions = [
    { value: 'noi-luu-tru', label: 'Nơi lưu trú' },
    { value: 'am-thuc', label: 'Ẩm thực' },
    { value: 'van-hoa', label: 'Văn hóa' },
    { value: 'tham-quan', label: 'Tham quan' },
]

export default function Page() {
    const { handleDelete, handleSuspend, handleActivate, loading: actionLoading } = useActions()

    const { page, rowsPerPage, searchTerm, debouncedSearchTerm, setPage, setRowsPerPage, setSearchTerm } =
        usePagination()

    const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'pending' | 'all'>('all')
    const [topicFilter, setTopicFilter] = useState<string>('all')

    const params: SharedPostListQueryParams = {
        page: page + 1,
        perPage: rowsPerPage,
        search: debouncedSearchTerm || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter,
        topic: topicFilter === 'all' ? undefined : topicFilter,
    }

    const { data, isFetching: loadingTable, refetch } = useSharedPosts(params)

    const totalEntries = data?._metadata?.pagination?.total ?? 0
    const responsePage = data?._metadata?.pagination?.page ?? 0
    const tableData = data?.data ?? []

    const statsData = useMemo(() => {
        if (typeof window === 'undefined') {
            return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
        }

        try {
            const stored = sessionStorage.getItem('sharedPosts')

            if (!stored) {
                return { total: 0, totalNew: 0, totalActive: 0, totalInactive: 0 }
            }

            const allData: SharedPostDto[] = JSON.parse(stored)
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

    const t = useTranslations('sharedPosts')

    const stats = useMemo(() => {
        return [
            {
                value: statsData.total,
                label: 'Bài viết chia sẻ',
                iconBg: '#F3F4F6',
                iconColor: 'text-gray-900',
                icon: 'tabler-news',
                showDivider: true,
            },
            {
                value: statsData.totalNew,
                label: t('moi_30_ngay_gan_nhat'),
                iconBg: '#DBEAFF',
                iconColor: 'text-blue-600',
                icon: 'tabler-clock-hour-4',
            },
            {
                value: statsData.totalActive,
                label: t('dang_hoat_dong'),
                iconBg: '#D1FAE5',
                iconColor: 'text-green-600',
                icon: 'tabler-circle-check',
            },
            {
                value: statsData.totalInactive,
                label: t('chua_duyet'),
                iconBg: '#FEE2E2',
                iconColor: 'text-red-600',
                icon: 'tabler-ban',
            },
        ]
    }, [statsData, t])

    const columns: Column[] = [
        { width: 60, align: 'center', label: t('stt') },
        { width: 260, label: 'Tiêu đề' },
        { width: 180, align: 'center', label: t('ngay_dang') },
        { width: 160, align: 'center', label: t('trang_thai') },
        { width: 140, align: 'center', label: '' },
    ]

    const renderRow = (row: Row, idx: number) => {
        const isActive = row.status === 'active'
        const globalIndex = (responsePage - 1) * rowsPerPage + idx + 1
        const topicLabel = topicOptions.find(opt => opt.value === row.topic)?.label || row.topic

        return (
            <TableRow key={row.id} hover sx={{ height: 50 }}>
                <TableCell align="center" padding="none">
                    {globalIndex}
                </TableCell>
                <TableCell padding="none">
                    <Box>
                        <Tooltip placement="top" title={row.title}>
                            <Typography className="w-[220px] truncate" color="text.primary" variant="body1">
                                {row.title}
                            </Typography>
                        </Tooltip>
                        <Typography className="text-xs text-gray-500" variant="caption">
                            {topicLabel}
                        </Typography>
                    </Box>
                </TableCell>
                <TableCell align="center" padding="none">
                    {DateTime.format(row.createdAt)}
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
                        <Tooltip placement="top" title={t('sua')}>
                            <IconButton component={NextLink} href={ROUTES.NEWS.SHARED.EDIT(row.id)}>
                                <i className="tabler-edit" />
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

    const handleStatusFilterChange = (value: 'active' | 'inactive' | 'pending' | 'all') => {
        setStatusFilter(value)
        setPage(0)
    }

    const handleTopicFilterChange = (value: string) => {
        setTopicFilter(value)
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
            <CustomTextField
                select
                value={topicFilter}
                onChange={e => handleTopicFilterChange(e.target.value)}
                sx={{ minWidth: 160 }}
            >
                <MenuItem value="all">{t('tat_ca_chu_de')}</MenuItem>
                {topicOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                        {option.label}
                    </MenuItem>
                ))}
            </CustomTextField>
            <CustomTextField
                select
                value={statusFilter}
                onChange={e => handleStatusFilterChange(e.target.value as 'active' | 'inactive' | 'pending' | 'all')}
                sx={{ minWidth: 160 }}
            >
                <MenuItem value="all">{t('tat_ca_trang_thai')}</MenuItem>
                <MenuItem value="active">{t('hoat_dong')}</MenuItem>
                <MenuItem value="pending">{t('chua_duyet')}</MenuItem>
                <MenuItem value="inactive">{t('tam_dung')}</MenuItem>
            </CustomTextField>
        </Box>
    )

    const headerRight = (
        <>
            <CustomIconButton
                component={NextLink}
                href={ROUTES.NEWS.SHARED.CREATE}
                variant="contained"
                className="flex md:hidden"
                color="primary"
                sx={{ width: { xs: '100%', md: 'auto' } }}
            >
                <i className="tabler-plus" />
            </CustomIconButton>
            <Button
                component={NextLink}
                href={ROUTES.NEWS.SHARED.CREATE}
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
            <Box>
                <Box display="flex" alignItems="center" gap={1} mb={3}>
                    <Typography variant="body2" color="text.secondary">
                        {t('quan_ly_danh_muc')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        /
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color="text.primary">
                        {t('bai_viet_chia_se')}
                    </Typography>
                </Box>
                <Box className="hidden xl:block">
                    <StatsSummary stats={stats} />
                </Box>
                <Box className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:hidden">
                    {stats.map((stat, index) => (
                        <StatsSummary key={index} stats={[{ ...stat, showDivider: false }]} />
                    ))}
                </Box>
            </Box >

            <Paper className="flex flex-col flex-1 p-0 common-paper" elevation={0}>
                <Box p={6} pb={0}>
                    <ContentHeader title="Danh sách bài viết chia sẻ" left={headerLeft} right={headerRight} />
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
        </Box >
    )
}

