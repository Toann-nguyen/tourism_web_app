'use client';

import React, { useCallback, useEffect, useState } from 'react';

import NextLink from 'next/link';

import { useParams } from 'next/navigation';

import dayjs from 'dayjs';

import type { ApexOptions } from 'apexcharts';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    Chip,
    Divider,
    LinearProgress,
    IconButton,
    Stack,
    Avatar,
    Icon,
    Breadcrumbs,
    Link,
    CardHeader,
    CardActions,
    Select,
    MenuItem,
    Alert,
} from '@mui/material';

import { useDialogs } from '@toolpad/core/useDialogs';

import OrganizationForm from '../_form';
import PackageForm from '../_service-form';
import PasswordForm from '../_password-form';
import { useActions } from '@/app/[locale]/(admin)/organization/actions';
import { useAppActions } from '@/utils/use-app-actions';
import AppReactApexCharts from '@/components/share/AppReactApexCharts';
import type { TenantGetResponseDto } from '@/lib/api';
import { TenantStatus } from '@/lib/api';
import { tenantService } from '@/lib/api/services/tenant.service';
import { useApi } from '@/hooks/useApi';

type Row = TenantGetResponseDto;

const chartOptions: ApexOptions = {
    chart: {
        type: 'line',
        toolbar: {
            show: false,
        }
    },
    stroke: {
        curve: 'smooth',
        width: 3
    },
    markers: {
        size: 5,
        hover: { size: 7 }
    },
    colors: ['#50BCF7', '#8E5DFF'],
    xaxis: {
        categories: ['1 Jan', '2 Jan', '3 Jan', '4 Jan', '5 Jan', '6 Jan', '7 Jan'],
        labels: { style: { colors: '#2F2B3D66' } },
        tooltip: {
            enabled: false,
        }
    },
    yaxis: {
        labels: { style: { colors: '#2F2B3D66' } },
    },
    grid: {
        strokeDashArray: 5,
    },
    tooltip: {
        theme: 'light',
        intersect: false,
        shared: false,
    }
};

const chartSeries = [
    {
        name: 'Giáo viên',
        data: [20, 25, 20, 22, 21, 18, 23]
    },
    {
        name: 'Học sinh',
        data: [20, 22, 19, 21, 20, 17, 22]
    }
];

