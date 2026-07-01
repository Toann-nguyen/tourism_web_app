import type { UploadStatus } from '@/lib/api/utils/enum'

export interface MediaFileItem {
  id: string
  file?: File
  raw?: File
  preview: string | null
  status: UploadStatus
  error: string | null
  progress: number
  starred: boolean
}

export interface MediaUploadValidation {
  valid: boolean
  error: string | null
}

export const mediaUploadService = {
  MAX_IMAGE_SIZE: 5 * 1024 * 1024,
  MAX_VIDEO_SIZE: 25 * 1024 * 1024,

  ACCEPTED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'],
  ACCEPTED_VIDEO_TYPES: ['video/mp4'],

  validate(file: File): MediaUploadValidation {
    const isImage = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/')

    if (!isImage && !isVideo) {
      return { valid: false, error: `Định dạng không hỗ trợ: ${file.type}` }
    }

    if (isImage && !this.ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      return { valid: false, error: 'Ảnh chỉ hỗ trợ JPG, PNG, SVG, WEBP' }
    }

    if (isVideo && !this.ACCEPTED_VIDEO_TYPES.includes(file.type)) {
      return { valid: false, error: 'Video chỉ hỗ trợ MP4' }
    }

    if (isImage && file.size > this.MAX_IMAGE_SIZE) {
      return { valid: false, error: 'Ảnh không được vượt quá 5MB' }
    }

    if (isVideo && file.size > this.MAX_VIDEO_SIZE) {
      return { valid: false, error: 'Video không được vượt quá 25MB' }
    }

    return { valid: true, error: null }
  },

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`

    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
  },

  generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
  },

  createPreview(file: File): Promise<string | null> {
    return new Promise(resolve => {
      if (file.type.startsWith('video/')) {
        resolve(null)

        return
      }

      const reader = new FileReader()

      reader.onload = e => resolve(e.target?.result as string)
      reader.readAsDataURL(file)
    })
  },

  async uploadFile(file: File, onProgress: (progress: number) => void): Promise<{ success: boolean; url: string }> {
    return new Promise(resolve => {
      let progress = 0

      const interval = setInterval(() => {
        progress += Math.random() * 20

        if (progress >= 100) {
          progress = 100
          clearInterval(interval)
          onProgress(100)
          resolve({ success: true, url: URL.createObjectURL(file) })
        } else {
          onProgress(Math.floor(progress))
        }
      }, 200)
    })
  },

  async uploadMultiple(
    files: MediaFileItem[],
    onFileProgress: (id: string, progress: number) => void,
    onFileComplete: (id: string, res: any) => void,
    onFileError: (id: string, error: string) => void
  ): Promise<void> {
    const CONCURRENCY = 3
    const queue = [...files]
    const active: Promise<any>[] = []

    const runNext = (): Promise<void> | undefined => {
      if (queue.length === 0) return

      const item = queue.shift()!

      // Bỏ qua item không có raw file (ảnh cũ từ URL)
      const rawFile = item.raw

      if (!rawFile) {
        return runNext()
      }

      const task = this.uploadFile(rawFile, p => onFileProgress(item.id, p))
        .then(res => onFileComplete(item.id, res))
        .catch(err => onFileError(item.id, err.message))
        .finally(() => {
          active.splice(active.indexOf(task), 1)

          return runNext()
        })

      active.push(task)

      return undefined
    }

    for (let i = 0; i < Math.min(CONCURRENCY, files.length); i++) {
      runNext()
    }

    await Promise.allSettled(active)
  }
}
