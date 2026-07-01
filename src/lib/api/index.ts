/**
 * Central API export file
 * Import and use services from here
 */

// Export all services
export { authService } from './services/auth.service';
export { packageService } from './services/package.service';
export { uploadService } from './services/upload.service';

// Export types
export * from './types/common';
export * from './types/generated';

// Export utilities
export { StandardApiError, getErrorMessage } from './utils/error-handler';

// Export base service for extending
export { BaseApiService } from './services/base.service';

// Export axios instance for custom usage
export { default as axiosInstance } from './config'; 
