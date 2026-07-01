import { useCallback, useEffect, useRef, useState } from 'react';

interface UseInfiniteScrollOptions<T> {
  fetchData: (
    page: number,
    searchTerm: string,
  ) => Promise<{
    data: T[];
    total: number;
    hasMore: boolean;
    pageSize: number;
    currentPage: number;
  }>;
  searchTerm: string;
}

export function useInfiniteScroll<T>({ fetchData, searchTerm }: UseInfiniteScrollOptions<T>) {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Use ref to prevent infinite loop
  const searchTermRef = useRef(searchTerm);
  const isLoadingRef = useRef(isLoading);
  const initialLoadRef = useRef(true);

  const loadData = useCallback(
    async (pageNum: number, isInitial: boolean = false) => {
      if (isLoadingRef.current) return;

      setIsLoading(true);
      isLoadingRef.current = true;
      setError(null);

      try {
        const response = await fetchData(pageNum, searchTermRef.current);

        if (isInitial) {
          setData(response.data);
        } else {
          setData(prev => [...prev, ...response.data]);
        }

        setHasMore(response.hasMore);
        setPage(pageNum);
        setTotal(response.total);
        setPageSize(response.pageSize);
        setCurrentPage(response.currentPage);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
        console.error('Error loading data:', err);
      } finally {
        setIsLoading(false);
        isLoadingRef.current = false;
      }
    },
    [fetchData],
  );

  const loadMore = useCallback(() => {
    if (!isLoadingRef.current && hasMore) {
      loadData(page + 1, false);
    }
  }, [loadData, hasMore, page]);

  const reset = useCallback(() => {
    setData([]);
    setPage(1);
    setHasMore(true);
    setError(null);
    setTotal(0);
    setPageSize(0);
    setCurrentPage(1);
  }, []);

  // Update ref when searchTerm changes
  useEffect(() => {
    searchTermRef.current = searchTerm;
  }, [searchTerm]);

  // Only reset and loadData(1, true) when searchTerm changes (not on every render)
  useEffect(() => {
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      loadData(1, true);
    } else {
      // Reset state and load new data immediately
      reset();
      loadData(1, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  return {
    data,
    isLoading,
    hasMore,
    error,
    page,
    total,
    pageSize,
    currentPage,
    loadMore,
    reset,
    reload: () => loadData(1, true),
  };
}
