import { QueryClient } from '@tanstack/react-query';
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import axios from 'axios';
import { getSession, signOut } from 'next-auth/react';

// API Configuration
export const API_CONFIG = {
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
    timeout: 30000,
    retries: 3,
    retryDelay: 1000,
};

// Error codes that should trigger a retry
const RETRY_ERROR_CODES = ['ECONNABORTED', 'ETIMEDOUT', 'ENOTFOUND', 'ENETUNREACH'];

// HTTP status codes that should NOT be retried
const NON_RETRYABLE_STATUS_CODES = [400, 401, 403, 404, 422];

// Create axios instance
const axiosInstance: AxiosInstance = axios.create({
    baseURL: API_CONFIG.baseURL,
    timeout: API_CONFIG.timeout,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
axiosInstance.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        // Get session from NextAuth
        const session = await getSession();

        if (session?.accessToken) {
            config.headers.Authorization = `Bearer ${session.accessToken}`;
        }

        // Add custom headers if needed
        if (config.headers['x-custom-lang'] === undefined) {
            config.headers['x-custom-lang'] = 'en'; // Default language
        }

        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

// Response interceptor with retry logic
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean; _retryCount?: number };

        // Handle 401 Unauthorized
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Try to refresh the session
                const session = await getSession();

                if (session?.accessToken) {
                    // Update the authorization header with new token
                    originalRequest.headers.Authorization = `Bearer ${session.accessToken}`;

                    return axiosInstance(originalRequest);
                } else {
                    // No valid session, sign out the user
                    await signOut({ redirect: false });
                    window.location.href = '/login';
                }
            } catch (refreshError) {
                // Refresh failed, sign out the user
                await signOut({ redirect: false });
                window.location.href = '/login';

                return Promise.reject(refreshError);
            }
        }

        // Retry logic for network errors
        const shouldRetry =
            (error.code && RETRY_ERROR_CODES.includes(error.code)) ||
            (error.response && !NON_RETRYABLE_STATUS_CODES.includes(error.response.status));

        if (shouldRetry && originalRequest._retryCount !== undefined && originalRequest._retryCount < API_CONFIG.retries) {
            originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;

            // Exponential backoff
            const delay = API_CONFIG.retryDelay * Math.pow(2, originalRequest._retryCount - 1);

            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve(axiosInstance(originalRequest));
                }, delay);
            });
        }

        return Promise.reject(error);
    }

);
export const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });

export default axiosInstance; 
