/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface ResponseMetadataDto {
  /**
   * Language of the response message
   * @example "en"
   */
  language: string
  /**
   * Timestamp of the response
   * @example 1660190937231
   */
  timestamp: number
  /**
   * Timezone of the response
   * @example "Asia/Jakarta"
   */
  timezone: string
  /**
   * API path of the request
   * @example "/api/v1/test/hello"
   */
  path: string
  /**
   * Version of the API
   * @example "1"
   */
  version: string
  /**
   * Repository version of the application
   * @example "1.0.0"
   */
  repoVersion: string
}

export interface ResponseDto {
  /**
   * return specific status code for every endpoints
   * @example 200
   */
  statusCode: number
  /**
   * Message base on language
   * @example "message endpoint"
   */
  message: string
  /**
   * Contain metadata about API
   * @example {"language":"en","timestamp":1660190937231,"timezone":"Asia/Jakarta","path":"/api/v1/test/hello","version":"1","repoVersion":"1.0.0"}
   */
  metadata: ResponseMetadataDto
}

export interface ResponsePagingMetadataDto {
  /**
   * Language of the response message
   * @example "en"
   */
  language: string
  /**
   * Timestamp of the response
   * @example 1660190937231
   */
  timestamp: number
  /**
   * Timezone of the response
   * @example "Asia/Jakarta"
   */
  timezone: string
  /**
   * API path of the request
   * @example "/api/v1/test/hello"
   */
  path: string
  /**
   * Version of the API
   * @example "1"
   */
  version: string
  /**
   * Repository version of the application
   * @example "1.0.0"
   */
  repoVersion: string
  /** @example "Lionel Johns" */
  search?: string
  filters?: object
  /** @example 20 */
  perPage: number
  /** @example 1 */
  page?: number
  /** @example 5 */
  totalPage?: number
  /** @example 100 */
  count?: number
  /** @example 2 */
  nextPage?: number
  /** @example 0 */
  previousPage?: number
  /** @example "CfR3SeB4ms41Os5P" */
  nextCursor?: string
  /** @example "4KZ7xFpDWCmEkzgI" */
  previousCursor?: string
  /** @example true */
  hasNext: boolean
  /** @example true */
  hasPrevious: boolean
  /** @example "createdAt" */
  orderBy: string
  /** @example "asc" */
  orderDirection: 'asc' | 'desc'
  /** @example ["name"] */
  availableSearch: string[]
  /** @example ["createdAt","updatedAt"] */
  availableOrderBy: string[]
  /** @example "offset" */
  type: 'offset' | 'cursor'
}

export interface ResponsePagingDto {
  /**
   * return specific status code for every endpoints
   * @example 200
   */
  statusCode: number
  /**
   * Message base on language
   * @example "message endpoint"
   */
  message: string
  /** Contain metadata about API */
  metadata: ResponsePagingMetadataDto
  data: any[][]
}

export interface CountryResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * Country name
   * @minLength 1
   * @maxLength 100
   * @example "Virgin Islands, U.S."
   */
  name: string
  /**
   * Country code, Alpha 2 code version
   * @minLength 2
   * @maxLength 2
   * @example "SA"
   */
  alpha2Code: string
  /**
   * Country code, Alpha 3 code version
   * @minLength 3
   * @maxLength 3
   * @example "MAC"
   */
  alpha3Code: string
  /**
   * Country phone code
   * @example ["65"]
   */
  phoneCode: any[][]
  /** @example "Tokelau" */
  continent: string
  /** @example "Indian/Antananarivo" */
  timezone: string
}

export interface HelloDateResponseDto {
  /**
   * @format date-time
   * @example "2026-01-12T02:09:28.574Z"
   */
  date: string
  /** @example "2022-08-10T07:22:17.231Z" */
  iso: string
  /** @example 1660190937231 */
  timestamp: number
}

export interface HelloAppResponseDto {
  /** @example "Ack NestJS Boilerplate" */
  name: string
  /** @example "development" */
  env: 'production' | 'staging' | 'development' | 'local'
  /** @example "UTC" */
  timezone: string
}

export interface HelloAuthResponseDto {
  /** @example true */
  passwordAttempt: boolean
  /** @example 10 */
  passwordMaxAttempt: number
  /** @example 86400 */
  passwordExpiredInSeconds: number
  /** @example 3600 */
  passwordExpiredTemporaryInSeconds: number
  /** @example 31536000 */
  passwordPeriodInSeconds: number
}

export interface HelloMessageResponseDto {
  /** @example ["en"] */
  availableLanguage: 'en'[]
  /** @example "en" */
  defaultLanguage: 'en'
}

