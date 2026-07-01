'use client'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { styled } from '@mui/material/styles'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'


// Type Imports
import type { SystemMode } from '@core/types'

const GradientBackground = styled('div')(() => ({
  minHeight: '100vh',
  minWidth: '100vw',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'radial-gradient(ellipse at top left, #c6b6f7 0%, #e7d6f7  50%, #b6b6f7 100%)',
  position: 'fixed',
  inset: 0,
  zIndex: 0
}))

const NotFound = ({ }: { mode: SystemMode }) => {

  return (
    <GradientBackground>
      <div className='flex items-center flex-col text-center'>
        <img
          alt='error-404-illustration'
          src='/images/404.png'
          className='object-cover bs-[250px]'
        />
        <div className='flex flex-col gap-4 is-[90vw] sm:is-[unset] mbe-16'>
          <Typography variant='h4' color='text.primary'>
            Không tìm thấy trang
          </Typography>
          <Typography variant='body1'>Chúng tôi không thể tìm thấy trang bạn đang tìm kiếm. Vui lòng thử lại</Typography>
        </div>
        <Button href='/dashboard' component={Link} variant='contained'>
          Trở về trang chủ
        </Button>
      </div>
    </GradientBackground>
  )
}

export default NotFound
