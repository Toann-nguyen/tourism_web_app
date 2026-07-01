import { AxiosError } from 'axios';

import type { ApiError } from '../types/common';

type ErrorValidationItem = {
    property: string;
    message: string;
}

export type ErrorValidation = {
    errors: ErrorValidationItem[];
}

/**
 * Standardized API error class
 */
export class StandardApiError<T = any> extends Error {
    statusCode: number;
    code?: string;
    data?: T;

    constructor(message: string, statusCode: number, code?: string, data?: T) {
        super(message);
        this.name = 'StandardApiError';
        this.statusCode = statusCode;
        this.code = code;
        this.data = data;
    }
}

/**
 * Extract error message from various error formats
 */
export function getErrorMessage(error: unknown): string {
    if (error instanceof StandardApiError) {
        return error.message;
    }

    if (error instanceof AxiosError) {
        // Try to get message from response data
        const responseData = error.response?.data as ApiError;

        if (responseData?.message) {
            return responseData.message;
        }

        // Fallback to status text
        if (error.response?.statusText) {
            return error.response.statusText;
        }

        // Network error messages
        if (error.code === 'ECONNABORTED') {
            return 'Request timeout. Please try again.';
        }

        if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
            return 'Network error. Please check your connection.';
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'An unexpected error occurred';
}

/**
 * Convert Axios errors to StandardApiError
 */
export function handleApiError(error: unknown): StandardApiError {
    if (error instanceof AxiosError) {
        const status = error.response?.status || 500;
        const data = error.response?.data as ApiError;
        const message = getErrorMessage(error);
        const code = data?.statusCode?.toString() || error.code;

        return new StandardApiError(message, status, code, data);
    }

    if (error instanceof Error) {
        return new StandardApiError(error.message, 500);
    }

    return new StandardApiError('An unexpected error occurred', 500);
}
