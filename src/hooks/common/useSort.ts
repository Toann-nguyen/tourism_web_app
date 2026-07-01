import { useState } from 'react'

export interface SortOrder {
  field: string
  direction: 'asc' | 'desc'
}

export const useSort = (defaultField = 'createdAt', defaultDirection: 'asc' | 'desc' = 'desc') => {
  const [order, setOrder] = useState<SortOrder>({
    field: defaultField,
    direction: defaultDirection
  })

  const toggleSort = (field: string) => {
    setOrder(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'desc' ? 'asc' : 'desc'
    }))
  }

  return {
    order,
    setOrder,
    toggleSort
  }
}
