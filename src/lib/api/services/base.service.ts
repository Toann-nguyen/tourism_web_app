import type { AxiosInstance, AxiosRequestConfig } from 'axios';

import axiosInstance from '../config';
import { handleApiError } from '../utils/error-handler';
import type {
    ResponseDto,
    ResponsePagingDto,
    PaginationRequest,
    RequestConfig
} from '../types/common';

/**
 * Base API Service class
 * All API services should extend this class
 */
export abstract class BaseApiService {
    protected axios: AxiosInstance;
    protected basePath: string;

    constructor(basePath: string, customAxiosInstance?: AxiosInstance) {
        this.axios = customAxiosInstance || axiosInstance;
        this.basePath = basePath;
    }

    /**
     * Build full URL with base path
     */
    protected getUrl = (path: string = ''): string => {
        return `${this.basePath}${path}`;
    }

    /**
     * Convert request config to Axios config
     */
    protected toAxiosConfig = (config?: RequestConfig): AxiosRequestConfig => {
        return {
            headers: config?.headers,
            params: config?.params,
            signal: config?.signal,
        };
    }

    /**
     * Generic GET request
     */
    protected get = async <T>(
        path: string = '',
        config?: RequestConfig
    ): Promise<ResponseDto<T>> => {
        try {
            const response = await this.axios.get<ResponseDto<T>>(
                this.getUrl(path),
                this.toAxiosConfig(config)
            );

            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    /**
     * Generic GET request with pagination
     */
    protected getPaginated = async <T>(
        path: string = '',
        params?: PaginationRequest,
        config?: RequestConfig
    ): Promise<ResponsePagingDto<T>> => {
        try {
            const response = await this.axios.get<ResponsePagingDto<T>>(
                this.getUrl(path),
                {
                    ...this.toAxiosConfig(config),
                    params: {
                        ...params,
                        ...config?.params,
                    },
                }
            );

            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    /**
     * Generic POST request
     */
    protected post = async <T, D = any>(
        path: string = '',
        data?: D,
        config?: RequestConfig
    ): Promise<ResponseDto<T>> => {
        try {
            const response = await this.axios.post<ResponseDto<T>>(
                this.getUrl(path),
                data,
                this.toAxiosConfig(config)
            );

            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    /**
     * Generic PUT request
     */
    protected put = async <T, D = any>(
        path: string = '',
        data?: D,
        config?: RequestConfig
    ): Promise<ResponseDto<T>> => {
        try {
            const response = await this.axios.put<ResponseDto<T>>(
                this.getUrl(path),
                data,
                this.toAxiosConfig(config)
            );

            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    /**
     * Generic PATCH request
     */
    protected patch = async <T, D = any>(
        path: string = '',
        data?: D,
        config?: RequestConfig
    ): Promise<ResponseDto<T>> => {
        try {
            const response = await this.axios.patch<ResponseDto<T>>(
                this.getUrl(path),
                data,
                this.toAxiosConfig(config)
            );

            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    /**
     * Generic DELETE request
     */
    protected delete = async <T>(
        path: string = '',
        config?: RequestConfig
    ): Promise<ResponseDto<T>> => {
        try {
            const response = await this.axios.delete<ResponseDto<T>>(
                this.getUrl(path),
                this.toAxiosConfig(config)
            );

            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    /**
     * File upload request
     */
    protected uploadFile = async <T>(
        path: string = '',
        file: File,
        fieldName: string = 'file',
        config?: RequestConfig
    ): Promise<ResponseDto<T>> => {
        try {
            const formData = new FormData();

            formData.append(fieldName, file);

            const response = await this.axios.post<ResponseDto<T>>(
                this.getUrl(path),
                formData,
                {
                    ...this.toAxiosConfig(config),
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        ...config?.headers,
                    },
                }
            );

            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }
}
