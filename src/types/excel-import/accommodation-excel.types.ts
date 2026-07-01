/**
 * Type definitions for Accommodation Excel import
 * Defines the expected columns and validation rules for the accommodation import Excel template
 */

import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'

export type AccommodationExcelRowData = BaseImportPreviewDto & {
  'Tên lưu trú': string
  'Chủ đề'?: string
  'Địa chỉ': string
  'Link địa điểm'?: string
  'Mô tả chi tiết'?: string
  'Giờ mở cửa'?: string
  'Giờ đóng cửa'?: string
  'Giá vé/ Bảng giá'?: string
  'Tiện ích'?: string
  'SĐT liên hệ'?: string
  [key: string]: any
}

/** Required columns - if missing or empty the row is highlighted red */
export const ACCOMMODATION_EXCEL_REQUIRED_COLUMNS: Array<keyof AccommodationExcelRowData> = [
  'Tên lưu trú',
  'Địa chỉ',
  'Mô tả chi tiết'
]

/** Columns config for preview table */
export const ACCOMMODATION_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<AccommodationExcelRowData>[] = [
  { key: 'Tên lưu trú', label: 'Tên lưu trú' },
  { key: 'Chủ đề', label: 'Chủ đề' },
  { key: 'Địa chỉ', label: 'Địa chỉ' },
  { key: 'Link địa điểm', label: 'Link địa điểm' },
  { key: 'Mô tả chi tiết', label: 'Mô tả chi tiết' },
  { key: 'Giờ mở cửa', label: 'Giờ mở cửa' },
  { key: 'Giờ đóng cửa', label: 'Giờ đóng cửa' },
  { key: 'Giá vé/ Bảng giá', label: 'Giá vé/ Bảng giá' },
  { key: 'Tiện ích', label: 'Tiện ích' },
  { key: 'SĐT liên hệ', label: 'SĐT liên hệ' }
]

/**
 * Validates an Excel row and returns true if the row has any invalid/missing required fields are fields.
 * Optional NOT validated.
 */
export function isAccommodationRowInvalid(row: AccommodationExcelRowData): boolean {
  // Check required fields only
  for (const col of ACCOMMODATION_EXCEL_REQUIRED_COLUMNS) {
    const val = row[col]

    if (val === null || val === undefined || String(val).trim() === '') {
      return true
    }
  }

  return false
}

/**
 * Maps an Excel row to the API payload for bulk accommodation creation
 */
export function mapAccommodationExcelRowToDto(row: AccommodationExcelRowData): {
  name: string
  type?: string
  phoneNumber?: string
  address: string
  province?: string
  ward?: string
  description: string
  link?: string
  openingTime?: string
  closingTime?: string
  priceList?: string
  amenities?: string[]
} {
  return {
    name: String(row['Tên lưu trú']).trim(),
    type: row['Chủ đề'] ? String(row['Chủ đề']).trim() : undefined,
    phoneNumber: row['SĐT liên hệ'] ? String(row['SĐT liên hệ']).trim() : undefined,
    address: String(row['Địa chỉ']).trim(),
    description: row['Mô tả chi tiết'] ? String(row['Mô tả chi tiết']).trim() : '',
    link: row['Link địa điểm'] ? String(row['Link địa điểm']).trim() : undefined,
    openingTime: row['Giờ mở cửa'] ? String(row['Giờ mở cửa']).trim() : undefined,
    closingTime: row['Giờ đóng cửa'] ? String(row['Giờ đóng cửa']).trim() : undefined,
    priceList: row['Giá vé/ Bảng giá'] ? String(row['Giá vé/ Bảng giá']).trim() : undefined,
    amenities: row['Tiện ích']
      ? String(row['Tiện ích'])
          .split(',')
          .map(i => i.trim())
          .filter(Boolean)
      : []
  }
}
