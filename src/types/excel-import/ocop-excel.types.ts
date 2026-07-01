import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'

export type OcopExcelRowData = BaseImportPreviewDto & {
  'TÊN SẢN PHẨM': string
  EMAIL?: string
  'SỐ ĐIỆN THOẠI'?: string
  'ĐỊA CHỈ'?: string
  'MÔ TẢ'?: string
  [key: string]: any
}

export const OCOP_EXCEL_REQUIRED_COLUMNS: Array<keyof OcopExcelRowData> = ['TÊN SẢN PHẨM']

export const OCOP_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<OcopExcelRowData>[] = [
  { key: 'TÊN SẢN PHẨM', label: 'Tên sản phẩm' },
  { key: 'EMAIL', label: 'Email' },
  { key: 'SỐ ĐIỆN THOẠI', label: 'Số điện thoại' },
  { key: 'ĐỊA CHỈ', label: 'Địa chỉ' },
  { key: 'MÔ TẢ', label: 'Mô tả' }
]

export function isOcopRowInvalid(row: OcopExcelRowData): boolean {
  const val = row['TÊN SẢN PHẨM']

  if (val === null || val === undefined || String(val).trim() === '') {
    return true
  }

  return false
}

export function mapOcopExcelRowToDto(row: OcopExcelRowData): {
  name: string
  email?: string
  phoneNumber?: string
  address?: string
  description?: string
} {
  return {
    name: String(row['TÊN SẢN PHẨM']).trim(),
    email: row['EMAIL'] ? String(row['EMAIL']).trim() : undefined,
    phoneNumber: row['SỐ ĐIỆN THOẠI'] ? String(row['SỐ ĐIỆN THOẠI']).trim() : undefined,
    address: row['ĐỊA CHỈ'] ? String(row['ĐỊA CHỈ']).trim() : undefined,
    description: row['MÔ TẢ'] ? String(row['MÔ TẢ']).trim() : undefined
  }
}
