/**
 * Type definitions for Tourist Destination Excel import
 * Defines the expected columns and validation rules for the tourism import Excel template
 */

import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'

export type TourismExcelRowData = BaseImportPreviewDto & {
  'TÊN ĐỊA ĐIỂM': string
  'ĐỊA CHỈ': string
  'LINK ĐỊA ĐIỂM': string
  'MÔ TẢ': string
  'CHỦ ĐỀ'?: string
  'THỜI GIAN HOẠT ĐỘNG'?: string // e.g. "08:00 AM - 05:00 PM"
  'GIÁ VÉ'?: string
  'TIỆN ÍCH'?: string // comma separated
  'SĐT LIÊN HỆ'?: string
  [key: string]: any
}

/** Required columns - if missing or empty the row is highlighted red */
export const TOURISM_EXCEL_REQUIRED_COLUMNS: Array<keyof TourismExcelRowData> = [
  'TÊN ĐỊA ĐIỂM',
  'ĐỊA CHỈ',
  'LINK ĐỊA ĐIỂM',
  'MÔ TẢ'
]

/** Valid values for topic column */
export const TOURISM_EXCEL_VALID_TOPICS = ['nghi-duong', 'tham-quan', 'van-hoa', 'tam-linh']

/** Columns config for preview table */
export const TOURISM_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<TourismExcelRowData>[] = [
  { key: 'TÊN ĐỊA ĐIỂM', label: 'Tên địa điểm' },
  { key: 'ĐỊA CHỈ', label: 'Địa chỉ' },
  { key: 'LINK ĐỊA ĐIỂM', label: 'Link địa điểm' },
  { key: 'CHỦ ĐỀ', label: 'Chủ đề' },
  { key: 'MÔ TẢ', label: 'Mô tả' },
  { key: 'THỜI GIAN HOẠT ĐỘNG', label: 'Thời gian hoạt động' },
  { key: 'GIÁ VÉ', label: 'Giá vé' },
  { key: 'TIỆN ÍCH', label: 'Tiện ích' },
  { key: 'SĐT LIÊN HỆ', label: 'SĐT liên hệ' }
]

/**
 * Validates an Excel row and returns true if the row has any invalid/missing required fields.
 * Optional fields (thời gian, giá vé, tiện ích, SĐT) are NOT validated.
 */
export function isTourismRowInvalid(row: TourismExcelRowData): boolean {
  // Check required fields only
  for (const col of TOURISM_EXCEL_REQUIRED_COLUMNS) {
    const val = row[col]

    if (val === null || val === undefined || String(val).trim() === '') {
      return true
    }
  }

  return false
}

/**
 * Maps an Excel row to the API payload for bulk tourist destination creation
 */
export function mapTourismExcelRowToDto(row: TourismExcelRowData): {
  name: string
  address: string
  googleMapLink: string
  description: string
  topic?: string
  operatingTime?: string
  price?: string
  amenities?: string[]
  contactPhone?: string
  managementPhone?: string
  securityPhone?: string
  medicalPhone?: string
} {
  const amenitiesRaw = row['TIỆN ÍCH']

  const amenities =
    amenitiesRaw && String(amenitiesRaw).trim() !== ''
      ? String(amenitiesRaw)
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
      : undefined

  return {
    name: String(row['TÊN ĐỊA ĐIỂM']).trim(),
    address: String(row['ĐỊA CHỈ']).trim(),
    googleMapLink: String(row['LINK ĐỊA ĐIỂM']).trim(),
    description: String(row['MÔ TẢ']).trim(),
    topic: row['CHỦ ĐỀ'] ? String(row['CHỦ ĐỀ']).trim() : undefined,
    operatingTime: row['THỜI GIAN HOẠT ĐỘNG'] ? String(row['THỜI GIAN HOẠT ĐỘNG']).trim() : undefined,
    price: row['GIÁ VÉ'] ? String(row['GIÁ VÉ']).trim() : undefined,
    amenities,
    contactPhone: row['SĐT LIÊN HỆ'] ? String(row['SĐT LIÊN HỆ']).trim() : undefined
  }
}
