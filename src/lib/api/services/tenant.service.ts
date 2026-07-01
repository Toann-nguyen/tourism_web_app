import { BaseApiService } from './base.service';
import type {
    TenantGetResponseDto,
    TenantCreateRequestDto,
    TenantUpdateRequestDto,
    TenantListQueryParams,
    DatabaseIdResponseDto,
    TenantChangePackageRequestDto,
    TenantResetPasswordRequestDto,
    TenantOverviewResponseDto
} from '../types/generated';
import type { ResponseDto, ResponsePagingDto, RequestConfig } from '../types/common';

/**
 * Tenant Service
 * Handles all tenant-related API calls
 */
export class TenantService extends BaseApiService {
    constructor() {
        super('/super-admin/tenants');
    }

    /**
     * Get all tenants with pagination
     */
    list = async (
        params?: TenantListQueryParams,
        config?: RequestConfig
    ): Promise<ResponsePagingDto<TenantGetResponseDto>> => {
        return this.getPaginated<TenantGetResponseDto>('', params, config);
    }

    /**
     * Get a single tenant by ID
     */
    getById = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<TenantGetResponseDto>> => {
        return this.get<TenantGetResponseDto>(`/${id}`, config);
    }

    /**
     * Get stats of a tenant
     */
    getStats = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<TenantOverviewResponseDto>> => {
        return this.get<TenantOverviewResponseDto>(`/overview`, config);
    }

    /**
     * Create a new tenant
     */
    create = async (
        data: TenantCreateRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.post('', data, config);
    }

    /**
     * Update an existing tenant
     */
    update = async (
        id: string,
        data: TenantUpdateRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.put(`/${id}`, data, config);
    }

    /**
    * Change package of an existing tenant
    */
    changePackage = async (
        id: string,
        data: TenantChangePackageRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.patch(`/${id}/change-package`, data, config);
    }

    /**
    * Reset password of an existing tenant
    */
    resetPassword = async (
        id: string,
        data: TenantResetPasswordRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.patch(`/${id}/reset-password`, data, config);
    }

    /**
     * Delete a tenant
     */
    deleteById = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.delete<DatabaseIdResponseDto>(`/${id}`, config);
    }

    /**
     * Activate a tenant
     */
    activate = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.patch<DatabaseIdResponseDto>(`/${id}/active`, undefined, config);
    }

    /**
     * Suspend a tenant
     */
    suspend = async (
        id: string,
        config?: RequestConfig
    ): Promise<ResponseDto<DatabaseIdResponseDto>> => {
        return this.patch<DatabaseIdResponseDto>(`/${id}/suspend`, undefined, config);
    }
}

// Export singleton instance
export const tenantService = new TenantService(); 
