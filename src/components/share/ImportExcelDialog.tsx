'use client'

import { useCallback, useMemo, useRef, useState } from 'react'

import { useTranslations } from 'next-intl'

import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography
} from '@mui/material'

import * as XLSX from 'xlsx'

import type { ExcelColumnConfig, ImportLabels } from '@/types/excel-import/excel-import.types'

// ------- Types -------
export interface ImportExcelDialogProps<T> {
  open: boolean
  onClose: () => void
  title: string
  description: string
  templateUrl?: string
  columns: ExcelColumnConfig<T>[]
  onImport: (validRows: T[]) => Promise<void>
  isRowInvalid: (row: T) => boolean
  maxPreviewRows?: number
  renderOptions?: () => React.ReactNode
  labels?: ImportLabels
}

type ImportStep = 'upload' | 'loading' | 'preview'

const DEFAULT_MAX_PREVIEW_ROWS = 50

// ------- Component -------
export default function ImportExcelDialog<T>({
  open,
  onClose,
  title,
  description,
  templateUrl,
  columns,
  onImport,
  isRowInvalid,
  maxPreviewRows = DEFAULT_MAX_PREVIEW_ROWS,
  renderOptions,
  labels = {}
}: ImportExcelDialogProps<T>) {
  const t = useTranslations('common')

  // UI state
  const [step, setStep] = useState<ImportStep>('upload')
  const [progress, setProgress] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [importing, setImporting] = useState(false)

  // Data state
  const [validatedRows, setValidatedRows] = useState<{ data: T; isValid: boolean }[]>([])
  const [totalRows, setTotalRows] = useState(0)
  const [fileName, setFileName] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Memoize preview rows and invalid count to avoid lag on re-renders
  const { previewRows, invalidCount } = useMemo(() => {
    return {
      previewRows: validatedRows.slice(0, maxPreviewRows),
      invalidCount: validatedRows.filter(row => !row.isValid).length
    }
  }, [validatedRows, maxPreviewRows])

  // ---- Excel parser ----
  const parseExcelFile = useCallback(
    (file: File) => {
      setFileName(file.name)
      setStep('loading')
      setProgress(0)

      const reader = new FileReader()

      // Fake loading progress
      let prog = 0

      const interval = setInterval(() => {
        prog += Math.random() * 15 + 5

        if (prog >= 90) {
          clearInterval(interval)
          prog = 90
        }

        setProgress(Math.min(prog, 90))
      }, 120)

      reader.onload = e => {
        clearInterval(interval)
        setProgress(95)

        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer)
          const workbook = XLSX.read(data, { type: 'array' })
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]

          const jsonRows = XLSX.utils.sheet_to_json<T>(worksheet, {
            defval: ''
          })

          // Pre-validate all rows once during parsing
          const validated = jsonRows.map(row => ({
            data: row,
            isValid: !isRowInvalid(row)
          }))

          setValidatedRows(validated)
          setTotalRows(validated.length)
          setProgress(100)

          setTimeout(() => {
            setStep('preview')
          }, 200)
        } catch {
          clearInterval(interval)
          setProgress(0)
          setStep('upload')
        }
      }

      reader.readAsArrayBuffer(file)
    },
    [isRowInvalid]
  )

  // ---- Drop zone handlers ----
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (file) parseExcelFile(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]

    if (file) parseExcelFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleBrowseClick = () => {
    fileInputRef.current?.click()
  }

  // ---- Import handler ----
  const handleImport = async () => {
    if (validatedRows.length === 0) return

    setImporting(true)

    try {
      const validRows = validatedRows.filter(row => row.isValid).map(row => row.data)

      await onImport(validRows)
      onClose()
    } catch (error) {
      console.error('Import failed:', error)
    } finally {
      setImporting(false)
    }
  }

  // ---- Reset ----
  const handleReset = () => {
    setStep('upload')
    setValidatedRows([])
    setTotalRows(0)
    setFileName('')
    setProgress(0)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleClose = () => {
    handleReset()
    onClose()
  }

  // ---- Render: Upload step ----
  const renderUploadStep = () => (
    <Box
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      sx={{
        border: '2px dashed',
        borderColor: isDragging ? 'primary.main' : 'divider',
        borderRadius: 2,
        p: 10,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        bgcolor: isDragging ? 'action.hover' : 'transparent',
        transition: 'all 0.2s',
        cursor: 'pointer',
        flex: 1,
        justifyContent: 'center'
      }}
      onClick={handleBrowseClick}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          bgcolor: 'action.hover',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <i className='tabler-upload' style={{ fontSize: '1.5rem', color: '#6B7280' }} />
      </Box>
      <Box>
        <Typography variant='h6' fontWeight={600}>
          {labels.uploadTitle || t('drop_file')}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {labels.uploadDescription || t('or')}
        </Typography>
      </Box>
      <Button
        variant='contained'
        sx={{ textTransform: 'none' }}
        onClick={e => {
          e.stopPropagation()
          handleBrowseClick()
        }}
      >
        {labels.browseButton || t('browse')}
      </Button>
      <Typography variant='caption' color='text.disabled'>
        {labels.formatInfo || t('format_info')}
      </Typography>
      <input
        ref={fileInputRef}
        type='file'
        accept='.xls,.xlsx'
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </Box>
  )

  // ---- Render: Loading step ----
  const renderLoadingStep = () => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        py: 10
      }}
    >
      <LinearProgress variant='determinate' value={progress} sx={{ width: '100%', height: 8, borderRadius: 4 }} />
      <Typography variant='body2' color='text.secondary'>
        {Math.round(progress)}%
      </Typography>
      <Typography variant='body2' color='text.secondary'>
        {labels.loadingText || t('loading_text')}
      </Typography>
    </Box>
  )

  // ---- Render: Preview step ----
  const renderPreviewStep = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Summary bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Typography variant='body2' fontWeight={600} sx={{ color: 'text.primary' }}>
          {labels.totalCountLabel || t('total_count_label')}: <strong>{totalRows}</strong>
          {totalRows > maxPreviewRows && (
            <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 1 }}>
              ({t('showing')}: {maxPreviewRows}/{totalRows})
            </Typography>
          )}
        </Typography>
        {invalidCount > 0 && (
          <Tooltip title={t('invalid_rows_label')}>
            <Typography variant='caption' sx={{ color: 'error.main', display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <i className='tabler-alert-triangle' />
              {invalidCount} {labels.invalidRowsLabel || t('invalid_rows_label')}
            </Typography>
          </Tooltip>
        )}

        {/* Options */}
        <Box sx={{ ml: 'auto', display: 'flex', gap: 2 }}>{renderOptions?.()}</Box>
      </Box>

      {/* Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        variant='outlined'
        sx={{ flex: 1, borderRadius: 2, overflow: 'auto', border: '1px solid', borderColor: 'divider' }}
      >
        <Table stickyHeader size='small'>
          <TableHead>
            <TableRow>
              {columns.map(col => (
                <TableCell
                  key={String(col.key)}
                  sx={{
                    fontWeight: 700,
                    fontSize: '12px',
                    bgcolor: '#F9FAFB',
                    whiteSpace: 'nowrap',
                    color: '#374151',
                    height: 50,
                    px: 4
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {previewRows.map((row, idx) => {
              const { data, isValid } = row
              const invalid = !isValid

              return (
                <TableRow
                  key={idx}
                  sx={{
                    height: 50,
                    bgcolor: invalid ? 'rgba(239,68,68,0.08)' : 'transparent',
                    '&:hover': {
                      bgcolor: invalid ? 'rgba(239,68,68,0.14)' : 'action.hover'
                    }
                  }}
                >
                  {columns.map(col => {
                    const val = data[col.key]
                    const isEmpty = val === null || val === undefined || String(val).trim() === ''

                    return (
                      <TableCell
                        key={String(col.key)}
                        sx={{
                          fontSize: '16px',
                          whiteSpace: 'nowrap',
                          maxWidth: 200,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 4,
                          color: invalid && isEmpty ? 'error.main' : 'text.primary'
                        }}
                      >
                        {isEmpty ? (
                          <Typography component='span' variant='caption' color={invalid ? 'error' : 'text.disabled'}>
                            —
                          </Typography>
                        ) : (
                          String(val)
                        )}
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Re-upload button */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant='caption' color='text.secondary'>
          File: <strong>{fileName}</strong>
        </Typography>
        <Button
          size='small'
          variant='text'
          color='primary'
          sx={{ textTransform: 'none', fontSize: '0.75rem', minWidth: 'auto', p: '2px 6px' }}
          onClick={handleReset}
        >
          {labels.reuploadButtonLabel || t('reupload_button_label')}
        </Button>
      </Box>
    </Box>
  )

  const isPreview = step === 'preview'

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={isPreview ? 'lg' : 'sm'}
      fullWidth
      TransitionProps={{ timeout: 400 }}
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 4,
          p: isPreview ? 4 : 6,
          backgroundImage: 'none',
          boxShadow: '0px 20px 50px rgba(0,0,0,0.1)',
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          overflow: 'hidden',
          width: '100%',
          height: '100%',
          maxWidth: 1000,
          maxHeight: 850
        }
      }}
    >
      <DialogTitle component='div' sx={{ textAlign: 'center', pb: 0, position: 'relative' }}>
        <Typography variant='h4' fontWeight={700} gutterBottom sx={{ color: 'primary.main' }}>
          {title}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ mb: 2 }}>
          {description}. {labels.downloadTemplateLabel || t('download_template_label')}{' '}
          <Link
            href={templateUrl || '#'}
            sx={{
              color: 'primary.main',
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' }
            }}
          >
            {labels.hereLabel || t('here_label')}
          </Link>
          .
        </Typography>
        <IconButton
          aria-label='close'
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: -8,
            top: -8,
            color: 'text.disabled',
            '&:hover': { color: 'error.main', bgcolor: 'error.lighter' }
          }}
        >
          <i className='tabler-x' style={{ fontSize: '1.25rem' }} />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          pt: '24px !important',
          pb: 2,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Box
          sx={{
            transition: 'all 0.3s ease-in-out',
            transform: 'translateZ(0)',
            flex: 1,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {step === 'upload' && renderUploadStep()}
          {step === 'loading' && renderLoadingStep()}
          {step === 'preview' && renderPreviewStep()}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          justifyContent: 'center',
          pb: { xs: 3, sm: 2 },
          px: { xs: 3, sm: 4 },
          gap: { xs: 2, sm: 3 },
          flexDirection: { xs: 'column', sm: 'row' },
          borderTop: isPreview ? '1px solid' : 'none',
          borderColor: 'divider',
          pt: isPreview ? { xs: 3, sm: 4 } : 0
        }}
      >
        <Button
          variant='contained'
          color='primary'
          size='large'
          sx={{
            minWidth: 160,
            width: { xs: '100%', sm: 'auto' },
            borderRadius: 2.5,
            boxShadow: '0 8px 20px -6px rgba(115, 103, 240, 0.6)',
            '&:hover': {
              boxShadow: '0 8px 25px -5px rgba(115, 103, 240, 0.7)',
              transform: 'translateY(-1px)'
            },
            transition: 'all 0.2s'
          }}
          disabled={step !== 'preview' || importing}
          onClick={handleImport}
          startIcon={
            importing ? <CircularProgress size={18} color='inherit' sx={{ mr: 1 }} /> : <i className='tabler-check' />
          }
        >
          {importing
            ? labels.importingButtonLabel || t('importing_button_label')
            : labels.importButtonLabel || t('import_button_label')}
        </Button>
        <Button
          variant='outlined'
          onClick={handleClose}
          color='secondary'
          size='large'
          sx={{
            minWidth: 120,
            width: { xs: '100%', sm: 'auto' },
            borderRadius: 2.5,
            borderColor: 'divider',
            color: 'text.secondary',
            ml: '0 !important',
            '&:hover': {
              bgcolor: 'action.hover',
              borderColor: 'text.disabled'
            }
          }}
          disabled={importing}
        >
          {labels.cancelButtonLabel || t('cancel_button_label')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
