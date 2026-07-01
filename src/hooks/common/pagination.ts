import { useState } from 'react'

import { useDebounce } from 'react-use'

export const usePagination = (initPage = 0, initRowsPerPage = 10) => {
  const [page, setPage] = useState(initPage)
  const [rowsPerPage, setRowsPerPage] = useState(initRowsPerPage)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')

  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm])

  return {
    page,
    rowsPerPage,
    searchTerm,
    debouncedSearchTerm,
    setPage,
    setRowsPerPage,
    setSearchTerm
  }
}