export interface HelloRequestResponseDto {
  /** @example 5000 */
  timeoutInMs: number
  /** @example 1048576 */
  bodyJsonLimitInBytes: number
  /** @example 1048576 */
  bodyRawLimitInBytes: number
  /** @example 1048576 */
  bodyTextLimitInBytes: number
  /** @example 1048576 */
  bodyUrlencodedLimitInBytes: number
  /** @example 1048576 */
  bodyApplicationOctetStreamLimitInBytes: number
  /** @example 60000 */
  throttleTtlInMs: number
  /** @example 100 */
  throttleLimit: number
}

export interface HelloResponseDto {
  date: HelloDateResponseDto
  app: HelloAppResponseDto
  auth: HelloAuthResponseDto
  message: HelloMessageResponseDto
  request: HelloRequestResponseDto
}

export interface AuthTokenResponseDto {
  /** @example "Bearer" */
  tokenType: string
  /** @example "user" */
  roleType: 'superAdmin' | 'admin' | 'user'
  /**
   * timestamp in minutes
   * @example 3600
   */
  expiresIn: number
  accessToken: string
  refreshToken: string
}

export interface UserTwoFactorResponseDto {
  /**
   * Base32 encoded secret to be stored in authenticator apps
   * @example "JBSWY3DPEHPK3PXP"
   */
  secret?: string
  /**
   * otpauth URL compatible with Google Authenticator and similar apps
   * @example "otpauth://totp/ACK%20Auth:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=ACK"
   */
  otpauthUrl?: string
  /**
   * Indicates whether the user is required to set up 2FA upon next login
   * @example false
   */
  isRequiredSetup: boolean
  /**
   * Challenge token to be used for completing 2FA login
   * @example "2b5b8933f0a44a94b3e1a96f8d2e2f21"
   */
  challengeToken: string
  /**
   * Challenge token TTL in milliseconds
   * @example 300
   */
  challengeExpiresInMs: number
  /**
   * Remaining backup codes count for the account
   * @example 8
   */
  backupCodesRemaining?: number
}

export interface UserLoginResponseDto {
  /**
   * Indicates whether an additional 2FA verification step is enable
   * @example false
   */
  isTwoFactorEnable: boolean
  /** Provides access and refresh tokens upon successful login */
  tokens?: AuthTokenResponseDto
  /** Provides details for completing the 2FA verification step */
  twoFactor?: UserTwoFactorResponseDto
}

export interface UserLoginRequestDto {
  /** @example "Laney.McKenzie@yahoo.com" */
  email: object
  /**
   * string password
   * @example "Ls0dnv74sh"
   */
  password: string
  /**
   * from where the user is logging in
   * @example "website"
   */
  from: 'website' | 'mobile'
}

export interface UserCreateSocialRequestDto {
  /**
   * @minLength 1
   * @maxLength 100
   * @example "Carl Bogisich"
   */
  name?: string
  /** @example "bcdcf98454dee6017ffc91a3" */
  countryId: string
  /**
   * boolean marketing
   * @example true
   */
  marketing: boolean
  /**
   * boolean cookies
   * @example true
   */
  cookies: boolean
  /**
   * from where the user is logging in
   * @example "website"
   */
  from: 'website' | 'mobile'
}

export interface UserSignUpRequestDto {
  /**
   * @maxLength 100
   * @example "Tyrese24@hotmail.com"
   */
  email: object
  /**
   * @minLength 1
   * @maxLength 100
   * @example "Carl Bogisich"
   */
  name?: string
  /** @example "bcdcf98454dee6017ffc91a3" */
  countryId: string
  /**
   * string password
   * @minLength 8
   * @maxLength 50
   * @example "5nlvjJGJCK@@!123"
   */
  password: string
  /**
   * boolean marketing
   * @example true
   */
  marketing: boolean
  /**
   * boolean cookies
   * @example true
   */
  cookies: boolean
  /**
   * enum user sign up from
   * @example "mobile"
   */
  from: 'mobile' | 'website'
}

export interface UserVerifyEmailRequestDto {
  /**
   * Verification token
   * @example "eYI22N4nAZk9n4ixpgyc"
   */
  token: string
}

export interface UserSendEmailVerificationRequestDto {
  /** @example "Laney.McKenzie@yahoo.com" */
  email: object
}

export interface UserForgotPasswordRequestDto {
  /** @example "Laney.McKenzie@yahoo.com" */
  email: object
}

