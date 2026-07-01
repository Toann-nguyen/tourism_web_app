import React from 'react'

import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

interface Stat {
  value: number
  label: string
  iconBg: string
  iconColor: string
  icon: string | React.ReactNode
  showDivider?: boolean
}

interface StatsSummaryProps {
  stats: Stat[]
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({ stats }) => {
  return (
    <Box display='flex' gap={4}>
      {stats.map((stat, idx) => (
        <Paper
          key={idx}
          className='common-paper'
          elevation={0}
          sx={{
            flex: 1,
            p: 3,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Box
            sx={{
              backgroundColor: stat.iconBg,
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 60,
              height: 60,
              minWidth: 60,
              minHeight: 60
            }}
          >
            {typeof stat.icon === 'string' ? <i className={`${stat.icon} ${stat.iconColor} text-2xl`} /> : stat.icon}
          </Box>
          <Box>
            <Typography
              variant='h5'
              sx={{
                fontSize: '35px',
                fontWeight: 500,
                color: '#2F2B3DE5',
                lineHeight: 1.2,
                ml: 1,
                mb: 0.5
              }}
            >
              {stat.value}
            </Typography>
            <Typography
              variant='body2'
              sx={{
                fontSize: '20px',
                color: 'text.secondary',
                ml: 1,
                mb: 0.5
              }}
            >
              {stat.label}
            </Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  )
}
