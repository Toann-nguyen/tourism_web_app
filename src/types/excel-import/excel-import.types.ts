export interface BaseImportPreviewDto {
  _originalRowIndex: number
  _isValid: boolean
  _errors: string[]
}

export interface ExcelColumnConfig<T> {
  key: keyof T
  label: string
  width?: string | number
}

export interface ImportLabels {
  uploadTitle?: string
  uploadDescription?: string
  browseButton?: string
  formatInfo?: string
  loadingText?: string
  totalCountLabel?: string
  invalidRowsLabel?: string
  importButtonLabel?: string
  importingButtonLabel?: string
  cancelButtonLabel?: string
  reuploadButtonLabel?: string
  downloadTemplateLabel?: string
  hereLabel?: string
}