export interface UserForgotPasswordResetRequestDto {
  /**
   * new string password, newPassword can't same with oldPassword
   * @minLength 8
   * @maxLength 50
   * @example "3nlreGTDTO@@!123"
   */
  newPassword: string
  /**
   * Two-factor authentication method
   * @example "code"
   */
  method?: 'code' | 'backupCodes'
  /**
   * digit code from authenticator app. required if method is "code"
   * @example "654321"
   */
  code?: string
  /**
   * One-time backup code (will be consumed on success)
   * @example "ABCD1234EF"
   */
  backupCode?: string
  /**
   * Forgot password token
   * @example "UI9qhYdYtJcrtgbCtmR5"
   */
  token: string
}

export interface UserLoginVerifyTwoFactorRequestDto {
  /**
   * Challenge token returned by the login endpoint when 2FA is required
   * @example "c07c5f0d6d0c4c6db1f6a6d38f5ce8fa"
   */
  challengeToken: string
  /**
   * Two-factor authentication method
   * @example "code"
   */
  method: 'code' | 'backupCodes'
  /**
   * digit code from authenticator app. required if method is "code"
   * @example "654321"
   */
  code?: string
  /**
   * One-time backup code (will be consumed on success)
   * @example "ABCD1234EF"
   */
  backupCode?: string
}

export interface UserTwoFactorEnableResponseDto {
  /**
   * List of newly generated backup codes. Each code can be used once.
   * @example ["ABCD1234EF","ZXCV5678GH"]
   */
  backupCodes: string[]
}

export interface UserLoginEnableTwoFactorRequestDto {
  /**
   * digit code from authenticator app
   * @example "654321"
   */
  code: string
  /**
   * Challenge token returned by the login endpoint when 2FA is required
   * @example "c07c5f0d6d0c4c6db1f6a6d38f5ce8fa"
   */
  challengeToken: string
}

export interface TermPolicyResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * Type of terms or policy
   * @example "termsOfService"
   */
  type: 'termsOfService' | 'privacy' | 'cookies' | 'marketing'
  /**
   * Status of terms or policy
   * @example "draft"
   */
  status: 'draft' | 'published'
  contents: any[][]
  /**
   * Version of the terms or policy
   * @example 1
   */
  version: number
  /**
   * Published date of the terms or policy
   * @format date-time
   * @example "2023-01-01T00:00:00.000Z"
   */
  publishedAt?: string
}

export interface RoleDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * Name of role
   * @example "District Marketing Assistant"
   */
  name: string
  /**
   * Description of role
   * @maxLength 500
   * @example "Sperno vulgus trado vilitas ducimus."
   */
  description?: string
  /**
   * Representative for role type
   * @example "admin"
   */
  type: 'superAdmin' | 'admin' | 'user'
  /** @default [] */
  abilities: any[][]
}

export interface UserTermPolicyDto {
  /**
   * Terms of Service acceptance
   * @example true
   */
  termsOfService: boolean
  /**
   * Privacy Policy acceptance
   * @example true
   */
  privacy: boolean
  /**
   * Cookie Policy acceptance
   * @example true
   */
  cookies: boolean
  /**
   * Marketing Policy acceptance
   * @example false
   */
  marketing: boolean
}

export interface AwsS3Dto {
  /**
   * S3 bucket name
   * @example "LZESEBKQIV"
   */
  bucket: string
  /**
   * S3 object key/path
   * @example "/usr/obj/straight.xsd"
   */
  key: string
  /**
   * CDN URL for the object
   * @example "https://slight-gray.name///media/though_uh_huh.oga"
   */
  cdnUrl?: string
  /**
   * Complete URL to access the object
   * @example "https://polite-costume.org///private/decriminalize_inasmuch.ifb"
   */
  completedUrl?: string
  /**
   * MIME type of the object
   * @example "image/jpeg"
   */
  mime: string
  /**
   * File extension
   * @example "jpg"
   */
  extension: string
  /**
   * Access level for the S3 object
   * @example "public"
   */
  access?: 'public' | 'private'
  /**
   * Size of the object in bytes
   * @example 1024
   */
  size: number
}

export interface UserTwoFactorDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /** @example "8535f37eeed2e24554b85a0e" */
  userId: string
  /**
   * Whether the user has 2FA enabled
   * @example false
   */
  enabled: boolean
  /**
   * Whether the user is required to set up 2FA
   * @example false
   */
  requiredSetup: boolean
  /**
   * @format date-time
   * @example "2025-12-17T12:13:46.540Z"
   */
  confirmedAt?: string
}

