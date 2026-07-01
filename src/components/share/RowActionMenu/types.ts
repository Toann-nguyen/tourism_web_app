import type React from 'react'

export interface ExtraOption {
  text: string
  icon?: React.ReactNode
  href?: string
  onClick?: () => void
  color?: 'error' | 'warning' | 'success' | 'info'
}

export interface RowActionMenuProps {
  viewHref?: string
  editHref?: string
  onDelete?: () => void
  extraOptions?: ExtraOption[]
}
