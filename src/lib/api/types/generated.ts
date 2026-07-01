/**
 * Types generated from swagger.json
 * Do not edit manually - these are auto-generated
 */

// Auth Types
export interface AuthLoginRequestDto {
    username: string;
    password: string;
}

export interface AuthLoginResponseDto {
    accessToken: string;
    refreshToken: string;
}

export interface AuthRefreshResponseDto {
    accessToken: string;
    refreshToken: string;
}

export interface AuthChangePasswordRequestDto {
    newPassword: string;
    oldPassword: string;
}

// Package Types
export interface PackageQuotaDto {
    maxClass: number;
    maxStudent: number;
    maxTeacher: number;
}

export interface PackageGetResponseDto {
    _id: string;
    createdAt: string;
    createdBy?: string;
    updatedAt: string;
    updatedBy?: string;
    deleted: boolean;
    deletedAt?: string;
    deletedBy?: string;
    status: PackageStatus;
    name: string;
    quota: PackageQuotaDto;
}

export interface PackageCreateRequestDto {
    name: string;
    quota: PackageQuotaDto;
}

export interface PackageUpdateRequestDto {
    name: string;
    quota: PackageQuotaDto;
}

// Tenant Types
export interface TenantOverviewResponseDto {
    total: number;
    totalNew: number;
    totalActive: number;
    totalInactive: number;
}

export interface TenantStatsDto {
    totalTeacher?: number;
    totalClass?: number;
    totalStudent?: number;
    totalCourse?: number;
}

export interface TenantGetResponseDto {
    _id: string;
    createdAt: string;
    createdBy?: string;
    updatedAt: string;
    updatedBy?: string;
    deleted: boolean;
    deletedAt?: string;
    deletedBy?: string;
    domain: string;
    logo: string;
    shortName: string;
    name: string;
    description?: string;
    email?: string;
    package: PackageGetResponseDto;
    packageExpiredAt: string;
    status: TenantStatus;
    username: string;
    stats?: TenantStatsDto;
}

export interface TenantCreateRequestDto {
    domain: string;
    logo: string;
    shortName: string;
    name: string;
    description?: string;
    email?: string;
    username: string;
    package: string;
    packageExpiredAt: string;
}

export interface TenantUpdateRequestDto {
    logo?: string;
    shortName?: string;
    name?: string;
    description?: string;
    email?: string;
}

export interface TenantChangePackageRequestDto {
    package: string;
    packageExpiredAt: string;
}

export interface TenantResetPasswordRequestDto {
    password: string;
}

// User Types
export interface UserFindRequestDto {
    username: string;
}

// Database Types
export interface DatabaseIdResponseDto {
    _id: string;
}

// Query Parameter Types
export interface PaginationQueryParams {
    search?: string;
    perPage?: number;
    page?: number;
    orderBy?: string;
    orderDirection?: 'asc' | 'desc';
}

export interface PackageListQueryParams extends PaginationQueryParams {
    status?: 'active' | 'suspended';
}

export interface TenantListQueryParams extends PaginationQueryParams {
    status?: 'active' | 'inactive';
}

// API Endpoint Types
export enum PackageStatus {
    active = 'active',
    suspended = 'suspended'
}

export enum TenantStatus {
    active = 'active',
    inactive = 'inactive'
}

// Custom headers
export interface CustomHeaders {
    'x-custom-lang'?: string;
    'x-tenant-id'?: string;
} 
