import type { ReactNode } from 'react';

import { Box, Typography } from '@mui/material';

interface ContentHeaderProps {
    title: string;
    left?: ReactNode;
    right?: ReactNode;
}

export default function ContentHeader({ title, left, right }: ContentHeaderProps) {
    return (
        <Box>
            <Typography variant="h5">{title}</Typography>
            <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems="center" gap={{ xs: 2, md: 0 }} my={'25px'}>
                <Box width={{ xs: '100%', md: 'auto' }}>{left}</Box>
                <Box width={{ xs: '100%', md: 'auto' }}>{right}</Box>
            </Box>
        </Box>
    );
}
