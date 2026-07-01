import CustomChip from '@core/components/mui/Chip'

interface ChipStatusProps {
  status:
    | 'active'
    | 'inactive'
    | 'blocked'
    | 'draft'
    | 'published'
    | 'pending'
    | 'processing'
    | 'completed'
    | 'done'
    | 'in_progress'
}

export default function ChipStatus({ status }: ChipStatusProps) {
  const isActive = status === 'active'
  const isDraft = status === 'draft'
  const isInProgress = status === 'in_progress'

  let label = 'Hoạt động'
  let color: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'completed' | 'done' = 'success'

  if (isDraft) {
    label = 'Lưu nháp'
    color = 'info'
  } else if (status === 'pending') {
    label = 'Chờ duyệt'
    color = 'warning'
  } else if (isInProgress) {
    label = 'Đang xử lý'
    color = 'info'
  } else if (!isActive) {
    label = status === 'blocked' ? 'Đã khóa' : 'Tạm dừng'
    color = 'error'
  }

  return <CustomChip label={label} color={color} variant='tonal' size='small' />
}
