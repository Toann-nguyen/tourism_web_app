import axios from 'axios';

import { BaseApiService } from './base.service';
import type {
    AuthLoginRequestDto,
    AuthLoginResponseDto,
    AuthRefreshResponseDto,
    AuthChangePasswordRequestDto
} from '../types/generated';
import type { ResponseDto, RequestConfig } from '../types/common';
import { handleApiError } from '../utils/error-handler';

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */
export class AuthService extends BaseApiService {
    constructor() {
        super('/super-admin/auth');
    }

    /**
     * Login with username and password
     */
    login = async (
        data: AuthLoginRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<AuthLoginResponseDto>> => {
        return this.post<AuthLoginResponseDto, AuthLoginRequestDto>(
            '/login',
            data,
            config
        );
    }

    /**
     * Refresh access token
     * Note: This endpoint requires the refresh token to be passed as Bearer token
     */
    refresh = async (
        config?: RequestConfig
    ): Promise<ResponseDto<AuthRefreshResponseDto>> => {
        try {
            const response = await axios.post<ResponseDto<AuthRefreshResponseDto>>(
                `${process.env.NEXT_PUBLIC_API_URL}${this.basePath}/refresh`,
                undefined,
                this.toAxiosConfig(config)
            );


            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    /**
     * Change password
     * Requires authenticated user
     */
    changePassword = async (
        data: AuthChangePasswordRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<void>> => {
        return this.patch<void, AuthChangePasswordRequestDto>(
            '/change-password',
            data,
            config
        );
    }

    /**
     * Initialize super admin user
     * This is typically used for first-time setup
     */
    initSuperAdmin = async (
        data: AuthLoginRequestDto,
        config?: RequestConfig
    ): Promise<ResponseDto<void>> => {
        return this.post<void, AuthLoginRequestDto>(
            '/../users/init',
            data,
            config
        );
    }
}

// Export singleton instance
export const authService = new AuthService(); 
