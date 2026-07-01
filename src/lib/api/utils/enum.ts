export enum TaskMyState {
  InCompleted = 'in_complete',
  Completed = 'completed'
}

export enum Role {
  ADMIN = 'admin',
  EDITOR = 'editor',
  USER = 'user'
}
export enum Status {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DRAFT = 'draft'
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female'
}

export const ROLE_CONFIG: Record<
  Role,
  { color: 'primary' | 'info' | 'success'; label: string; bg: string; textColor: string }
> = {
  admin: { color: 'primary', label: Role.ADMIN, bg: '#7367F01A', textColor: '#7367F0' },
  editor: { color: 'info', label: Role.EDITOR, bg: '#00CFE81A', textColor: '#00CFE8' },
  user: { color: 'success', label: Role.USER, bg: '#28C76F1A', textColor: '#28C76F' }
}

export enum UploadStatus {
  DONE = 'done',
  ERROR = 'error',
  UPLOADING = 'uploading'
}

export enum Direction {
  LEFT = 'left',
  RIGHT = 'right'
}

export enum FeedbacksStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  DONE = 'done'
}
