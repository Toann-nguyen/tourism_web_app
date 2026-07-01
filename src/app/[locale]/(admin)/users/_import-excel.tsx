'use client'

import type { DialogProps } from '@toolpad/core/useDialogs'
import { useTranslations } from 'next-intl'

import ImportExcelDialogShared from '@/components/share/ImportExcelDialog'
import { userService } from '@/lib/api/services/user/user.service'
import {
  USER_EXCEL_COLUMNS_CONFIG,
  isUserRowInvalid,
  mapUserExcelRowToDto
} from '@/types/excel-import/user-excel.types'
import type { UserExcelRowData } from '@/types/excel-import/user-excel.types'

interface ImportExcelProps {
  onImport?: () => void
}

const ImportExcelDialog = ({ open, onClose, payload }: DialogProps<ImportExcelProps>) => {
  const t = useTranslations('users')

  // ---- Import handler ----
  const handleImport = async (validRows: UserExcelRowData[]) => {
    try {
      const payloads = validRows.map(mapUserExcelRowToDto)

      // Call API: bulk import (falls back to individual creates in the service)
      await userService.importBulk(payloads)

      payload?.onImport?.()
      onClose()
    } catch (error) {
      console.error('Import users failed:', error)
      throw error // Let the shared component handle the error UI if needed
    }
  }

  return (
    <ImportExcelDialogShared<UserExcelRowData>
      open={open}
      onClose={onClose}
      title={t('nhap_ho_so_nguoi_dung')}
      description={t('mo_ta_nhap_excel')}
      templateUrl='/templates/user_import_template.xlsx'
      columns={USER_EXCEL_COLUMNS_CONFIG}
      onImport={handleImport}
      isRowInvalid={isUserRowInvalid}
      labels={{
        uploadTitle: t('keo_tha_tep_vao_day'),
        uploadDescription: t('hoac'),
        browseButton: t('tai_len_tu_may_tinh'),
        formatInfo: t('dinh_dang_ho_so_excel', { formats: 'XLS, XLSX' }),
        loadingText: 'Đang trong quá trình nhập, vui lòng đợi giây lát...',
        totalCountLabel: 'Tổng cộng',
        invalidRowsLabel: 'dòng lỗi',
        importButtonLabel: t('nhap_du_lieu'),
        importingButtonLabel: 'Đang nhập...',
        cancelButtonLabel: t('huy_bo'),
        reuploadButtonLabel: 'Chọn file khác',
        downloadTemplateLabel: t('tai_mau_tai_day'),
        hereLabel: t('o_day')
      }}
    />
  )
}

export default ImportExcelDialog
