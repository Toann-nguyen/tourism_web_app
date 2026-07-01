'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'

// eslint-disable-next-line import/order
import { useTranslations } from 'next-intl'

import { mediaUploadService, type MediaFileItem } from '@/lib/api/services/media-upload.service'
import { UploadStatus } from '@/lib/api/utils/enum'

interface MultiMediaUploaderProps {
  label?: string | React.ReactNode
  value?: MediaFileItem[]
  onChange?: (items: MediaFileItem[]) => void
  maxFiles?: number
}

interface FileRowProps {
  item: MediaFileItem
  onRemove: (id: string) => void
  onToggleStar: (id: string) => void
}

const FileRow: React.FC<FileRowProps> = ({ item, onRemove, onToggleStar }) => {
  const isVideo = item.file?.type.startsWith('video/') ?? false
  const t = useTranslations('common')

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 14px',
        borderRadius: 10,
        border: `1.5px solid ${item.starred ? '#7367F0' : '#e5e7eb'}`,
        background: '#fff',
        transition: 'border-color 0.2s',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Star button - Đã hoạt động như radio (chỉ 1 cái được chọn) */}
      <button
        type='button'
        onClick={() => onToggleStar(item.id)}
        style={{
          background: item.starred ? '#7367F0' : 'transparent',
          border: `1.5px solid ${item.starred ? '#7367F0' : '#d1d5db'}`,
          borderRadius: 8,
          width: 32,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
          transition: 'all 0.2s',
          color: item.starred ? '#fff' : '#9ca3af'
        }}
      >
        ★
      </button>

      {/* Thumbnail */}
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 8,
          overflow: 'hidden',
          flexShrink: 0,
          background: '#f3f4f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {item.preview ? (
          <img src={item.preview} alt='' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span style={{ fontSize: 20 }}>{isVideo ? '🎬' : '📄'}</span>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontWeight: 500,
            fontSize: 14,
            color: '#111827',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {item.file?.name}
        </div>
        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2, display: 'flex', gap: 8, alignItems: 'center' }}>
          <span>{item.file ? mediaUploadService.formatSize(item.file.size) : ''}</span>
          {item.status === UploadStatus.DONE && <span style={{ color: '#7367F0' }}>✓ {t('done')}</span>}
          {item.status === UploadStatus.ERROR && <span style={{ color: '#ef4444' }}>✗ {item.error}</span>}
        </div>
      </div>

      {/* Remove */}
      <button
        type='button'
        onClick={() => onRemove(item.id)}
        style={{
          background: 'transparent',
          border: '1.5px solid #e5e7eb',
          borderRadius: '50%',
          width: 28,
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          color: '#9ca3af',
          fontSize: 16,
          flexShrink: 0,
          transition: 'all 0.2s'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = '#ef4444'
          e.currentTarget.style.color = '#ef4444'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = '#e5e7eb'
          e.currentTarget.style.color = '#9ca3af'
        }}
      >
        ×
      </button>
    </div>
  )
}

const MediaUpload: React.FC<MultiMediaUploaderProps> = ({
  label = 'Tải lên phương tiện',
  value = [],
  onChange,
  maxFiles = 10
}) => {
  const t = useTranslations('common')
  const [items, setItems] = useState<MediaFileItem[]>(value)
  const [dragging, setDragging] = useState<boolean>(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (value && value.length !== items.length) {
      setItems(value)
    }
  }, [value, items.length])

  const addFiles = useCallback(
    async (rawFiles: File[]) => {
      const newItems: MediaFileItem[] = []

      for (const file of rawFiles) {
        const { valid, error } = mediaUploadService.validate(file)
        const preview = valid ? await mediaUploadService.createPreview(file) : null

        newItems.push({
          id: mediaUploadService.generateId(),
          file,
          raw: file,
          preview,
          status: valid ? UploadStatus.DONE : UploadStatus.ERROR,
          error: valid ? null : error,
          progress: 100,
          starred: false
        })
      }

      const updatedItems = [...items, ...newItems].slice(0, maxFiles)

      const hasStarred = updatedItems.some(i => i.starred)

      if (!hasStarred && updatedItems.length > 0) {
        const firstValid = updatedItems.find(i => i.status === UploadStatus.DONE)

        if (firstValid) firstValid.starred = true
      }

      setItems(updatedItems)
      onChange?.(updatedItems)
    },
    [items, maxFiles, onChange]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setDragging(false)

      if (e.dataTransfer.files) {
        addFiles(Array.from(e.dataTransfer.files))
      }
    },
    [addFiles]
  )

  const handleRemove = (id: string) => {
    const next = items.filter(i => i.id !== id)

    const removedItem = items.find(i => i.id === id)

    if (removedItem?.starred && next.length > 0) {
      const firstValid = next.find(i => i.status === UploadStatus.DONE)

      if (firstValid) firstValid.starred = true
    }

    setItems(next)
    onChange?.(next)
  }

  const handleToggleStar = (id: string) => {
    const next = items.map(i => ({
      ...i,
      starred: i.id === id
    }))

    setItems(next)
    onChange?.(next)
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", width: '100%' }}>
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', padding: 20 }}>
        <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600, color: '#111827' }}>{label}</h3>

        <div style={{ marginBottom: 16 }}>
          <p style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 500, color: '#374151' }}>{t('upload_media')}</p>

          <div
            onDragOver={e => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            style={{
              border: `2px dashed ${dragging ? '#7367F0' : '#d1d5db'}`,
              borderRadius: 12,
              padding: '36px 24px',
              textAlign: 'center',
              cursor: 'pointer',
              background: dragging ? '#f0fdf4' : '#fafafa',
              transition: 'all 0.2s'
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 12, color: '#9ca3af' }}>
              <svg
                width='48'
                height='48'
                viewBox='0 0 48 48'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
                style={{ margin: '0 auto' }}
              >
                <path
                  d='M24 32V16M24 16L18 22M24 16L30 22'
                  stroke='#9CA3AF'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
                <path
                  d='M40 32V34C40 37.3137 37.3137 40 34 40H14C10.6863 40 8 37.3137 8 34V32'
                  stroke='#9CA3AF'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </div>
            <p style={{ margin: '0 0 6px', fontWeight: 500, fontSize: 15, color: '#374151' }}>
              {t('drag_and_drop_files_here_or_click_to_upload')}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: '#9ca3af', lineHeight: 1.6 }}>
              {t('image_3_2_ratio_supported_formats_jpg_png_svg_maximum_size_5mb')}
              {t('video_3_2_ratio_supported_formats_mp4_maximum_size_25mb')}
            </p>
          </div>

          <input
            ref={inputRef}
            type='file'
            multiple
            accept='.jpg,.jpeg,.png,.svg,.mp4,.webp'
            style={{ display: 'none' }}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              if (e.target.files) {
                addFiles(Array.from(e.target.files))
                e.target.value = ''
              }
            }}
          />
        </div>

        {items.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {items.map(item => (
              <FileRow key={item.id} item={item} onRemove={handleRemove} onToggleStar={handleToggleStar} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MediaUpload