export interface UserListResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * @minLength 1
   * @maxLength 100
   */
  name?: string
  /**
   * @minLength 3
   * @maxLength 50
   */
  username: object
  /** @example true */
  isVerified: boolean
  /**
   * @format date-time
   * @example "2025-04-16T01:00:22.252Z"
   */
  verifiedAt?: string
  /**
   * @maxLength 100
   * @example "Milan96@gmail.com"
   */
  email: object
  /** @example "0ba3dccafbd9eecc2a301cb7" */
  roleId: string
  role: RoleDto
  /**
   * @format date-time
   * @example "2026-06-29T13:27:13.623Z"
   */
  passwordExpired?: string
  /**
   * @format date-time
   * @example "2025-07-21T03:39:01.418Z"
   */
  passwordCreated?: string
  /**
   * @min 0
   * @example 0
   */
  passwordAttempt?: number
  /**
   * @format date-time
   * @example "2026-01-11T10:13:54.595Z"
   */
  signUpDate: string
  /** @example "admin" */
  signUpFrom: 'system' | 'admin' | 'website' | 'mobile'
  /** @example "credential" */
  signUpWith: 'credential' | 'socialGoogle' | 'socialApple'
  /** @example "active" */
  status: 'active' | 'inactive' | 'blocked'
  /** @example "070afdde9e5ce0e1a26cae7e" */
  countryId: string
  /** @example "male" */
  gender?: 'male' | 'female'
  /**
   * Last login time of user
   * @format date-time
   * @example "2026-01-12T02:54:38.995Z"
   */
  lastLoginAt?: string
  /**
   * Last IP Address of user
   * @example "82.160.245.159"
   */
  lastIPAddress?: string
  /** @example "website" */
  lastLoginFrom?: 'website' | 'mobile'
  /** @example "credential" */
  lastLoginWith?: 'credential' | 'socialGoogle' | 'socialApple'
  termPolicy: UserTermPolicyDto
  photo?: AwsS3Dto
  twoFactor: UserTwoFactorDto
}

export interface UserCheckUsernameResponseDto {
  badWord: boolean
  exist: boolean
  pattern: boolean
}

export interface UserCheckUsernameRequestDto {
  /**
   * username to claim
   * @minLength 3
   * @maxLength 50
   * @example "john_doe123"
   */
  username: object
}

export interface UserCheckEmailResponseDto {
  badWord: boolean
  exist: boolean
}

export interface UserCheckEmailRequestDto {
  /**
   * @maxLength 100
   * @example "Tyrese24@hotmail.com"
   */
  email: object
}

export interface HealthAwsResponseDto {
  status: object
  /** @example {"awsPublicBucket":{"status":"up"},"awsPrivateBucket":{"status":"up"},"ses":{"status":"up"}} */
  info: object
  /** @example {"awsPublicBucket":{"status":"down"},"awsPrivateBucket":{"status":"down"},"ses":{"status":"down"}} */
  error: object
  /** @example {"awsPublicBucket":{"status":"up"},"awsPrivateBucket":{"status":"up"},"ses":{"status":"up"}} */
  details: object
}

export interface HealthDatabaseResponseDto {
  status: object
  /** @example {"database":{"status":"up"},"redis":{"status":"up"}} */
  info: object
  /** @example {"database":{"status":"down"},"redis":{"status":"down"}} */
  error: object
  /** @example {"database":{"status":"up"},"redis":{"status":"up"}} */
  details: object
}

export interface HealthThirdPartyResponseDto {
  status: object
  /** @example {"sentry":{"status":"up"}} */
  info: object
  /** @example {"sentry":{"status":"down"}} */
  error: object
  /** @example {"sentry":{"status":"up"}} */
  details: object
}

export interface HealthInstanceResponseDto {
  status: object
  /** @example {"memoryRss":{"status":"up"},"memoryHeap":{"status":"up"},"storage":{"status":"up"}} */
  info: object
  /** @example {"memoryRss":{"status":"down"},"memoryHeap":{"status":"down"},"storage":{"status":"down"}} */
  error: object
  /** @example {"memoryRss":{"status":"up"},"memoryHeap":{"status":"up"},"storage":{"status":"up"}} */
  details: object
}

export interface FeatureFlagResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /** Feature flag key */
  key: string
  /** Feature flag status */
  isEnable: boolean
  /** Feature flag metadata in JSON format */
  metadata: object
}

export interface RoleListResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * Name of role
   * @example "District Marketing Assistant"
   */
  name: string
  /**
   * Description of role
   * @maxLength 500
   * @example "Sperno vulgus trado vilitas ducimus."
   */
  description?: string
  /**
   * Representative for role type
   * @example "admin"
   */
  type: 'superAdmin' | 'admin' | 'user'
  /** count of abilities */
  abilities: number
}

export interface RoleAbilitiesResponseDto {
  /** @default [] */
  abilities: any[][]
}

