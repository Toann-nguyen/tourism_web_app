# API Services Documentation

This directory contains a production-ready API service layer for a Next.js application using Axios, TypeScript, and NextAuth for authentication.

## 📁 Folder Structure

```
src/lib/api/
├── config.ts           # Base Axios configuration with interceptors
├── index.ts            # Central export file
├── services/
│   ├── base.service.ts # Base service class with common functionality
│   ├── auth.service.ts # Authentication-related API calls
│   ├── package.service.ts # Package management API calls
│   └── upload.service.ts  # File upload API calls
├── types/
│   ├── common.ts       # Common types for API responses
│   └── generated.ts    # Types generated from swagger.json
└── utils/
    └── error-handler.ts # Error handling utilities
```

## 🚀 Features

- **Automatic Token Management**: Tokens are automatically attached to requests via interceptors
- **Token Refresh**: Automatic token refresh when access token expires
- **Error Handling**: Centralized error handling with custom error types
- **Retry Logic**: Automatic retry for network errors with exponential backoff
- **Type Safety**: Full TypeScript support with generated types from Swagger
- **Request Cancellation**: Supports AbortController for cancelling requests
- **File Uploads**: Built-in support for file uploads with progress tracking

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
```

### NextAuth Setup

The API services are integrated with NextAuth. Configure NextAuth in your app:

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth/auth.config'

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

## 📖 Usage Examples

### Basic API Call

```typescript
import { packageService } from '@/lib/api'

// Get all packages
const packages = await packageService.list({
  page: 1,
  perPage: 10,
  status: 'active'
})

// Get single package
const package = await packageService.getById('package-id')

// Create package
const newPackage = await packageService.create({
  name: 'Premium Package',
  quota: {
    maxClass: 50,
    maxStudent: 500,
    maxTeacher: 100
  }
})
```

### Using with React Hook

```typescript
import { useApi } from '@/hooks/useApi';
import { packageService } from '@/lib/api';

export function PackageList() {
  const { data, loading, error, execute } = useApi(packageService.list);

  useEffect(() => {
    execute({ page: 1, perPage: 10 });
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {data?.map(pkg => (
        <div key={pkg._id}>{pkg.name}</div>
      ))}
    </div>
  );
}
```

### File Upload

```typescript
import { uploadService } from '@/lib/api'

const handleFileUpload = async (file: File) => {
  try {
    const response = await uploadService.upload(file)
    console.log('File uploaded:', response.data)
  } catch (error) {
    console.log('Upload failed:', error)
  }
}
```

### Error Handling

```typescript
import { StandardApiError, getErrorMessage } from '@/lib/api'

try {
  const data = await packageService.create(packageData)
} catch (error) {
  if (error instanceof StandardApiError) {
    // Handle specific error codes
    switch (error.statusCode) {
      case 401:
        // Unauthorized - redirect to login
        break
      case 422:
        // Validation error
        console.log('Validation errors:', error.data)
        break
      default:
        // Show generic error message
        alert(getErrorMessage(error))
    }
  }
}
```

## 🔒 Authentication Flow

1. User logs in via NextAuth credentials provider
2. Access token and refresh token are stored in JWT
3. Access token is automatically attached to all API requests
4. When access token expires, refresh token is used to get new tokens
5. If refresh fails, user is redirected to login

## 🛠️ Extending the API Services

### Creating a New Service

```typescript
// services/tenant.service.ts
import { BaseApiService } from './base.service'
import { TenantGetResponseDto } from '../types/generated'

export class TenantService extends BaseApiService {
  constructor() {
    super('/super-admin/tenants')
  }

  async list(params?: any) {
    return this.getPaginated<TenantGetResponseDto>('', params)
  }

  async getById(id: string) {
    return this.get<TenantGetResponseDto>(`/${id}`)
  }
}

export const tenantService = new TenantService()
```

### Adding Custom Headers

```typescript
const response = await packageService.list(
  { page: 1 },
  {
    headers: {
      'x-custom-lang': 'es',
      'x-tenant-id': 'tenant-123'
    }
  }
)
```

## 🧪 Testing

### Mocking API Calls

```typescript
// __mocks__/api.ts
export const packageService = {
  list: jest.fn().mockResolvedValue({ data: [] }),
  getById: jest.fn(),
  create: jest.fn()
}
```

### Testing Components

```typescript
import { render, waitFor } from '@testing-library/react';
import { SessionProvider } from 'next-auth/react';

test('loads packages', async () => {
  const { getByText } = render(
    <SessionProvider session={mockSession}>
      <PackageList />
    </SessionProvider>
  );

  await waitFor(() => {
    expect(getByText('Package 1')).toBeInTheDocument();
  });
});
```

## 🎯 Best Practices

1. **Always use the `useApi` hook** for React components to handle loading states and cleanup
2. **Handle errors gracefully** - show user-friendly messages
3. **Use TypeScript types** - leverage the generated types for type safety
4. **Cancel requests** when components unmount to prevent memory leaks
5. **Cache responses** when appropriate using React Query or SWR
6. **Validate file sizes** before uploading to prevent server errors

## 🔍 Troubleshooting

### Common Issues

1. **401 Unauthorized**: Check if the user is logged in and session is valid
2. **Network Error**: Verify the API URL in environment variables
3. **CORS Issues**: Ensure your API server allows requests from your Next.js domain
4. **Type Errors**: Regenerate types if the API schema changes

### Debug Mode

Enable debug logging:

```typescript
// In development, axios logs are automatically enabled
// For production debugging:
axiosInstance.interceptors.request.use(request => {
  console.log('Starting Request:', request)
  return request
})
```
