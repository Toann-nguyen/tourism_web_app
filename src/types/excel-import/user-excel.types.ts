/**
 * Type definitions for User Excel import
 * Defines the expected columns and validation rules for the user import Excel template
 */

import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'
import { Gender } from '@/lib/api/utils/enum'

export type UserExcelRowData = BaseImportPreviewDto & {
  'HỌ TÊN': string
  EMAIL: string
  'SỐ ĐIỆN THOẠI': string
  'GIỚI TÍNH'?: string // nam | nữ
  'NGÀY SINH'?: string // dd/mm/yyyy
  'ĐỊA CHỈ'?: string
  [key: string]: any // Dành cho các cột khác nếu có
}

/** Required columns - if missing or empty the row is highlighted red */
export const USER_EXCEL_REQUIRED_COLUMNS: Array<keyof UserExcelRowData> = ['HỌ TÊN', 'EMAIL', 'SỐ ĐIỆN THOẠI']

/** Valid values for optional gender column */
export const USER_EXCEL_VALID_GENDERS = ['nam', 'nữ', 'Nam', 'Nữ', 'NAM', 'NỮ']

/** Columns to display in the preview table */
export const USER_EXCEL_PREVIEW_COLUMNS: Array<keyof UserExcelRowData> = [
  'HỌ TÊN',
  'EMAIL',
  'SỐ ĐIỆN THOẠI',
  'GIỚI TÍNH',
  'NGÀY SINH',
  'ĐỊA CHỈ'
]

/** Config for display labels */
export const USER_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<UserExcelRowData>[] = [
  { key: 'HỌ TÊN', label: 'Họ tên' },
  { key: 'EMAIL', label: 'Email' },
  { key: 'SỐ ĐIỆN THOẠI', label: 'Số điện thoại' },
  { key: 'GIỚI TÍNH', label: 'Giới tính' },
  { key: 'NGÀY SINH', label: 'Ngày sinh' },
  { key: 'ĐỊA CHỈ', label: 'Địa chỉ' }
]

/**
 * Validates an Excel row and returns true if the row has any invalid/missing required fields.
 * Invalid = required field is null, undefined, or empty string.
 * Also validates EMAIL format and GIỚI TÍNH values.
 */
export function isUserRowInvalid(row: UserExcelRowData): boolean {
  // Check required fields
  for (const col of USER_EXCEL_REQUIRED_COLUMNS) {
    const val = row[col]

    if (val === null || val === undefined || String(val).trim() === '') {
      return true
    }
  }

  // Validate email format
  const emailVal = String(row['EMAIL']).trim()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!emailRegex.test(emailVal)) {
    return true
  }

  // Validate phone number (Vietnamese format: 10 digits, start with 0)
  const phoneVal = String(row['SỐ ĐIỆN THOẠI']).trim()
  const phoneRegex = /^(0[0-9]{9})$/

  if (!phoneRegex.test(phoneVal)) {
    return true
  }

  // Validate gender if provided
  if (row['GIỚI TÍNH'] && String(row['GIỚI TÍNH']).trim() !== '') {
    const genderVal = String(row['GIỚI TÍNH']).trim()

    if (!USER_EXCEL_VALID_GENDERS.includes(genderVal)) {
      return true
    }
  }

  return false
}

/**
 * Maps an Excel row to the API payload for bulk user creation
 */
export function mapUserExcelRowToDto(row: UserExcelRowData): {
  fullName: string
  email: string
  phoneNumber: string
  gender?: Gender
  birthday?: string
  address?: string
} {
  const genderVal = row['GIỚI TÍNH']?.trim()?.toLowerCase()
  const gender = genderVal === 'nam' ? Gender.MALE : genderVal === 'nữ' ? Gender.FEMALE : undefined

  return {
    fullName: String(row['HỌ TÊN']).trim(),
    email: String(row['EMAIL']).trim(),
    phoneNumber: String(row['SỐ ĐIỆN THOẠI']).trim(),
    gender,
    birthday: row['NGÀY SINH'] ? String(row['NGÀY SINH']).trim() : undefined,
    address: row['ĐỊA CHỈ'] ? String(row['ĐỊA CHỈ']).trim() : undefined
  }
}