export interface ApiKeyDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * Active flag of api key
   * @example true
   */
  isActive: boolean
  /**
   * Api Key start date
   * @format date-time
   * @example "2025-10-30T12:17:47.007Z"
   */
  startDate?: string
  /**
   * Api Key end date
   * @format date-time
   * @example "2026-07-13T05:59:41.463Z"
   */
  endDate?: string
  /**
   * Name of api key
   * @example "OyNVHKHYVr"
   */
  name?: string
  /**
   * Type of api key
   * @example "default"
   */
  type: 'system' | 'default'
  /**
   * Unique key of api key
   * @example "iXiuaahxmOGZzMe"
   */
  key: string
}

export interface ApiKeyCreateResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * Active flag of api key
   * @example true
   */
  isActive: boolean
  /**
   * Api Key start date
   * @format date-time
   * @example "2025-10-30T12:17:47.007Z"
   */
  startDate?: string
  /**
   * Api Key end date
   * @format date-time
   * @example "2026-07-13T05:59:41.463Z"
   */
  endDate?: string
  /**
   * Name of api key
   * @example "OyNVHKHYVr"
   */
  name?: string
  /**
   * Type of api key
   * @example "default"
   */
  type: 'system' | 'default'
  /**
   * Unique key of api key
   * @example "iXiuaahxmOGZzMe"
   */
  key: string
  /**
   * Secret key of ApiKey, only show at once
   * @example true
   */
  secret: string
}

export interface ApiKeyCreateRequestDto {
  /**
   * Api Key name
   * @example "Donnelly - Dicki"
   */
  name?: string
  /**
   * Api Key start date
   * @format date-time
   * @example "2026-01-12T01:35:55.847Z"
   */
  startAt?: string
  /**
   * Api Key end date
   * @format date-time
   * @example "2026-01-12T07:36:18.198Z"
   */
  endAt?: string
  /**
   * Api Key name
   * @example "default"
   */
  type: 'system' | 'default'
}

export interface ApiKeyUpdateRequestDto {
  /**
   * Api Key name
   * @example "Donnelly - Dicki"
   */
  name?: string
}

export interface ApiKeyUpdateDateRequestDto {
  /**
   * Api Key start date
   * @format date-time
   * @example "2026-01-12T01:35:55.847Z"
   */
  startAt?: string
  /**
   * Api Key end date
   * @format date-time
   * @example "2026-01-12T07:36:18.198Z"
   */
  endAt?: string
}

export interface ApiKeyUpdateStatusRequestDto {
  /**
   * API Key status
   * @example true
   */
  isActive: boolean
}

export interface RoleCreateRequestDto {
  /**
   * Description of role
   * @maxLength 500
   * @example "Ventosus attero vae."
   */
  description?: string
  /**
   * Representative for role type
   * @example "admin"
   */
  type: 'superAdmin' | 'admin' | 'user'
  /** Ability list of role */
  abilities: any[][]
  /**
   * Name of role
   * @example "Customer Implementation Orchestrator"
   */
  name: object
}

export interface RoleUpdateRequestDto {
  /**
   * Description of role
   * @maxLength 500
   * @example "Ventosus attero vae."
   */
  description?: string
  /**
   * Representative for role type
   * @example "admin"
   */
  type: 'superAdmin' | 'admin' | 'user'
  /** Ability list of role */
  abilities: any[][]
}

export interface UserMobileNumberResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * @minLength 8
   * @maxLength 20
   * @example "88457304"
   */
  number: string
  /**
   * @minLength 1
   * @maxLength 6
   * @example "DE"
   */
  phoneCode: string
  country: CountryResponseDto
}

export interface UserProfileResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * @minLength 1
   * @maxLength 100
   */
  name?: string
  /**
   * @minLength 3
   * @maxLength 50
   */
  username: object
  /** @example true */
  isVerified: boolean
  /**
   * @format date-time
   * @example "2025-04-16T01:00:22.252Z"
   */
  verifiedAt?: string
  /**
   * @maxLength 100
   * @example "Milan96@gmail.com"
   */
  email: object
  /** @example "0ba3dccafbd9eecc2a301cb7" */
  roleId: string
  role: RoleDto
  /**
   * @format date-time
   * @example "2026-06-29T13:27:13.623Z"
   */
  passwordExpired?: string
  /**
   * @format date-time
   * @example "2025-07-21T03:39:01.418Z"
   */
  passwordCreated?: string
  /**
   * @min 0
   * @example 0
   */
  passwordAttempt?: number
  /**
   * @format date-time
   * @example "2026-01-11T10:13:54.595Z"
   */
  signUpDate: string
  /** @example "admin" */
  signUpFrom: 'system' | 'admin' | 'website' | 'mobile'
  /** @example "credential" */
  signUpWith: 'credential' | 'socialGoogle' | 'socialApple'
  /** @example "active" */
  status: 'active' | 'inactive' | 'blocked'
  /** @example "070afdde9e5ce0e1a26cae7e" */
  countryId: string
  /** @example "male" */
  gender?: 'male' | 'female'
  /**
   * Last login time of user
   * @format date-time
   * @example "2026-01-12T02:54:38.995Z"
   */
  lastLoginAt?: string
  /**
   * Last IP Address of user
   * @example "82.160.245.159"
   */
  lastIPAddress?: string
  /** @example "website" */
  lastLoginFrom?: 'website' | 'mobile'
  /** @example "credential" */
  lastLoginWith?: 'credential' | 'socialGoogle' | 'socialApple'
  termPolicy: UserTermPolicyDto
  photo?: AwsS3Dto
  twoFactor: UserTwoFactorDto
  country: CountryResponseDto
  mobileNumbers?: UserMobileNumberResponseDto[]
}

