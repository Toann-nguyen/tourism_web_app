'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

// MUI Imports
import { Box, Button, CircularProgress, FormControl, Grid, Icon, IconButton, Typography } from '@mui/material'

import { useDropzone } from 'react-dropzone'
import type { FileRejection } from 'react-dropzone'
import { useTranslations } from 'next-intl'

import CustomAvatar from '@core/components/mui/Avatar'

interface ImageFile {
  id: string
  file: File
  preview: string
  size: number
  uploading?: boolean
  error?: string
  isExisting?: boolean
}

interface MultiImageUploaderProps {
  label: string | React.ReactNode
  value?: (File | string)[]
  onChange?: (files: (File | string)[]) => void
  onError?: (error: string) => void
  error?: string
  required?: boolean
  accept?: string
  maxSizeMB?: number
  maxFiles?: number
  id?: string
  imageRatio?: string
  showPreview?: boolean
}

const ACCEPT_IMAGES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg']
}

function MultiImageUploader({
  label,
  value = [],
  onChange,
  onError,
  error,
  required = true,
  accept = 'image/jpeg,image/png,image/webp,image/svg+xml',
  maxSizeMB = 5,
  maxFiles = 10,
  id = 'multi-image-upload',
  imageRatio = '1:1',
  showPreview = true
}: MultiImageUploaderProps) {
  const t = useTranslations('common')
  const [images, setImages] = useState<ImageFile[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const blobUrlsRef = useRef<Set<string>>(new Set())

  const createImageFileFromFile = (file: File, isExisting = false): ImageFile => {
    const preview = URL.createObjectURL(file)

    blobUrlsRef.current.add(preview)

    return {
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      preview,
      size: file.size,
      isExisting
    }
  }

  const createImageFileFromUrl = (url: string): ImageFile => {
    const filename = url.split('/').pop() || 'image.jpg'

    return {
      id: `url-${url}-${Date.now()}`,
      file: new File([], filename, { type: 'image/jpeg' }),
      preview: url,
      size: 0,
      isExisting: true
    }
  }

  useEffect(() => {
    console.log('Value changed, reinitializing images:', value)

    blobUrlsRef.current.forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url)
      }
    })
    blobUrlsRef.current.clear()

    const initImages: ImageFile[] = []

    value?.forEach(val => {
      if (typeof val === 'string') {
        // URL string - ảnh từ server
        initImages.push(createImageFileFromUrl(val))
      } else if (val instanceof File) {
        // File object - ảnh mới được chọn
        initImages.push(createImageFileFromFile(val, false))
      }
    })

    setImages(initImages)
  }, [value])

  useEffect(() => {
    return () => {
      console.log('Cleaning up blob URLs on unmount')
      blobUrlsRef.current.forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url)
        }
      })
      blobUrlsRef.current.clear()
    }
  }, [])

  const validateFile = useCallback(
    (file: File): { valid: boolean; error?: string } => {
      const maxSizeBytes = maxSizeMB * 1024 * 1024

      if (file.size > maxSizeBytes) {
        return {
          valid: false,
          error: t('kich_thuoc_khong_vuot_mb', { mb: maxSizeMB })
        }
      }

      if (!file.type.startsWith('image/')) {
        return {
          valid: false,
          error: 'Định dạng file không hỗ trợ'
        }
      }

      return { valid: true }
    },
    [maxSizeMB, t]
  )

  const handleFilesAdded = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[] = []) => {
      // Handle rejected files
      if (rejectedFiles.length > 0) {
        const rejectionReasons = rejectedFiles
          .map(f => `${f.file.name}: ${f.errors[0]?.message || 'Unknown error'}`)
          .join(', ')

        onError?.(`File bị từ chối: ${rejectionReasons}`)

        return
      }

      // Check max files limit
      const totalFiles = images.length + acceptedFiles.length

      if (totalFiles > maxFiles) {
        onError?.(`Chỉ có thể upload tối đa ${maxFiles} ảnh`)

        return
      }

      const newImages: ImageFile[] = []

      acceptedFiles.forEach(file => {
        const validation = validateFile(file)

        if (!validation.valid) {
          onError?.(validation.error || '')

          return
        }

        // helper function, đảm bảo file có tên
        newImages.push(createImageFileFromFile(file, false))
      })

      const updatedImages = [...images, ...newImages]

      setImages(updatedImages)

      // Gửi về cả File và URL string (giữ nguyên format)
      onChange?.(updatedImages.map(img => (img.isExisting ? img.preview : img.file)))
    },
    [images, maxFiles, maxSizeMB, onChange, onError, t, validateFile]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleFilesAdded,
    accept: ACCEPT_IMAGES,
    maxSize: maxSizeMB * 1024 * 1024,
    maxFiles
  })

  const handleRemoveImage = (imageId: string) => {
    const removedImage = images.find(img => img.id === imageId)

    if (removedImage && removedImage.preview.startsWith('blob:')) {
      URL.revokeObjectURL(removedImage.preview)
      blobUrlsRef.current.delete(removedImage.preview)
    }

    const updatedImages = images.filter(img => img.id !== imageId)

    setImages(updatedImages)

    onChange?.(updatedImages.map(img => (img.isExisting ? img.preview : img.file)))
  }

  const handleClearAll = () => {
    images.forEach(img => {
      if (img.preview.startsWith('blob:')) {
        URL.revokeObjectURL(img.preview)
        blobUrlsRef.current.delete(img.preview)
      }
    })

    setImages([])
    onChange?.([])

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'

    const k = 1024
    const sizes = ['B', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
  }

  const remainingSlots = maxFiles - images.length

  return (
    <FormControl fullWidth sx={{ mb: 4 }}>
      {/* Label */}
      <Typography variant='body2' component='label' color={!error ? 'text.primary' : 'error.main'} mb={2}>
        {label}{' '}
        {required && (
          <Typography component='span' fontSize={14} lineHeight={1} color='error.main'>
            *
          </Typography>
        )}
      </Typography>

      {/* Dropzone Area */}
      <Box
        {...getRootProps()}
        sx={{
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'divider',
          borderRadius: 1,
          p: 3,
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
          transition: 'all 0.3s ease',
          mb: 3,

          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'action.hover'
          }
        }}
      >
        <input {...getInputProps()} ref={fileInputRef} />

        <CustomAvatar variant='rounded' sx={{ width: 60, height: 60, mx: 'auto', mb: 2 }}>
          <Icon className='tabler-photo-plus' fontSize='large' />
        </CustomAvatar>

        <Typography variant='h6' mb={1}>
          {isDragActive ? 'Thả ảnh vào đây' : 'Kéo ảnh vào đây'}
        </Typography>

        <Typography color='text.secondary' mb={2}>
          hoặc
        </Typography>

        <Button variant='contained' size='small' sx={{ textTransform: 'none' }}>
          Chọn ảnh từ máy tính
        </Button>

        <Typography color='text.secondary' variant='caption' display='block' mt={2}>
          Định dạng: JPG, PNG, WebP, SVG | Max {maxSizeMB}MB/ảnh | Tối đa {maxFiles} ảnh
        </Typography>

        {remainingSlots < maxFiles && (
          <Typography color='text.secondary' variant='caption' display='block' mt={1}>
            Còn lại: {remainingSlots}/{maxFiles} ảnh
          </Typography>
        )}
      </Box>

      {/* Error Message */}
      {error && (
        <Typography component='span' fontSize={14} mb={2} color='error.main'>
          ❌ {error}
        </Typography>
      )}

      {/* Images Grid */}
      {showPreview && images.length > 0 && (
        <Box mb={3}>
          <Box display='flex' justifyContent='space-between' alignItems='center' mb={2}>
            <Typography variant='body2' fontWeight={600}>
              Ảnh đã chọn ({images.length}/{maxFiles})
            </Typography>
            {images.length > 0 && (
              <Button size='small' color='error' onClick={handleClearAll}>
                Xóa tất cả
              </Button>
            )}
          </Box>

          <Grid container spacing={2}>
            {images.map(image => (
              <Grid key={image.id} size={{ xs: 6, sm: 4, md: 3, lg: 2 }}>
                <Box
                  sx={{
                    position: 'relative',
                    paddingTop: '100%',
                    borderRadius: 1,
                    overflow: 'hidden',
                    border: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'action.hover'
                  }}
                >
                  <img
                    src={image.preview}
                    alt={image.id}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />

                  {/* Remove Button */}
                  <IconButton
                    size='small'
                    onClick={() => handleRemoveImage(image.id)}
                    sx={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      color: 'white',

                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.7)'
                      }
                    }}
                  >
                    <Icon className='tabler-x' />
                  </IconButton>

                  {/* Loading Indicator */}
                  {image.uploading && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)'
                      }}
                    >
                      <CircularProgress size={30} sx={{ color: 'white' }} />
                    </Box>
                  )}

                  {/* Error Badge */}
                  {image.error && (
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        backgroundColor: 'error.main',
                        color: 'white',
                        p: 0.5,
                        fontSize: '0.7rem',
                        textAlign: 'center'
                      }}
                    >
                      {image.error}
                    </Box>
                  )}

                  {/* File Info */}
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: image.error ? '30px' : 0,
                      left: 0,
                      right: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.6)',
                      color: 'white',
                      p: 1,
                      fontSize: '0.75rem',
                      textAlign: 'center'
                    }}
                  >
                    <Typography fontSize='0.7rem' color='white' noWrap title={image.file.name}>
                      {image.file.name || image.preview.split('/').pop() || 'Image'}
                    </Typography>
                    <Typography fontSize='0.65rem' color='rgba(255,255,255,0.7)'>
                      {formatFileSize(image.size)}
                    </Typography>
                  </Box>

                  {/* Existing Image Badge */}
                  {image.isExisting && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 4,
                        left: 4,
                        backgroundColor: 'success.main',
                        color: 'white',
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        fontSize: '0.65rem',
                        fontWeight: 600
                      }}
                    >
                      Hiện có
                    </Box>
                  )}
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </FormControl>
  )
}

export default MultiImageUploader
