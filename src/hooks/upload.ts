import { useMutation } from '@tanstack/react-query';

import { uploadService } from '@/lib/api/services/upload.service';

// Upload hooks
export const useUpload = () => {
  return useMutation({
    mutationFn: (file: File) => uploadService.upload(file).then(res => res.data?.completedUrl ?? ''),
  });
};