export interface DatabaseIdDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
}

export interface UserCreateRequestDto {
  /**
   * @maxLength 100
   * @example "Tyrese24@hotmail.com"
   */
  email: object
  /** @example "d91f48c89b8a046ab3cf3fbb" */
  roleId: string
  /**
   * @minLength 1
   * @maxLength 100
   * @example "Carl Bogisich"
   */
  name?: string
  /** @example "bcdcf98454dee6017ffc91a3" */
  countryId: string
}

export interface UserUpdateStatusRequestDto {
  /** @default "active" */
  status: 'active' | 'inactive' | 'blocked'
}

export interface FileSingleDto {
  /**
   * Single file
   * @format binary
   */
  file: File
}

export interface PasswordHistoryResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /** @example "b7ad0fd1bbf8b45eed14b16d" */
  userId: string
  user: UserListResponseDto
  /** @example "admin" */
  type: 'signUp' | 'forgot' | 'admin' | 'profile'
  /**
   * @format date-time
   * @example "2026-02-17T02:54:45.594Z"
   */
  expiredAt: string
}

export interface RequestUserAgentBrowserDto {
  /** @example "Chrome" */
  name?: string
  /** @example "112.0.5615.49" */
  version?: string
  /** @example "112" */
  major?: string
  /** @example "mobile" */
  type?: string
}

export interface RequestUserAgentCpuDto {
  /** @example "amd64" */
  architecture?: string
}

export interface RequestUserAgentDeviceDto {
  /** @example "mobile" */
  type?: string
  /** @example "Apple" */
  vendor?: string
  /** @example "iPhone" */
  model?: string
}

export interface RequestUserAgentEngineDto {
  /** @example "WebKit" */
  name?: string
  /** @example "537.36" */
  version?: string
}

export interface RequestUserAgentOsDto {
  /** @example "iOS" */
  name?: string
  /** @example "16.3.1" */
  version?: string
}

export interface RequestUserAgentDto {
  ua?: string
  browser?: RequestUserAgentBrowserDto
  cpu?: RequestUserAgentCpuDto
  device?: RequestUserAgentDeviceDto
  engine?: RequestUserAgentEngineDto
  os?: RequestUserAgentOsDto
}

export interface ActivityLogResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /** @example "2e5a893ebcfcae7e0eec2a72" */
  userId: string
  user: UserListResponseDto
  /** @example "userLoginCredential" */
  action:
    | 'userCreated'
    | 'userBlocked'
    | 'userUpdateStatus'
    | 'userUpdateProfile'
    | 'userUpdatePhotoProfile'
    | 'userChangePassword'
    | 'userDeleteSelf'
    | 'userAddMobileNumber'
    | 'userUpdateMobileNumber'
    | 'userDeleteMobileNumber'
    | 'userClaimUsername'
    | 'userUpdatePasswordByAdmin'
    | 'userLoginCredential'
    | 'userLoginGoogle'
    | 'userLoginApple'
    | 'userRefreshToken'
    | 'userVerifiedEmail'
    | 'userSendVerificationEmail'
    | 'userSignedUp'
    | 'userResetPassword'
    | 'userRevokeSession'
    | 'userRevokeSessionByAdmin'
    | 'userRevokeAllSessions'
    | 'userRevokeAllSessionsByAdmin'
    | 'userAcceptTermPolicy'
    | 'userForgotPassword'
    | 'userReachMaxPasswordAttempt'
    | 'userSetupTwoFactor'
    | 'userEnableTwoFactor'
    | 'userDisableTwoFactor'
    | 'userVerifyTwoFactor'
    | 'userRegenerateTwoFactorBackupCodes'
    | 'adminSessionRevoke'
    | 'adminApiKeyCreate'
    | 'adminApiKeyReset'
    | 'adminApiKeyUpdate'
    | 'adminApiKeyUpdateDate'
    | 'adminApiKeyUpdateStatus'
    | 'adminApiKeyDelete'
    | 'adminRoleCreate'
    | 'adminRoleUpdate'
    | 'adminRoleDelete'
    | 'adminTermPolicyCreate'
    | 'adminTermPolicyDelete'
    | 'adminTermPolicyUpdateContent'
    | 'adminTermPolicyAddContent'
    | 'adminTermPolicyRemoveContent'
    | 'adminTermPolicyPublish'
    | 'adminUserCreate'
    | 'adminUserUpdateStatus'
    | 'adminUserUpdatePassword'
    | 'adminUserResetTwoFactor'
    | 'adminUserImport'
  /** @example "90.251.71.31" */
  ipAddress: string
  userAgent: RequestUserAgentDto
  /** @example {"exampleKey":"exampleValue"} */
  metadata?: object
}

