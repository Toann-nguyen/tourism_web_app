import { useState, useCallback } from 'react';

import { isCancel } from 'axios';

import type { ApiPaginatedResponse, ApiResponse, PaginationMetadata, StandardApiError } from '@/lib/api';
import { getErrorMessage } from '@/lib/api';
import { useAppActions } from '@/utils/use-app-actions';

export interface UseApiOptions {
    onSuccess?: (data: any) => void;
    onError?: (error: StandardApiError) => void;
    showErrorToast?: boolean;
}

export interface UseApiResult<T> {
    pagination?: PaginationMetadata;
    data: T | null;
    error: StandardApiError | null;
    loading: boolean;
    execute: (...args: any[]) => Promise<(T | null)>;
    reset: () => void;
}

/**
 * Custom hook for API calls with loading state and error handling
 * @param apiCall - The API function to call
 * @param options - Options for callbacks and error handling
 */
export function useApi<T = any>(
    apiCall: (...args: any[]) => ApiResponse<T> | ApiPaginatedResponse<T>,
    options: UseApiOptions = {}
): UseApiResult<T> {
    const [pagination, setPagination] = useState<PaginationMetadata>();
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<StandardApiError | null>(null);
    const [loading, setLoading] = useState(false);

    const { showNotification } = useAppActions();

    const { onSuccess, onError, showErrorToast = true } = options;

    const execute = useCallback(
        async (...args: any[]): Promise<T | null> => {
            try {
                setLoading(true);
                setError(null);

                const response = await apiCall(...args);

                if (response._metadata && 'pagination' in response._metadata) {
                    setPagination(response._metadata.pagination);
                }

                if (response.data !== undefined) {
                    setData(response.data as T);
                    onSuccess?.(response.data);

                    return response.data as T;
                }

                return null;
            } catch (err) {
                if (isCancel(err)) {
                    // Request was cancelled, don't update state
                    return null;
                }

                const apiError = err as StandardApiError;

                setError(apiError);
                onError?.(apiError);

                if (showErrorToast && apiError.statusCode !== 422) {
                    const message = getErrorMessage(apiError);

                    showNotification({
                        message,
                        severity: 'error',
                    });

                    throw apiError;
                }

                throw apiError;
            } finally {
                setLoading(false);
            }
        },
        [apiCall, onSuccess, onError, showErrorToast, showNotification]
    );

    const reset = useCallback(() => {
        setData(null);
        setError(null);
        setLoading(false);
    }, []);

    return {
        pagination,
        data,
        error,
        loading,
        execute,
        reset,
    };
} 
