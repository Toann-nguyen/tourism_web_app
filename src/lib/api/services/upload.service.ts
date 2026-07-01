import { BaseApiService } from './base.service';
import type { ResponseDto, RequestConfig, FileUploadResponse } from '../types/common';

/**
 * Upload Service
 * Handles file upload operations
 */
export class UploadService extends BaseApiService {
    constructor() {
        super('/upload');
    }

    /**
     * Upload a single file
     * @param file - The file to upload (max 5MB)
     * @param config - Optional request configuration
     */
    upload = async (
        file: File,
        config?: RequestConfig
    ): Promise<ResponseDto<FileUploadResponse>> => {
        return this.uploadFile<FileUploadResponse>('', file, 'file', config);
    }

    /**
     * Upload multiple files
     * @param files - Array of files to upload
     * @param config - Optional request configuration
     */
    uploadMultiple = async (
        files: File[],
        config?: RequestConfig
    ): Promise<ResponseDto<FileUploadResponse[]>> => {
        const uploadPromises = files.map(file => this.upload(file, config));

        try {
            const results = await Promise.all(uploadPromises);

            return {
                statusCode: 200,
                message: 'Files uploaded successfully',
                data: results.map(result => result.data!),
            };
        } catch (error) {
            throw error;
        }
    }
}

// Export singleton instance
export const uploadService = new UploadService(); 
