export function formatGender(gender?: 'male' | 'female' | 'other' | string | null): string {
  switch (gender) {
    case 'male':
      return 'Nam'
    case 'female':
      return 'Nữ'
    case 'other':
      return 'Khác'
    default:
      return ''
  }
}

export function formatTaskStatus(taskStatus?: 'active' | 'inactive' | 'pending' | string | null): string {
  switch (taskStatus) {
    case 'active':
      return 'Hoạt động'
    case 'pending':
      return 'Chờ duyệt'
    default:
      return ''
  }
}
