'use client'

import { useMemo, useState } from 'react'

import { useTranslations } from 'next-intl'

import { Box, Typography, Grid, CircularProgress } from '@mui/material'
import type { ApexOptions } from 'apexcharts'

// Component Imports
import { StatsSummaryDashboard } from '@/components/share/StatsSummaryDashboard'
import AppReactApexCharts from '@/components/share/AppReactApexCharts'
import { useDashboardStats } from '@/hooks/dashboard/useDashboard'

export default function DashboardPage() {
  const t = useTranslations('dashboard')
  const { data: response, isLoading } = useDashboardStats()
  const statsData = response?.data

  const stats = useMemo(() => {
    if (!statsData) return []

    return [
      {
        value: statsData.overview.totalVisits,
        label: t('luot_truy_cap'),
        iconBg: '#8E5DFF29',
        iconColor: 'text-blue-600',
        icon: 'tabler-eye',
        color: '#2B5DF5',
        showDivider: true,
        trend: 'up' as const,
        trendDiff: 12,
        borderBottom: '#BB9EFF'
      },
      {
        value: statsData.overview.newUsers,
        label: t('dang_ky_moi'),
        iconBg: '#FF9F4329',
        iconColor: 'text-black-600',
        icon: 'tabler-user-plus',
        color: '#FF9F43',
        showDivider: true,
        trend: 'down' as const,
        trendDiff: 3,
        borderBottom: '#FF9F4361'
      },
      {
        value: statsData.overview.itinerariesCreated,
        label: t('lich_trinh_khoi_tao'),
        iconBg: '#FF4C5129',
        iconColor: 'text-black-600',
        icon: 'tabler-calendar',
        color: '#FF4C51',
        showDivider: true,
        trend: 'up' as const,
        trendDiff: 8,
        borderBottom: '#FF4C5161'
      },
      {
        value: statsData.overview.activeUsers,
        label: t('so_luot_danh_gia'),
        iconBg: '#50BCF729',
        iconColor: 'text-black-600',
        icon: 'tabler-users',
        color: '#50BCF7',
        trend: 'neutral' as const,
        trendDiff: 0,
        borderBottom: '#50BCF761'
      }
    ]
  }, [statsData, t])

  // Line Chart - Total Users
  const lineChartOptions: ApexOptions = {
    chart: {
      type: 'area',
      height: 300,
      toolbar: {
        show: false
      },
      zoom: {
        enabled: false
      }
    },
    stroke: {
      curve: 'smooth',
      width: 3
    },
    colors: ['#FF4961', '#74A9FA'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.4,
        opacityTo: 0.1,
        stops: [0, 90, 100]
      }
    },
    dataLabels: {
      enabled: false
    },
    legend: {
      show: false
    },
    grid: {
      borderColor: 'var(--mui-palette-divider)',
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    },
    xaxis: {
      categories: [t('thang_1'), t('thang_2'), t('thang_3'), t('thang_4'), t('thang_5'), t('thang_6')],
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      labels: {
        formatter: value => {
          return value >= 1000 ? `${(value / 1000).toFixed(0)}K` : value.toString()
        }
      }
    },
    tooltip: {
      y: {
        formatter: value => {
          return value.toLocaleString()
        }
      }
    }
  }

  const lineChartSeries = useMemo(() => {
    if (!statsData) return []

    return [
      {
        name: t('nam_truoc'),
        data: statsData.userGrowth.lastYear.slice(0, 6)
      },
      {
        name: t('nam_nay'),
        data: statsData.userGrowth.thisYear.slice(0, 6)
      }
    ]
  }, [statsData, t])

  // Stacked Bar Chart - Tourist Activities
  const touristActivitiesOptions: ApexOptions = {
    chart: {
      stacked: true,
      toolbar: { show: false },
      zoom: { enabled: false }
    },
    plotOptions: {
      bar: {
        columnWidth: '35%',
        borderRadius: 8,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'all'
      }
    },
    colors: ['#7367F0', '#E0CFFE'],
    dataLabels: { enabled: false },
    legend: { show: false },
    grid: {
      borderColor: 'var(--mui-palette-divider)',
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: true } },
      padding: { top: -20, bottom: -10 }
    },
    xaxis: {
      categories: ['Sự kiện', 'Tour360', 'Điểm đến', 'Nhà hàng', 'Lưu trú', 'OCOP', 'Lễ hội', 'Phản ánh', 'Sep'],
      labels: {
        style: { fontSize: '12px', colors: 'var(--mui-palette-text-secondary)' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      show: true,
      labels: {
        style: { fontSize: '12px', colors: 'var(--mui-palette-text-secondary)' }
      }
    }
  }

  const touristActivitiesSeries = [
    { name: 'Online', data: [160, 210, 110, 230, 130, 290, 160, 100, 160] },
    { name: 'Offline/Phone', data: [310, 260, 360, 210, 310, 160, 360, 310, 310] }
  ]

  const interestAreaOptions: ApexOptions = {
    chart: {
      type: 'area',
      toolbar: { show: false },
      zoom: { enabled: false }
    },
    colors: ['#28C76F', '#A9FFD5'],
    stroke: { curve: 'straight', width: 0 },
    legend: { show: false },
    dataLabels: { enabled: false },
    fill: { type: 'solid', opacity: 0.6 },
    grid: {
      show: true,
      borderColor: 'var(--mui-palette-divider)',
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: true } },
      padding: { top: 0, right: 0, bottom: 0, left: 10 }
    },
    xaxis: {
      labels: { show: false },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: { show: false },
    tooltip: {
      fixed: { enabled: false },
      x: { show: false },
      y: { title: { formatter: () => '' } },
      marker: { show: false }
    }
  }

  const interestAreaSeries = [
    { name: 'Online', data: [10, 30, 20, 50, 40, 60, 50, 80] },
    { name: 'Offline/Phone', data: [20, 40, 30, 60, 50, 70, 60, 90] }
  ]

  const [activeType, setActiveType] = useState<number>(0)

  // Bar Chart - Tourism Types
  const tourismTypesOptions: ApexOptions = {
    chart: {
      type: 'bar',
      height: 270,
      toolbar: {
        show: false
      },
      parentHeightOffset: 0
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '20%',
        borderRadius: 4,
        borderRadiusApplication: 'end',
        distributed: false
      }
    },
    dataLabels: {
      enabled: false
    },
    colors: ['#8C57FF'],
    grid: {
      borderColor: 'var(--mui-palette-divider)',
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      },
      padding: {
        top: -10,
        bottom: -10
      }
    },
    xaxis: {
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
      labels: {
        style: {
          fontSize: '13px',
          colors: 'var(--mui-palette-text-secondary)'
        }
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      labels: {
        formatter: value => {
          return value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value.toString()
        },
        style: {
          fontSize: '13px',
          colors: 'var(--mui-palette-text-secondary)'
        }
      }
    }
  }

  const tourismTypesSeries = [
    {
      name: t('lua_chon'),
      data: [40000, 10000, 23000, 26000, 18000, 10500, 4000, 15000, 18000]
    }
  ]

  if (isLoading) {
    return (
      <Box display='flex' justifyContent='center' alignItems='center' minHeight={400}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box display='flex' flexDirection='column' gap={6} flex={1}>
      <Box>
        <Box className='hidden xl:block'>
          <StatsSummaryDashboard stats={stats} />
        </Box>
        <Box className='grid grid-cols-1 md:grid-cols-2 gap-4 xl:hidden'>
          {stats.map((stat, index) => (
            <StatsSummaryDashboard key={index} stats={[stat]} />
          ))}
        </Box>
      </Box>

      <Grid container>
        <Grid size={{ xs: 12 }}>
          <Box className='common-paper' p={6} bgcolor='background.paper' borderRadius={2}>
            <Box mb={4} display='flex' justifyContent='space-between' alignItems='flex-start'>
              <Box>
                <Typography variant='h4' sx={{ fontWeight: 600, color: '#2F2B3DE5' }} color='text.secondary' mb={1}>
                  {t('tong_nguoi_dung')}
                </Typography>
                <Box display='flex' alignItems='center' gap={1}>
                  <Typography variant='h1' fontWeight={700}>
                    {statsData?.userGrowth.thisYear
                      .slice(0, 6)
                      .reduce((a, b) => a + b, 0)
                      .toLocaleString() || '0'}
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      color: 'success.main',
                      bgcolor: 'success.lighter',
                      px: 1,
                      py: 0.5,
                      borderRadius: 1
                    }}
                  >
                    <i className='tabler-trending-up' style={{ fontSize: '1.2rem' }} />
                  </Box>
                </Box>
              </Box>
              <Box display='flex' gap={6} alignItems='center'>
                <Box display='flex' flexDirection='column' alignItems='center'>
                  <Typography variant='body2' fontWeight={600} sx={{ color: '#2F2B3DE5', mb: 0.5 }}>
                    {statsData?.userGrowth.thisYear
                      .slice(0, 6)
                      .reduce((a, b) => a + b, 0)
                      .toLocaleString() || '0'}
                  </Typography>

                  <Box display='flex' alignItems='center' gap={1.5}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: '#7367F0'
                      }}
                    />
                    <Typography variant='body2' color='text.secondary'>
                      {t('nam_nay')}
                    </Typography>
                  </Box>
                </Box>

                <Box display='flex' flexDirection='column' alignItems='center'>
                  <Typography variant='body2' fontWeight={600} sx={{ color: '#2F2B3DE5', mb: 0.5 }}>
                    {statsData?.userGrowth.lastYear
                      .slice(0, 6)
                      .reduce((a, b) => a + b, 0)
                      .toLocaleString() || '0'}
                  </Typography>

                  <Box display='flex' alignItems='center' gap={1.5}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: '#FF4C51'
                      }}
                    />
                    <Typography variant='body2' color='text.secondary'>
                      {t('nam_truoc')}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
            <AppReactApexCharts type='area' height={300} options={lineChartOptions} series={lineChartSeries} />
          </Box>
        </Grid>
      </Grid>

      <Grid container spacing={6}>
        <Grid size={{ xs: 12, lg: 12 }}>
          <Box className='common-paper' p={6} bgcolor='background.paper' borderRadius={2}>
            <Box mb={4}>
              <Typography variant='h5' fontWeight={600}>
                {t('loai_hinh_du_lich')}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {t('du_lieu_cac_thang_trong_nam')} {new Date().getFullYear()}
              </Typography>
            </Box>
            <AppReactApexCharts type='bar' height={350} options={tourismTypesOptions} series={tourismTypesSeries} />
            <Box display='flex' flexDirection='column' alignItems='center' gap={4} mt={4}>
              <Box display='flex' gap={4} flexWrap='wrap' justifyContent='center'>
                {(statsData?.tourismTypes.categories || []).concat([t('khac')]).map((category, index) => {
                  const icons = ['tabler-confetti', 'tabler-beach', 'tabler-building-church', 'tabler-apps']
                  const otherIndex = statsData?.tourismTypes.categories?.length || 0
                  const isActive = activeType === index || (index === otherIndex && activeType > index)

                  return (
                    <Box
                      key={index}
                      onClick={() => setActiveType(index)}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 2,
                        p: 4,
                        minWidth: 100,
                        cursor: 'pointer',
                        borderRadius: 1,
                        border: theme => `1px solid ${isActive ? '#8C57FF' : theme.palette.divider}`,
                        bgcolor: isActive ? '#8C57FF0D' : 'transparent',
                        color: isActive ? '#8C57FF' : 'text.primary',
                        transition: 'all 0.2s ease-in-out'
                      }}
                    >
                      <Box
                        className={icons[index % icons.length]}
                        sx={{
                          fontSize: '1.5rem',
                          color: isActive ? '#8C57FF' : 'text.secondary'
                        }}
                      />
                      <Typography
                        variant='body2'
                        fontWeight={isActive ? 600 : 400}
                        color={isActive ? '#8C57FF' : 'text.primary'}
                      >
                        {category}
                      </Typography>
                    </Box>
                  )
                })}
              </Box>

              {activeType >= (statsData?.tourismTypes.categories?.length || 0) && (
                <Box display='flex' gap={4} flexWrap='wrap' justifyContent='center'>
                  {['Tour 360', 'OCOP'].map((sub, index) => {
                    const baseIndex = statsData?.tourismTypes.categories?.length || 0
                    const currentIndex = baseIndex + 1 + index
                    const isActive = activeType === currentIndex
                    const icons = ['tabler-360-view', 'tabler-shopping-bag']

                    return (
                      <Box
                        key={index}
                        onClick={() => setActiveType(currentIndex)}
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 2,
                          p: 4,
                          minWidth: 100,
                          cursor: 'pointer',
                          borderRadius: 1,
                          border: theme => `1px solid ${isActive ? '#8C57FF' : theme.palette.divider}`,
                          bgcolor: isActive ? '#8C57FF0D' : 'transparent',
                          color: isActive ? '#8C57FF' : 'text.primary',
                          transition: 'all 0.2s ease-in-out'
                        }}
                      >
                        <Box
                          className={icons[index]}
                          sx={{
                            fontSize: '1.5rem',
                            color: isActive ? '#8C57FF' : 'text.secondary'
                          }}
                        />
                        <Typography
                          variant='body2'
                          fontWeight={isActive ? 600 : 400}
                          color={isActive ? '#8C57FF' : 'text.primary'}
                        >
                          {sub}
                        </Typography>
                      </Box>
                    )
                  })}
                </Box>
              )}
            </Box>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, lg: 12 }}>
          <Box className='common-paper' p={6} bgcolor='background.paper' borderRadius={2}>
            <Box mb={4} display='flex' justifyContent='space-between' alignItems='center'>
              <Box>
                <Typography variant='h5' fontWeight={600} mb={1}>
                  {t('luot_quan_tam_dich_vu')}
                </Typography>
                <Box display='flex' alignItems='center' gap={4}>
                  <Box display='flex' alignItems='center' gap={1}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#7367F0' }} />
                    <Typography variant='body2' color='text.secondary'>
                      {t('online')}
                    </Typography>
                  </Box>
                  <Box display='flex' alignItems='center' gap={1}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#E0CFFE' }} />
                    <Typography variant='body2' color='text.secondary'>
                      {t('offline_phone')}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Box display='flex' alignItems='center' gap={1}>
                <Typography variant='h3' fontWeight={500}>
                  94021
                </Typography>
                <Box color='success.main' display='flex'>
                  <i className='tabler-trending-up' />
                </Box>
              </Box>
            </Box>

            <Grid container spacing={6}>
              <Grid size={{ xs: 12, md: 8 }}>
                <AppReactApexCharts
                  type='bar'
                  height={350}
                  options={touristActivitiesOptions}
                  series={touristActivitiesSeries}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Box borderLeft={theme => `1px solid ${theme.palette.divider}`} pl={{ md: 6 }}>
                  <Box display='flex' justifyContent='flex-end' mb={4}>
                    <Box
                      sx={{
                        bgcolor: 'action.hover',
                        px: 3,
                        py: 1,
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer'
                      }}
                    >
                      <Typography variant='body2'>2023</Typography>
                      <i className='tabler-chevron-down' style={{ fontSize: '1rem' }} />
                    </Box>
                  </Box>
                  <AppReactApexCharts
                    type='area'
                    height={200}
                    options={interestAreaOptions}
                    series={interestAreaSeries}
                  />
                  <Box mt={4} display='flex' justifyContent='space-between'>
                    <Box>
                      <Typography variant='h6' align='center'>
                        56,800
                      </Typography>
                      <Box display='flex' alignItems='center' gap={1} mt={0.5}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#28C76F' }} />
                        <Typography variant='caption' color='text.secondary'>
                          {t('online')}
                        </Typography>
                      </Box>
                    </Box>
                    <Box>
                      <Typography variant='h6' align='center'>
                        56,800
                      </Typography>
                      <Box display='flex' alignItems='center' gap={1} mt={0.5}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#A9FFD5' }} />
                        <Typography variant='caption' color='text.secondary'>
                          {t('offline_phone')}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}
