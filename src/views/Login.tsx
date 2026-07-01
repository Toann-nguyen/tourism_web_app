'use client'

// React Imports
import { useState } from 'react'

// Next Imports
import { useRouter, useSearchParams } from 'next/navigation'

// MUI Imports
import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'

// Component Imports
import { useForm, Controller } from 'react-hook-form'

import { zodResolver } from '@hookform/resolvers/zod'

import * as z from 'zod'

import { signIn } from 'next-auth/react'

import { Alert } from '@mui/material'

import Link from '@components/Link'
import Logo from '@components/layout/shared/Logo'
import CustomTextField from '@core/components/mui/TextField'

// React Hook Form + Zod

// Styled Custom Components
const GradientBackground = styled('div')(() => ({
  minHeight: '100vh',
  minWidth: '100vw',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'radial-gradient(ellipse at top left, #c6b6f7 0%, #e7d6f7 50%, #b6b6f7 100%)',
  position: 'fixed',
  inset: 0,
  zIndex: 0
}))

const CenteredCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(12),
  borderRadius: theme.shape.borderRadius * 2,
  boxShadow: theme.shadows[8],
  minWidth: 460,
  maxWidth: 484,
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  position: 'relative',
}))

// Zod schema for login form validation
const loginSchema = z.object({
  username: z.string().min(1, 'Vui lòng nhập tên người dùng'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
  rememberMe: z.boolean().default(false)
});

// Type-safe schema types
type LoginSchema = z.infer<typeof loginSchema>;

const LoginV2 = () => {
  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Hooks
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  // Set up form
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
      rememberMe: false
    },
    mode: 'onBlur'
  })

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const onSubmit = async (data: LoginSchema) => {
    try {
      setIsLoading(true)
      setError(null)

      const result = await signIn('credentials', {
        username: data.username,
        password: data.password,
        redirect: false
      })

      if (result?.error) {
        setError('Invalid username or password')

        return
      }

      router.push(callbackUrl)
    } catch (err) {
      setError('An error occurred during login')
      console.log('Login error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <GradientBackground>
      <CenteredCard elevation={8}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          <div style={{ marginBottom: 16 }}><Logo /></div>
          <div className='w-full'>
            <Typography variant='h4' sx={{ fontWeight: 600, mb: 1, mt: 2 }}>Welcome</Typography>
            <Typography sx={{ color: 'text.secondary', mb: 4 }}>
              Hãy đăng nhập vào tài khoản của bạn.
            </Typography>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }} icon={false}>
                {error}
              </Alert>
            )}
            <form
              noValidate
              autoComplete='off'
              onSubmit={handleSubmit(onSubmit)}
              style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}
            >
              <Controller
                name="username"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    autoFocus
                    fullWidth
                    label={<>Tên người dùng <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                    placeholder='Nhập tên người dùng'
                    error={!!errors.username}
                    helperText={errors.username?.message}
                    disabled={isLoading}
                  />
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label={<>Mật khẩu <Typography component="span" fontSize={14} lineHeight={1} color="error.main">*</Typography></>}
                    placeholder='Nhập mật khẩu'
                    type={isPasswordShown ? 'text' : 'password'}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    disabled={isLoading}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton
                              edge='end'
                              onClick={handleClickShowPassword}
                              onMouseDown={e => e.preventDefault()}
                              disabled={isLoading}
                            >
                              <i className={isPasswordShown ? 'tabler-eye-off' : 'tabler-eye'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }
                    }}
                  />
                )}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Controller
                  name="rememberMe"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                          disabled={isLoading}
                        />
                      }
                      label='Ghi nhớ tôi'
                    />
                  )}
                />
                <Typography className='text-end' color='primary.main' component={Link} href='#'>
                  Quên mật khẩu?
                </Typography>
              </div>
              <Button
                fullWidth
                variant='contained'
                loading={isLoading}
                loadingPosition='start'
                type='submit'
                sx={{ mt: 1, mb: 2, fontWeight: 600, fontSize: 16 }}
                disabled={isLoading}
              >
                Đăng nhập
              </Button>
            </form>
          </div>
        </div>
      </CenteredCard>
    </GradientBackground>
  )
}

export default LoginV2
