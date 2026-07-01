import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'

export type RestaurantExcelRowData = BaseImportPreviewDto & {
  'TÊN NHÀ HÀNG': string
  'LOẠI HÌNH': string
  'SỐ ĐIỆN THOẠI'?: string
  'ĐỊA CHỈ': string
  'MÔ TẢ': string
  [key: string]: any
}

export const RESTAURANT_EXCEL_REQUIRED_COLUMNS: Array<keyof RestaurantExcelRowData> = [
  'TÊN NHÀ HÀNG',
  'LOẠI HÌNH',
  'ĐỊA CHỈ',
  'MÔ TẢ'
]

export const RESTAURANT_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<RestaurantExcelRowData>[] = [
  { key: 'TÊN NHÀ HÀNG', label: 'Tên nhà hàng' },
  { key: 'LOẠI HÌNH', label: 'Loại hình' },
  { key: 'SỐ ĐIỆN THOẠI', label: 'Số điện thoại' },
  { key: 'ĐỊA CHỈ', label: 'Địa chỉ' },
  { key: 'MÔ TẢ', label: 'Mô tả' }
]

export function isRestaurantRowInvalid(row: RestaurantExcelRowData): boolean {
  for (const col of RESTAURANT_EXCEL_REQUIRED_COLUMNS) {
    const val = row[col]

    if (val === null || val === undefined || String(val).trim() === '') {
      return true
    }
  }

  return false
}

export function mapRestaurantExcelRowToDto(row: RestaurantExcelRowData): {
  name: string
  type: string
  phoneNumber?: string
  address: string
  description: string
} {
  return {
    name: String(row['TÊN NHÀ HÀNG']).trim(),
    type: String(row['LOẠI HÌNH']).trim(),
    phoneNumber: row['SỐ ĐIỆN THOẠI'] ? String(row['SỐ ĐIỆN THOẠI']).trim() : undefined,
    address: String(row['ĐỊA CHỈ']).trim(),
    description: String(row['MÔ TẢ']).trim()
  }
}
