'use client';

import type { ChangeEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

// MUI Imports
import { Box, Button, FormControl, Icon, Typography } from '@mui/material';

import { useTranslations } from 'next-intl';

import TourismThumbnailPlaceHolder from '@/views/tourism/TourismThumbnailPlaceHolder'
import CustomAvatar from '@core/components/mui/Avatar';

type ImageType = 'avatar' | 'thumbnail';

const avatarPlaceholder = (
  <CustomAvatar variant="rounded" sx={{ width: '100%', height: '100%', backgroundColor: '#EEEDF0' }}>
    <Icon className="tabler-photo" fontSize="large" />
  </CustomAvatar>
);

const thumbnailPlaceholder = <TourismThumbnailPlaceHolder />;

interface ImageUploadFieldProps {
  label: string | React.ReactNode;
  value?: string | File;
  onChange?: (file: File | string) => void;
  onError?: (error: string) => void;
  error?: string;
  previewAltText?: string;
  required?: boolean;
  accept?: string;
  maxSizeMB?: number;
  id?: string;
  imageType?: ImageType;
  imageRatio?: string;
}

function ImageUploadField({
  label,
  value,
  onChange,
  onError,
  error,
  previewAltText,
  required = true,
  accept = 'image/jpeg,image/png,image/svg+xml',
  maxSizeMB = 1,
  id = 'image-upload',
  imageType = 'avatar',
  imageRatio = '1:1',
}: ImageUploadFieldProps) {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const width = imageType === 'avatar' ? 80 : 320;
  const height = imageType === 'avatar' ? 80 : 200;
  const placeholder = imageType === 'avatar' ? avatarPlaceholder : thumbnailPlaceholder;

  // Update preview when value changes
  const t = useTranslations('common');
  const resolvedPreviewAltText = previewAltText || t('image_preview');

  useEffect(() => {
    if (value && typeof value === 'string') {
      setPreviewSrc(value);
    } else if (value instanceof File) {
      setPreviewSrc(URL.createObjectURL(value));
    } else if (!value) {
      setPreviewSrc(null);
    }
  }, [value]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const file = e.target.files[0];
      const maxSizeBytes = maxSizeMB * 1024 * 1024;

      if (file.size > maxSizeBytes) {
        onError?.(t('kich_thuoc_khong_vuot_mb', { mb: maxSizeMB }));

        return;
      }

      if (onChange) {
        onChange(file);
      } else {
        setPreviewSrc(URL.createObjectURL(file));
      }
    }
  };

  const handleClearImage = () => {
    setPreviewSrc(null);
    onChange?.('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <FormControl fullWidth sx={{ mb: 4 }}>
      <Typography variant="body2" component="label" color={!error ? 'text.primary' : 'error.main'}>
        {label}{' '}
        {required && (
          <Typography component="span" fontSize={14} lineHeight={1} color="error.main">
            *
          </Typography>
        )}
      </Typography>

      <Box display="flex" alignItems="center" gap={2} my={4}>
        <Box
          component="label"
          htmlFor={id}
          sx={{
            width,
            height,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            overflow: 'hidden',
            cursor: 'pointer',
          }}
        >
          {previewSrc ? (
            <img
              src={previewSrc}
              alt={resolvedPreviewAltText}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            placeholder
          )}
        </Box>
        <Box>
          <input
            accept={accept}
            style={{ display: 'none' }}
            id={id}
            type="file"
            onChange={handleFileChange}
            ref={fileInputRef}
          />
          <Button variant="tonal" color="secondary" size="small" onClick={handleClearImage} disabled={!previewSrc}>
            {t('xoa_anh')}
          </Button>
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary" display="block">
              {t('ti_le', { ratio: imageRatio })}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              {t('dinh_dang_jpg_png_svg')}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              {t('kich_thuoc_toi_da_mb', { mb: maxSizeMB })}
            </Typography>
          </Box>
        </Box>
      </Box>
      {error && (
        <Typography component="span" fontSize={14} mt={1} color="error.main">
          {error}
        </Typography>
      )}
    </FormControl>
  );
}

export default ImageUploadField;