const Page: React.FC = () => {
    const [lastUpdated, setLastUpdated] = useState<string>('');

    const dialogs = useDialogs();
    const { showNotification } = useAppActions();
    const { handleLock, handleUnLock, loading: actionLoading } = useActions();
    const { id } = useParams();

    const {
        data: item,
        execute: fetchItem,
    } = useApi(tenantService.getById);

    const handleFetchItem = useCallback(() => {
        id && fetchItem(id);
        setLastUpdated(dayjs().format('DD/MM/YYYY, HH:mm:ss'));
    }, [id, fetchItem]);

    const openEditDialog = () => {
        dialogs.open(OrganizationForm, {
            data: item,
            isEdit: true,
            onSubmit: (success) => {
                if (success) {
                    showNotification({
                        message: 'Thông tin đã được cập nhật!',
                    })
                    handleFetchItem()
                }
            }
        })
    };

    const openChangePackageDialog = () => {
        dialogs.open(PackageForm, {
            data: item,
            onSubmit: (success) => {
                if (success) {
                    showNotification({
                        message: 'Thông tin đã được cập nhật!',
                    })
                    handleFetchItem()
                }
            }
        })
    }

    const openChangePasswordDialog = () => {
        dialogs.open(PasswordForm, {
            data: item,
            onSubmit: (success) => {
                if (success) {
                    showNotification({
                        message: 'Mật khẩu đã được áp dụng.',
                    })
                    handleFetchItem()
                }
            }
        })
    }

    const handleToggleItemStatus = async (data: Row) => {
        const isActive = data.status === TenantStatus.active;

        let success = false;

        if (isActive) {
            success = await handleLock(data._id);
        } else {
            success = await handleUnLock(data._id);
        }

        if (success) {
            handleFetchItem()
        }
    };

    useEffect(() => {
        handleFetchItem()
    }, [handleFetchItem]);

    return (
        <Grid container spacing={6}>
            {/* Left Panel */}
            <Grid size={{ xs: 12, md: 3 }} minWidth={360} sx={{ position: 'sticky', top: 88, height: 'calc(100vh - 110px)' }}>
                <Card sx={{ minHeight: 'calc(100vh - 110px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <Box mb={4}>
                            <Breadcrumbs separator=" / " aria-label="breadcrumb">
                                <Link component={NextLink} underline="hover" href='/organization' color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Icon className="tabler-chevron-left" fontSize={'small'} />
                                    Danh sách
                                </Link>
                                <Typography color="text.primary" noWrap maxWidth={180}>
                                    {item?.name}
                                </Typography>
                            </Breadcrumbs>
                        </Box>
                        <Box display="flex" flexDirection="column" alignItems="center" gap={4}>
                            <Avatar
                                src={item?.logo}
                                alt="School Logo"
                                sx={{ width: 80, height: 80 }}
                                variant="rounded"
                            />
                            <Typography variant="h5" align="center">
                                {item?.name}
                            </Typography>
                            <Chip
                                label={item?.status}
                                color="success"
                                variant='tonal'
                            />
                        </Box>
                        <Box display="flex" flexDirection="column" gap={3}>
                            <Typography variant="body2" color="text.primary" fontWeight={600}>
                                Mô tả
                            </Typography>
                            <Divider />
                            <Typography variant="body2" color="text.primary" mb={2} className='line-clamp-6'>
                                {item?.description}
                            </Typography>
                        </Box>
                        <Box display="flex" flexDirection="column" gap={3}>
                            <Typography variant="body2" color="text.primary" fontWeight={600}>
                                Thông tin cơ bản
                            </Typography>
                            <Divider />
                            <Box display="flex" justifyContent="space-between" gap={1}>
                                <Typography variant="body2" color="text.primary" fontWeight={600}>Tên tóm tắt:</Typography>
                                <Typography variant="body2" color="text.primary">{item?.shortName}</Typography>
                            </Box>
                            <Box display="flex" justifyContent="space-between" gap={1}>
                                <Typography variant="body2" color="text.primary" fontWeight={600}>Email:</Typography>
                                <Typography variant="body2" color="text.primary">{item?.email}</Typography>
                            </Box>
                            <Box display="flex" justifyContent="space-between" alignItems={'center'} gap={1}>
                                <Typography variant="body2" color="text.primary" fontWeight={600}>Sub-domain:</Typography>
                                <Stack direction="row" alignItems={'center'}>
                                    <Typography variant="body2" color="text.primary">{item?.domain}</Typography>
                                    <IconButton size="small" color='inherit'>
                                        <Icon className="tabler-external-link" fontSize={'small'} />
                                    </IconButton>
                                </Stack>
                            </Box>
                            <Box display="flex" justifyContent="space-between" gap={1}>
                                <Typography variant="body2" color="text.primary" fontWeight={600}>Tên đăng nhập:</Typography>
                                <Typography variant="body2" color="text.primary">{item?.username}</Typography>
                            </Box>
                            <Button
                                variant="outlined"
                                color="primary"
                                size="small"
                                sx={{ mt: -1, width: 152, alignSelf: 'flex-end' }}
                                onClick={openChangePasswordDialog}
                            >
                                Cấp mật khẩu mới
                            </Button>
                        </Box>
                    </CardContent>
                    <CardActions sx={{ display: 'flex', flexDirection: 'column', gap: 2, pb: 4 }}>
                        <Stack direction="row" spacing={4} width={'100%'}>
                            <Button
                                variant="contained"
                                color="primary"
                                fullWidth
                                onClick={openEditDialog}
                            >
                                Chỉnh sửa
                            </Button>
                            <Button
                                variant="outlined"
                                color="error"
                                fullWidth
                                onClick={() => handleToggleItemStatus(item as Row)}
                                loading={actionLoading.activating || actionLoading.suspending}
                            >
                                {item?.status === TenantStatus.active ? 'Khóa tài khoản' : 'Mở tài khoản'}
                            </Button>
                        </Stack>
                    </CardActions>
                </Card>
            </Grid>
            {/* Right Panel */}
            <Grid size={{ xs: 12, md: "grow" }} gap={6} display='flex' flexDirection='column'>
                {/* Tổng quan */}
                <Card>
                    <CardHeader title={<Typography variant="h5">Tổng quan</Typography>}
                        action={(
                            <Box display="flex" alignItems="center">
                                <Typography variant="body2" color="text.secondary" mr={1}>
                                    (Cập nhật lần cuối: {lastUpdated})
                                </Typography>
                                <IconButton size="small" onClick={handleFetchItem}>
                                    <Icon className="tabler-refresh" sx={{ color: '#757575' }} fontSize={'small'} />
                                </IconButton>
                            </Box>
                        )}>
                    </CardHeader>
                    <CardContent>
                        <Grid container spacing={6} mt={1}>
                            <Grid size={6}>
                                <Card variant="outlined" sx={{ height: '100%' }}>
                                    <CardContent>
                                        <Stack direction="row" alignItems="start" justifyContent="space-between" spacing={1}>
                                            <Stack gap={1}>
                                                <Typography variant="body1" color="text.primary">
                                                    Giáo viên
                                                </Typography>
                                                <Typography variant="h4" fontWeight={600}>
                                                    {item?.stats?.totalTeacher ?? 0}
                                                </Typography>
                                                <Typography variant="body2" color="success.secondary">
                                                    Đang hoạt động
                                                </Typography>
                                            </Stack>
                                            <Box
                                                bgcolor={'#50BCF714'}
                                                sx={{
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 42,
                                                    minHeight: 42,
                                                }}
                                            >
                                                <Icon className="tabler-user" color='info' />
                                            </Box>
                                        </Stack>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid size={6}>
                                <Card variant="outlined" sx={{ height: '100%' }}>
                                    <CardContent>
                                        <Stack direction="row" alignItems="start" justifyContent="space-between" spacing={1}>
                                            <Stack gap={1}>
                                                <Typography variant="body1" color="text.primary">
                                                    Học viên
                                                </Typography>
                                                <Typography variant="h4" fontWeight={600}>
                                                    {item?.stats?.totalStudent ?? 0}
                                                </Typography>
                                                <Typography variant="body2" color="success.secondary">
                                                    Đang hoạt động
                                                </Typography>
                                            </Stack>
                                            <Box
                                                bgcolor={'#8E5DFF29'}
                                                sx={{
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 42,
                                                    minHeight: 42,
                                                }}
                                            >
                                                <Icon className="tabler-school" color='primary' />
                                            </Box>
                                        </Stack>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid size={6}>
                                <Card variant="outlined" sx={{ height: '100%' }}>
                                    <CardContent>
                                        <Stack direction="row" alignItems="start" justifyContent="space-between" spacing={1}>
                                            <Stack gap={1}>
                                                <Typography variant="body1" color="text.primary">
                                                    Lớp học
                                                </Typography>
                                                <Typography variant="h4" fontWeight={600}>
                                                    {item?.stats?.totalClass ?? 0}
                                                </Typography>
                                                <Typography variant="body2" color="success.secondary">
                                                    Đang mở
                                                </Typography>
                                            </Stack>
                                            <Box
                                                bgcolor={'#28C76F29'}
                                                sx={{
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 42,
                                                    minHeight: 42,
                                                }}
                                            >
                                                <Icon className="tabler-door" color='success' />
                                            </Box>
                                        </Stack>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid size={6}>
                                <Card variant="outlined" sx={{ height: '100%' }}>
                                    <CardContent>
                                        <Stack direction="row" alignItems="start" justifyContent="space-between" spacing={1}>
                                            <Stack gap={1}>
                                                <Typography variant="body1" color="text.primary">
                                                    Khoá học
                                                </Typography>
                                                <Typography variant="h4" fontWeight={600}>
                                                    {item?.stats?.totalCourse ?? 0}
                                                </Typography>
                                                <Typography variant="body2" color="success.secondary">
                                                    Đang mở
                                                </Typography>
                                            </Stack>
                                            <Box
                                                bgcolor={'#FF9F4329'}
                                                sx={{
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 42,
                                                    minHeight: 42,
                                                }}
                                            >
                                                <Icon className="tabler-book" color='warning' />
                                            </Box>
                                        </Stack>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
                {/* Gói dịch vụ */}
                <Card>
                    <CardHeader title={<Typography variant="h5">Gói dịch vụ</Typography>}
                        action={(
                            <Button size="medium" variant='tonal' color='secondary' onClick={openChangePackageDialog}>
                                Thay đổi gói
                            </Button>
                        )} />
                    <CardContent>
                        {item?.packageExpiredAt && dayjs(item.packageExpiredAt).isBefore(dayjs().add(3, 'day')) && (
                            <Alert severity='warning' sx={{ mb: 4 }}>
                                Gói dịch vụ sắp hết hạn. Vui lòng liên hệ với nhà trường.
                            </Alert>
                        )}
                        <Box component="ul" display='flex' alignItems='center' gap={1} ml={5}>
                            <li>
                                <Typography variant="body1" fontWeight={600} >
                                    Tên gói:
                                </Typography>
                            </li>
                            <Chip label={item?.package.name} color='secondary' sx={{ bgcolor: '#2F2B3DE5' }} />
                        </Box>
                        <Box component="ul" display='flex' alignItems='baseline' gap={1} ml={5}>
                            <li>
                                <Typography variant="body1" fontWeight={600}>
                                    Ngày hết hạn:
                                </Typography>
                            </li>
                            <Typography variant="body2">
                                {item?.packageExpiredAt ? new Date(item?.packageExpiredAt).toLocaleDateString('vi-VN') : 'Không xác định'}
                            </Typography>
                        </Box>
                        <Card sx={{ mt: 6 }}>
                            <CardContent sx={{ p: 5 }}>
                                <Grid container spacing={6}>
                                    <Grid size={4} gap={2} display={'flex'} flexDirection={'column'}>
                                        <Stack direction="row" alignItems="center" gap={1}>
                                            <Box
                                                bgcolor={'#F8F7FA'}
                                                color={"#2F2B3DE5"}
                                                sx={{
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 28,
                                                    minHeight: 28,
                                                }}
                                            >
                                                <Icon className="tabler-school" color='inherit' />
                                            </Box>
                                            <Typography variant="body2">Học viên</Typography>
                                        </Stack>
                                        <Typography variant="h4" fontWeight={500} color="text.primary" mb={0.5}>
                                            {item?.stats?.totalStudent ?? 0}/{item?.package.quota.maxStudent ?? 0}
                                        </Typography>
                                        <LinearProgress
                                            variant="determinate"
                                            value={
                                                (item?.stats?.totalStudent ?? 0 /
                                                    (item?.package.quota.maxStudent ?? 0)) * 100
                                            }
                                            sx={{ height: 6, borderRadius: 4 }}
                                            color="primary"
                                        />
                                    </Grid>
                                    <Grid size={4} gap={2} display={'flex'} flexDirection={'column'}>
                                        <Stack direction="row" alignItems="center" gap={1}>
                                            <Box
                                                bgcolor={'#F8F7FA'}
                                                color={"#2F2B3DE5"}
                                                sx={{
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 28,
                                                    minHeight: 28,
                                                }}
                                            >
                                                <Icon className="tabler-user" color='inherit' />
                                            </Box>
                                            <Typography variant="body2">Giáo viên</Typography>
                                        </Stack>
                                        <Typography variant="h4" fontWeight={500} color="text.primary" mb={0.5}>
                                            {item?.stats?.totalTeacher ?? 0}/{item?.package.quota.maxTeacher ?? 0}
                                        </Typography>
                                        <LinearProgress
                                            variant="determinate"
                                            value={
                                                (item?.stats?.totalTeacher ?? 0 /
                                                    (item?.package.quota.maxTeacher ?? 0)) * 100
                                            }
                                            sx={{ height: 6, borderRadius: 4 }}
                                            color="primary"
                                        />
                                    </Grid>
                                    <Grid size={4} gap={2} display={'flex'} flexDirection={'column'}>
                                        <Stack direction="row" alignItems="center" gap={1}>
                                            <Box
                                                bgcolor={'#F8F7FA'}
                                                color={"#2F2B3DE5"}
                                                sx={{
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: 28,
                                                    minHeight: 28,
                                                }}
                                            >
                                                <Icon className="tabler-door" color='inherit' />
                                            </Box>
                                            <Typography variant="body2">Lớp học</Typography>
                                        </Stack>
                                        <Typography variant="h4" fontWeight={500} color="text.primary" mb={0.5}>
                                            {item?.stats?.totalClass ?? 0}/{item?.package.quota.maxClass ?? 0}
                                        </Typography>
                                        <LinearProgress
                                            variant="determinate"
                                            value={
                                                (item?.stats?.totalClass ?? 0 /
                                                    (item?.package.quota.maxClass ?? 0)) * 100
                                            }
                                            sx={{ height: 6, borderRadius: 4 }}
                                            color="primary"
                                        />
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </CardContent>
                </Card>
                {/* Số lượt truy cập */}
                <Card>
                    <CardHeader title={<>
                        <Typography variant="h5">Số lượt truy cập</Typography>
                        <Typography variant="subtitle1">Tổng: 23,221,302 lượt</Typography>
                    </>
                    }
                        action={(
                            <Select size="small" value="1 tuần" sx={{ minWidth: 104 }}>
                                <MenuItem value="1 tuần">1 tuần</MenuItem>
                                <MenuItem value="1 tháng">1 tháng</MenuItem>
                                <MenuItem value="1 năm">1 năm</MenuItem>
                            </Select>
                        )} />
                    <CardContent>
                        <AppReactApexCharts
                            options={chartOptions}
                            series={chartSeries}
                            type="line"
                            height={260}
                        />
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
    );
};

export default Page; 
