/**
 * Type definitions for Admin Account Excel import
 * Defines the expected columns and validation rules for the admin account import Excel template
 */

import { Gender, Role } from '@/lib/api/utils/enum'
import type { BaseImportPreviewDto, ExcelColumnConfig } from './excel-import.types'

export type AdminAccountExcelRowData = BaseImportPreviewDto & {
  'HỌ TÊN': string
  EMAIL: string
  'SỐ ĐIỆN THOẠI': string
  'VAI TRÒ'?: string // admin | user
  'GIỚI TÍNH'?: string // nam | nữ
  'NGÀY SINH'?: string // dd/mm/yyyy
  'ĐỊA CHỈ'?: string
  [key: string]: any
}

/** Required columns - if missing or empty the row is highlighted red */
export const ADMIN_ACCOUNT_EXCEL_REQUIRED_COLUMNS: Array<keyof AdminAccountExcelRowData> = [
  'HỌ TÊN',
  'EMAIL',
  'SỐ ĐIỆN THOẠI'
]

/** Valid values for role column */
export const ADMIN_ACCOUNT_EXCEL_VALID_ROLES: string[] = [Role.ADMIN, Role.USER]

/** Valid values for optional gender column */
export const ADMIN_ACCOUNT_EXCEL_VALID_GENDERS: string[] = ['nam', 'nữ', Gender.MALE, Gender.FEMALE]

/** Columns to display in the preview table */
export const ADMIN_ACCOUNT_EXCEL_COLUMNS_CONFIG: ExcelColumnConfig<AdminAccountExcelRowData>[] = [
  { key: 'HỌ TÊN', label: 'Họ tên' },
  { key: 'EMAIL', label: 'Email' },
  { key: 'SỐ ĐIỆN THOẠI', label: 'Số điện thoại' },
  { key: 'VAI TRÒ', label: 'Vai trò' },
  { key: 'GIỚI TÍNH', label: 'Giới tính' },
  { key: 'NGÀY SINH', label: 'Ngày sinh' },
  { key: 'ĐỊA CHỈ', label: 'Địa chỉ' }
]

/**
 * Validates an Excel row and returns true if the row has any invalid/missing required fields.
 */
export function isAdminAccountRowInvalid(row: AdminAccountExcelRowData): boolean {
  // Check required fields
  for (const col of ADMIN_ACCOUNT_EXCEL_REQUIRED_COLUMNS) {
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

  // Validate role if provided
  if (row['VAI TRÒ'] && String(row['VAI TRÒ']).trim() !== '') {
    const roleVal = String(row['VAI TRÒ']).trim().toLowerCase()

    if (!(ADMIN_ACCOUNT_EXCEL_VALID_ROLES as string[]).includes(roleVal)) {
      return true
    }
  }

  // Validate gender if provided
  if (row['GIỚI TÍNH'] && String(row['GIỚI TÍNH']).trim() !== '') {
    const genderVal = String(row['GIỚI TÍNH']).trim().toLowerCase()

    if (!(ADMIN_ACCOUNT_EXCEL_VALID_GENDERS as string[]).includes(genderVal)) {
      return true
    }
  }

  return false
}

/**
 * Maps an Excel row to the API payload for bulk admin account creation
 */
export function mapAdminAccountExcelRowToDto(row: AdminAccountExcelRowData): {
  fullName: string
  email: string
  phoneNumber: string
  role?: Role
  gender?: Gender
  birthday?: string
  address?: string
} {
  const roleVal = row['VAI TRÒ']?.trim()?.toLowerCase()
  const genderVal = row['GIỚI TÍNH']?.trim()?.toLowerCase()

  const role: Role | undefined = roleVal === 'admin' ? Role.ADMIN : roleVal === 'user' ? Role.USER : undefined

  const gender: Gender | undefined = genderVal === 'nam' ? Gender.MALE : genderVal === 'nữ' ? Gender.FEMALE : undefined

  return {
    fullName: String(row['HỌ TÊN']).trim(),
    email: String(row['EMAIL']).trim(),
    phoneNumber: String(row['SỐ ĐIỆN THOẠI']).trim(),
    role,
    gender,
    birthday: row['NGÀY SINH'] ? String(row['NGÀY SINH']).trim() : undefined,
    address: row['ĐỊA CHỈ'] ? String(row['ĐỊA CHỈ']).trim() : undefined
  }
}
