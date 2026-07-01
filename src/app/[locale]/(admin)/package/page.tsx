"use client"

import { useState, useEffect, useCallback } from 'react';

import { useDebounce } from 'react-use';

import { Box, Paper, MenuItem, InputAdornment, Typography, TableRow, TableCell, Chip, Switch, IconButton, Tooltip, Button } from '@mui/material';

import { useDialogs } from '@toolpad/core/useDialogs';

import CustomTextField from '@core/components/mui/TextField';
import type { Column } from '@/components/share/ContentTable';
import ContentTable from '@/components/share/ContentTable';
import ContentPagination from '@/components/share/ContentPagination';
import ContentHeader from '@/components/share/ContentHeader';
import { useActions } from '@/app/[locale]/(admin)/package/actions';
import { useAppActions } from '@/utils/use-app-actions';
import PackageForm from './_form';

// API
import { packageService, PackageStatus } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import type { PackageGetResponseDto, PackageListQueryParams } from '@/lib/api';
import CustomIconButton from '@/@core/components/mui/IconButton';

type Row = PackageGetResponseDto;

export default function Page() {
  const dialogs = useDialogs();
  const { showNotification } = useAppActions();
  const { handleDelete, handleLock, handleUnLock, loading: actionLoading } = useActions();

  // State for pagination and filtering
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);


  const [statusFilter, setStatusFilter] = useState<PackageStatus | 'all'>('all');

  const {
    pagination,
    data: tableData,
    loading: loadingTable,
    execute: fetchTable,
  } = useApi(packageService.list);

  const totalEntries = pagination?.total ?? 0;

  const handleFetchTable = useCallback(() => {
    const params: PackageListQueryParams = {
      page: page + 1, // API uses 1-based pagination
      perPage: rowsPerPage,
      search: debouncedSearchTerm || undefined,
      status: statusFilter === 'all' ? undefined : statusFilter,
    };

    fetchTable(params);
  }, [page, rowsPerPage, debouncedSearchTerm, statusFilter, fetchTable]);

  useEffect(() => {
    handleFetchTable();
  }, [handleFetchTable]);

  const openAddDialog = (isEdit: boolean, data?: Row) => {
    dialogs.open(PackageForm, {
      onSubmit: (success: boolean) => {
        if (success) {
          showNotification({
            message: isEdit ? 'Cập nhật gói dịch vụ thành công!' : 'Tạo gói dịch vụ mới thành công!',
            title: 'Thành công!',
          });

          handleFetchTable();
        }
      },
      data,
      isEdit
    });
  };

  const handleDeleteItem = async (data: Row) => {
    const success = await handleDelete(data._id);

    if (success) {
      handleFetchTable();
    }
  };

  const handleToggleItemStatus = async (data: Row) => {
    const isActive = data.status === PackageStatus.active;

    let success = false;

    if (isActive) {
      success = await handleLock(data._id);
    } else {
      success = await handleUnLock(data._id);
    }

    if (success) {
      handleFetchTable();
    }
  };

  const columns: Column[] = [
    { width: 60, align: 'center', label: 'STT' },
    { width: 220, label: 'TÊN GÓI' },
    { align: 'right', label: 'LỚP HỌC TỐI ĐA' },
    { align: 'right', label: 'GIÁO VIÊN TỐI ĐA' },
    { align: 'right', label: 'HỌC VIÊN TỐI ĐA' },
    { align: 'center', label: 'TRẠNG THÁI' },
    { label: 'NGÀY TẠO' },
    { width: 140, label: '' },
  ];

  const renderRow = (row: Row, idx: number) => {
    const isActive = row.status === PackageStatus.active;
    const globalIndex = page * rowsPerPage + idx + 1;

    return (
      <TableRow key={row._id} hover sx={{ height: 50 }}>
        <TableCell align='center'>{globalIndex}</TableCell>
        <TableCell>
          <Typography className='w-[220px] truncate' color='text.primary' variant="body1" fontWeight={600}>
            {row.name}
          </Typography>
        </TableCell>
        <TableCell align='right'>{row.quota.maxClass}</TableCell>
        <TableCell align='right'>{row.quota.maxTeacher}</TableCell>
        <TableCell align='right'>{row.quota.maxStudent}</TableCell>
        <TableCell align='center'>
          <Chip
            label={row.status === PackageStatus.active ? 'Hoạt động' : 'Tạm dừng'}
            color={isActive ? 'success' : 'error'}
            variant='tonal'
          />
        </TableCell>
        <TableCell>{new Date(row.createdAt).toLocaleDateString('vi-VN')}</TableCell>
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
              title='Sửa'
            >
              <IconButton
                onClick={() => openAddDialog(true, row)}
                disabled={actionLoading.deleting}
              >
                <i className='tabler-pencil' />
              </IconButton>
            </Tooltip>
            <Tooltip
              placement='top'
              title='Xóa'
            >
              <IconButton
                onClick={() => handleDeleteItem(row)}
                loading={actionLoading.deleting}
              >
                <i className='tabler-trash' />
              </IconButton>
            </Tooltip>
          </Box>
        </TableCell>
      </TableRow>
    );
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPage(0); // Reset to first page when searching
  };

  const handleStatusFilterChange = (value: PackageStatus | 'all') => {
    setStatusFilter(value);
    setPage(0); // Reset to first page when filtering
  };

  const headerLeft = (
    <Box display="flex" gap={2}>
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
        placeholder="Tìm gói dịch vụ"
        sx={{ minWidth: 300 }}
        value={searchTerm}
        onChange={(e) => handleSearch(e.target.value)}
      />
      <CustomTextField
        select
        value={statusFilter}
        onChange={(e) => handleStatusFilterChange(e.target.value as PackageStatus | 'all')}
        sx={{ minWidth: 160 }}
      >
        <MenuItem value="all">Tất cả trạng thái</MenuItem>
        <MenuItem value={PackageStatus.active}>Hoạt động</MenuItem>
        <MenuItem value={PackageStatus.suspended}>Tạm dừng</MenuItem>
      </CustomTextField>
    </Box>
  );

  const headerRight = (
    <>
      <Tooltip
        placement='top'
        title='Tạo gói dịch vụ'
      >

        <CustomIconButton
          variant="contained"
          className='flex md:hidden'
          color="primary"
          onClick={() => openAddDialog(false)}
        >
          <i className='tabler-plus' />
        </CustomIconButton>
      </Tooltip>
      <Button
        variant="contained"
        startIcon={<i className='tabler-plus' />}
        color="primary"
        className='hidden md:flex'
        sx={{ width: 175, height: 40 }}
        onClick={() => openAddDialog(false)}
      >
        Tạo gói dịch vụ
      </Button>
    </>
  );

  return (
    <Box display="flex" flexDirection="column" gap={6} flex={1}>
      <Paper className='flex flex-col flex-1 p-0 common-paper' elevation={0}>
        <Box p={6} pb={0}>
          <ContentHeader title="Các gói dịch vụ" left={headerLeft} right={headerRight} />
        </Box>
        <Box flex={1} display='flex' flexDirection='column'>
          <ContentTable
            columns={columns}
            rows={tableData ?? []}
            loading={loadingTable}
            renderRow={renderRow}
            emptyText="Chưa có dữ liệu."
          />
          <ContentPagination
            page={page}
            rowsPerPage={rowsPerPage}
            count={totalEntries}
            onPageChange={(newPage) => setPage(newPage)}
            onRowsPerPageChange={e => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </Box>
      </Paper>
    </Box>
  );
}
