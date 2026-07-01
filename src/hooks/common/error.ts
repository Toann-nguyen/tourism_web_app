import { useCallback } from 'react';

import type { UseFormSetError } from 'react-hook-form';

import { StandardApiError } from '@/lib/api';
import type { ErrorValidation } from '@/lib/api/utils/error-handler';
import { useAppActions } from '@/utils/use-app-actions';

export function useDisplayApiError(setError: UseFormSetError<any> | undefined = undefined) {
  const { showNotification } = useAppActions();

  const displayError = useCallback(
    (error: any) => {
      if (error instanceof StandardApiError && setError && error.data?.errors?.length) {
        const apiError = error as StandardApiError<ErrorValidation>;

        apiError.data?.errors.forEach(error => {
          setError(error.property as string, {
            type: 'validate',
            message: error.message,
          });
        });
      } else if (error?.data?.message || error?.message) {
        showNotification({
          message: error?.data?.message || error?.message,
          title: 'Lỗi',
          severity: 'error',
        });
      }
    },
    [setError, showNotification],
  );

  return { displayError };
}
