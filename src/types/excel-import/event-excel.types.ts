/**
 * Type definitions for Event Excel import
 * Defines the expected columns and validation rules for the event import Excel template
 */

import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'

export type EventExcelRowData = BaseImportPreviewDto & {
  'Tên lễ hội': string
  'Chủ đề'?: string
  'Địa chỉ': string
  'Link địa điểm'?: string
  'Mô tả chi tiết': string
  'Giờ mở cửa'?: string
  'Giờ đóng cửa'?: string
  'Giá vé/ Bảng giá'?: string
  'Tiện ích'?: string
  'SĐT liên hệ'?: string
  [key: string]: any
}

export const EVENT_EXCEL_REQUIRED_COLUMNS: Array<keyof EventExcelRowData> = ['Tên lễ hội', 'Địa chỉ', 'Mô tả chi tiết']

export const EVENT_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<EventExcelRowData>[] = [
  { key: 'Tên lễ hội', label: 'Tên lễ hội' },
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

export function isEventRowInvalid(row: EventExcelRowData): boolean {
  for (const col of EVENT_EXCEL_REQUIRED_COLUMNS) {
    const val = row[col]

    if (val === null || val === undefined || String(val).trim() === '') {
      return true
    }
  }

  return false
}

export function mapEventExcelRowToDto(row: EventExcelRowData): {
  name: string
  topic?: string
  address: string
  googleMapLink?: string
  description: string
  operatingTime?: string
  price?: string
  amenities?: string[]
  contactPhone?: string
} {
  let operatingTime: string | undefined

  if (row['Giờ mở cửa'] || row['Giờ đóng cửa']) {
    const openTime = row['Giờ mở cửa'] ? String(row['Giờ mở cửa']).trim() : ''
    const closeTime = row['Giờ đóng cửa'] ? String(row['Giờ đóng cửa']).trim() : ''

    operatingTime = `${openTime} - ${closeTime}`.trim()
  }

  return {
    name: String(row['Tên lễ hội']).trim(),
    topic: row['Chủ đề'] ? String(row['Chủ đề']).trim() : undefined,
    address: String(row['Địa chỉ']).trim(),
    googleMapLink: row['Link địa điểm'] ? String(row['Link địa điểm']).trim() : undefined,
    description: row['Mô tả chi tiết'] ? String(row['Mô tả chi tiết']).trim() : '',
    operatingTime,
    price: row['Giá vé/ Bảng giá'] ? String(row['Giá vé/ Bảng giá']).trim() : undefined,
    amenities: row['Tiện ích']
      ? String(row['Tiện ích'])
          .split(',')
          .map(i => i.trim())
          .filter(Boolean)
      : [],
    contactPhone: row['SĐT liên hệ'] ? String(row['SĐT liên hệ']).trim() : undefined
  }
}
