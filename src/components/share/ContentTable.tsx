import type { ReactNode } from 'react';

import { Table, TableHead, TableBody, TableCell, TableRow, TableContainer, CircularProgress } from '@mui/material';

export interface Column {
    label?: string | ReactNode;
    width?: number | string;
    align?: 'left' | 'center' | 'right';
}

interface ContentTableProps {
    columns: Column[];
    loading?: boolean;
    rows: any[];
    renderRow: (row: any, idx: number) => ReactNode;
    emptyText?: string;
    calcheight?: number;
}

export default function ContentTable({ loading, columns, rows, renderRow, emptyText = 'Chưa có dữ liệu.', calcheight = 350 }: ContentTableProps) {
    return (
        <TableContainer
            className='border-divider border-y'
            sx={{
                flex: 1,
                overflowX: 'auto',
                display: loading || rows.length === 0 ? 'flex' : 'block',
                maxHeight: `calc(100vh - ${calcheight}px)`,
            }}
        >
            <Table stickyHeader sx={{ minWidth: 1024 }} size='small'>
                <TableHead>
                    <TableRow sx={{ height: 52 }}>
                        {columns.map((col, idx) => (
                            <TableCell key={idx} width={col.width} align={col.align} padding='none'>
                                {col.label}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} align="center" sx={{ color: 'text.secondary', border: 'none' }}>
                                <CircularProgress />
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} align="center" sx={{ color: 'text.secondary', border: 'none' }}>
                                    {emptyText}
                                </TableCell>
                            </TableRow>
                        ) : (
                            rows.map((row, idx) => renderRow(row, idx))
                        )
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
} 
