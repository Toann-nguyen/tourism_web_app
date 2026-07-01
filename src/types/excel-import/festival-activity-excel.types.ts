/**
 * Type definitions for Festival Activity Excel import
 * Defines the expected columns and validation rules for the festival activity import Excel template
 */

import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'

export type FestivalActivityExcelRowData = BaseImportPreviewDto & {
  'TÊN LỄ HỘI': string
  'ĐỊA CHỈ'?: string
  'MÔ TẢ'?: string
  'NGÀY BẮT ĐẦU'?: string // e.g. "25/10/2026"
  'NGÀY KẾT THÚC'?: string // e.g. "30/10/2026"
  'THỜI GIAN BẮT ĐẦU'?: string // e.g. "08:00"
  'THỜI GIAN KẾT THÚC'?: string // e.g. "17:00"
  [key: string]: any
}

/** Required columns - if missing or empty the row is highlighted red */
export const FESTIVAL_ACTIVITY_EXCEL_REQUIRED_COLUMNS: Array<keyof FestivalActivityExcelRowData> = ['TÊN LỄ HỘI']

/** Columns config for preview table */
export const FESTIVAL_ACTIVITY_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<FestivalActivityExcelRowData>[] = [
  { key: 'TÊN LỄ HỘI', label: 'Tên lễ hội' },
  { key: 'ĐỊA CHỈ', label: 'Địa chỉ' },
  { key: 'MÔ TẢ', label: 'Mô tả' },
  { key: 'NGÀY BẮT ĐẦU', label: 'Ngày bắt đầu' },
  { key: 'NGÀY KẾT THÚC', label: 'Ngày kết thúc' },
  { key: 'THỜI GIAN BẮT ĐẦU', label: 'TG bắt đầu' },
  { key: 'THỜI GIAN KẾT THÚC', label: 'TG kết thúc' }
]

/**
 * Validates an Excel row and returns true if the row has any invalid/missing required fields.
 */
export function isFestivalActivityRowInvalid(row: FestivalActivityExcelRowData): boolean {
  for (const col of FESTIVAL_ACTIVITY_EXCEL_REQUIRED_COLUMNS) {
    const val = row[col]

    if (val === null || val === undefined || String(val).trim() === '') {
      return true
    }
  }

  return false
}

function parseDate(dateStr?: string): string | undefined {
  if (!dateStr || String(dateStr).trim() === '') return undefined
  const parts = String(dateStr).trim().split('/')

  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0')
    const month = parts[1].padStart(2, '0')
    const year = parts[2]

    return `${year}-${month}-${day}T00:00:00Z`
  }

  return undefined
}

function parseTime(timeStr?: string): string | undefined {
  if (!timeStr || String(timeStr).trim() === '') return undefined
  const dt = new Date()
  const timeStrTrimmed = String(timeStr).trim()
  const match = timeStrTrimmed.match(/^(\d{1,2}):(\d{2})/)

  if (match) {
    dt.setHours(parseInt(match[1]), parseInt(match[2]), 0, 0)

    return dt.toISOString()
  }

  return undefined
}

/**
 * Maps an Excel row to the API payload
 */
export function mapFestivalActivityExcelRowToDto(row: FestivalActivityExcelRowData) {
  return {
    name: String(row['TÊN LỄ HỘI']).trim(),
    address: row['ĐỊA CHỈ'] ? String(row['ĐỊA CHỈ']).trim() : undefined,
    description: row['MÔ TẢ'] ? String(row['MÔ TẢ']).trim() : undefined,
    startDate: parseDate(row['NGÀY BẮT ĐẦU']),
    endDate: parseDate(row['NGÀY KẾT THÚC']),
    startTime: parseTime(row['THỜI GIAN BẮT ĐẦU']),
    endTime: parseTime(row['THỜI GIAN KẾT THÚC']),
    sendNotification: false,
    images: []
  }
}