export interface SessionResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /** @example "305e838ce1e6fc8de876fb5b" */
  userId: string
  user: UserListResponseDto
  /** @example "230.63.59.207" */
  ipAddress: string
  userAgent: RequestUserAgentDto
  /**
   * @format date-time
   * @example "2026-11-15T04:13:54.182Z"
   */
  expiredAt: string
  /**
   * @format date-time
   * @example "2027-01-06T22:53:07.865Z"
   */
  revokedAt?: string
  /** @example false */
  isRevoked: boolean
}

export interface TermPolicyCreateRequestDto {
  /**
   * Type of the terms policy
   * @example "privacy"
   */
  type: 'termsOfService' | 'privacy' | 'cookies' | 'marketing'
  /** Contents of the terms policy */
  contents: any[][]
  /**
   * Version of the terms policy
   * @example 1
   */
  version: number
}

export interface AwsS3PresignDto {
  /**
   * S3 object key/path
   * @example "/usr/obj/straight.xsd"
   */
  key: string
  /**
   * MIME type of the object
   * @example "image/jpeg"
   */
  mime: string
  /**
   * File extension
   * @example "jpg"
   */
  extension: string
  /**
   * Presigned URL for uploading the object to S3
   * @example "https://scented-worth.org/"
   */
  presignUrl: string
  /**
   * Expired in millisecond for each presign url
   * @example 10000
   */
  expiredIn: number
}

export interface TermPolicyContentPresignRequestDto {
  /**
   * Type of the terms policy
   * @example "privacy"
   */
  type: 'termsOfService' | 'privacy' | 'cookies' | 'marketing'
  size: number
  /**
   * Language of the term document
   * @example "en"
   */
  language: 'en'
  /**
   * Version of the terms policy
   * @example 1
   */
  version: number
}

export interface TermPolicyContentRequestDto {
  size: number
  /**
   * Language of the term document
   * @example "en"
   */
  language: 'en'
  /**
   * Key of the term document in storage
   * @example "terms/privacy/en/terms_privacy_en_v1.hbs"
   */
  key: string
}

export interface TermPolicyRemoveContentRequestDto {
  /**
   * Language of the term document
   * @example "en"
   */
  language: 'en'
}

export interface FeatureFlagUpdateStatusRequestDto {
  /**
   * Status of the feature flag
   * @example true
   */
  isEnable: boolean
  /**
   * Feature flag rollout percentage (0-100)
   * @example 50
   */
  rolloutPercent: number
}

export interface FeatureFlagUpdateMetadataRequestDto {
  /**
   * Feature flag metadata in JSON format
   * @example {"newFeature":true,"betaUserAccess":false,"maxRetries":3,"apiEndpoint":"https://api.example.com"}
   */
  metadata?: object
}

export interface UserUpdateProfileRequestDto {
  /**
   * @minLength 1
   * @maxLength 100
   * @example "Carl Bogisich"
   */
  name?: string
  /** @example "bcdcf98454dee6017ffc91a3" */
  countryId: string
  /** @example "male" */
  gender: 'male' | 'female'
}

export interface UserGeneratePhotoProfileRequestDto {
  size: number
  /** @default "jpg" */
  extension: 'jpg' | 'jpeg' | 'png'
}

export interface UserUpdateProfilePhotoRequestDto {
  size: number
  /**
   * photo path key
   * @example "user/profile/unique-photo-key.jpg"
   */
  photoKey: string
}

