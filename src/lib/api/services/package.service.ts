import { BaseApiService } from './base.service';
import type {
    PackageGetResponseDto,
    PackageCreateRequestDto,
    PackageUpdateRequestDto,
    PackageListQueryParams,
    DatabaseIdResponseDto
} from '../types/generated';
import type { ResponseDto, ResponsePagingDto, RequestConfig } from '../types/common';

/**
 * Package Service
 * Handles all package-related API calls
 */
export class PackageService extends BaseApiService {
    constructor() {
        super('/super-admin/packages');
    }

    /**
     * Get all packages with pagination
     */
    list = async (
        params?: PackageListQueryParams,
        config?: RequestConfig
    ): Promise<ResponsePagingDto<PackageGetResponseDto>> => {
        return this.getPaginated<PackageGetResponseDto>('', params, config);
    }

    /**
     * Get a single package by ID
     */
    getById = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<PackageGetResponseDto>> => {
        return this.get<PackageGetResponseDto>(`/${id}`, config);
    }

    /**
     * Create a new package
     */
    create = async (
        data: PackageCreateRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.post<DatabaseIdResponseDto, PackageCreateRequestDto>(
            '',
            data,
            config
        );
    }

    /**
     * Update an existing package
     */
    update = async (
        id: string,
        data: PackageUpdateRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.put<DatabaseIdResponseDto, PackageUpdateRequestDto>(
            `/${id}`,
            data,
            config
        );
    }

    /**
     * Delete a package
     */
    deleteById = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.delete<DatabaseIdResponseDto>(`/${id}`, config);
    }

    /**
     * Activate a package
     */
    activate = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.patch<DatabaseIdResponseDto>(`/${id}/active`, undefined, config);
    }

    /**
     * Suspend a package
     */
    suspend = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.patch<DatabaseIdResponseDto>(`/${id}/suspend`, undefined, config);
    }
}

// Export singleton instance
export const packageService = new PackageService(); 
