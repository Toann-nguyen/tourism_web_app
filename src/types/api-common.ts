/**
 * Common API response types
 */

export interface ApiError {
    statusCode: number;
    message: string;
    error?: string;
    data?: any;
  }
  
  export interface ResponseMetadataDto {
    language?: string;
    timestamp?: number;
    timezone?: string;
    path?: string;
    version?: string;
    repoVersion?: string;
  }
  
  export interface ResponseDto<T = any> {
    statusCode: number;
    message: string;
    _metadata?: ResponseMetadataDto;
    data?: T;
  }
  
  export interface PaginationRequest {
    search?: string;
    filters?: Record<string, any>;
    page?: number;
    perPage?: number;
    orderBy?: string;
    orderDirection?: 'asc' | 'desc';
  }
  
  export interface PaginationMetadata extends PaginationRequest {
    availableSearch?: string[];
    availableOrderBy?: string[];
    availableOrderDirection?: ('asc' | 'desc')[];
    total?: number;
    totalPage?: number;
  }
  
  export interface ResponsePagingMetadataDto extends ResponseMetadataDto {
    pagination?: PaginationMetadata;
  }
  
  export interface ResponsePagingDto<T = any> {
    statusCode: number;
    message: string;
    _metadata?: ResponsePagingMetadataDto;
    data?: T[];
  }
  
  /**
   * Generic API response handler types
   */
  export type ApiResponse<T> = Promise<ResponseDto<T>>;
  export type ApiPaginatedResponse<T> = Promise<ResponsePagingDto<T>>;
  
  /**
   * Request configuration types
   */
  export interface RequestConfig {
    headers?: Record<string, string>;
    params?: Record<string, any>;
    signal?: AbortSignal;
  }
  
  /**
   * File upload types
   */
  export interface FileUploadResponse {
    bucket: string;
    completedUrl: string;
    extension: string;
    key: string;
    mime: string;
  }
  