export interface UserChangePasswordRequestDto {
  /**
   * Two-factor authentication method
   * @example "code"
   */
  method?: 'code' | 'backupCodes'
  /**
   * digit code from authenticator app. required if method is "code"
   * @example "654321"
   */
  code?: string
  /**
   * One-time backup code (will be consumed on success)
   * @example "ABCD1234EF"
   */
  backupCode?: string
  /**
   * new string password, newPassword can't same with oldPassword
   * @minLength 8
   * @maxLength 50
   * @example "3nlreGTDTO@@!123"
   */
  newPassword: string
  /**
   * old string password
   * @example "rvtf1SAFKQ@@!123"
   */
  oldPassword: string
}

export interface UserAddMobileNumberRequestDto {
  /** @example "bcdcf98454dee6017ffc91a3" */
  countryId: string
  /**
   * @minLength 8
   * @maxLength 20
   * @example "844359281"
   */
  number: string
  /**
   * @minLength 1
   * @maxLength 6
   * @example "62"
   */
  phoneCode: string
}

export interface UserUpdateMobileNumberRequestDto {
  /** @example "bcdcf98454dee6017ffc91a3" */
  countryId: string
  /**
   * @minLength 8
   * @maxLength 20
   * @example "844359281"
   */
  number: string
  /**
   * @minLength 1
   * @maxLength 6
   * @example "62"
   */
  phoneCode: string
}

export interface UserClaimUsernameRequestDto {
  /**
   * username to claim
   * @minLength 3
   * @maxLength 50
   * @example "john_doe123"
   */
  username: object
}

export interface UserTwoFactorStatusResponseDto {
  /**
   * Whether two-factor authentication is enabled for the account
   * @example false
   */
  isEnabled: boolean
  /**
   * True when 2FA setup has been started but not yet confirmed
   * @example false
   */
  isPendingConfirmation: boolean
  /**
   * Remaining backup codes count for the account
   * @min 0
   * @example 8
   */
  backupCodesRemaining: number
  /**
   * When two-factor authentication was confirmed/enabled
   * @format date-time
   * @example "2025-01-01T00:00:00.000Z"
   */
  confirmedAt?: string
  /**
   * Last time two-factor authentication was used/verified
   * @format date-time
   * @example "2025-01-01T00:00:00.000Z"
   */
  lastUsedAt?: string
}

export interface UserTwoFactorSetupResponseDto {
  /**
   * Base32 encoded secret to be stored in authenticator apps
   * @example "JBSWY3DPEHPK3PXP"
   */
  secret: string
  /**
   * otpauth URL compatible with Google Authenticator and similar apps
   * @example "otpauth://totp/ACK%20Auth:user@example.com?secret=JBSWY3DPEHPK3PXP&issuer=ACK"
   */
  otpauthUrl: string
}

export interface UserTwoFactorEnableRequestDto {
  /**
   * digit code from authenticator app
   * @example "654321"
   */
  code: string
}

export interface UserTwoFactorDisableRequestDto {
  /**
   * Two-factor authentication method
   * @example "code"
   */
  method: 'code' | 'backupCodes'
  /**
   * digit code from authenticator app. required if method is "code"
   * @example "654321"
   */
  code?: string
  /**
   * One-time backup code (will be consumed on success)
   * @example "ABCD1234EF"
   */
  backupCode?: string
}

export interface TermPolicyUserAcceptanceResponseDto {
  /**
   * Database document identifier
   * @example "fcdffc04d1e7d2e2e3b85ac8"
   */
  id: string
  /**
   * Date created at
   * @format date-time
   * @example "2026-01-12T05:29:15.362Z"
   */
  createdAt: string
  /** created by */
  createdBy?: string
  /**
   * Date updated at
   * @format date-time
   * @example "2026-01-11T08:31:49.326Z"
   */
  updatedAt: string
  /** updated by */
  updatedBy?: string
  /**
   * Date delete at
   * @format date-time
   */
  deletedAt?: string
  /** Delete by */
  deletedBy?: string
  /**
   * Identifier of the user who accepted the terms or policy
   * @example "5cb2fb359d3be1c7df76ccfc"
   */
  userId: string
  user: UserListResponseDto
  /**
   * Identifier of the terms or policy accepted
   * @example "62092ff8316a68f7325f052d"
   */
  termPolicyId: string
  termPolicy: TermPolicyResponseDto
  /**
   * Date when the terms or policy was accepted
   * @format date-time
   * @example "2026-01-11T13:18:39.739Z"
   */
  acceptedAt: string
}

export interface TermPolicyAcceptRequestDto {
  /**
   * Type of the terms policy
   * @example "privacy"
   */
  type: 'termsOfService' | 'privacy' | 'cookies' | 'marketing'
}
