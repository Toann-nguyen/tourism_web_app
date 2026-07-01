import { useState, useEffect } from 'react'

import { Dialog, DialogContent, DialogActions, Button, Select, MenuItem, FormControl, Typography } from '@mui/material'

import { useTranslations } from 'next-intl'

import { FeedbacksStatus } from '@/lib/api/utils/enum'

interface UpdateStatusModalProps {
  open: boolean
  onClose: () => void
  onConfirm: (status: FeedbacksStatus) => void
  currentStatus: FeedbacksStatus | string
}

export default function UpdateStatusModal({ open, onClose, onConfirm, currentStatus }: UpdateStatusModalProps) {
  const [status, setStatus] = useState<FeedbacksStatus | string>(currentStatus)
  const t = useTranslations('feedbacks')

  useEffect(() => {
    setStatus(currentStatus)
  }, [currentStatus, open])

  const handleConfirm = () => {
    onConfirm(status as FeedbacksStatus)
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='xs' fullWidth PaperProps={{ sx: { borderRadius: 2, padding: 2 } }}>
      <Typography variant='h5' fontWeight={600} textAlign='center' mt={2} mb={1}>
        {t('vui_long_chon_trang_thai')}
      </Typography>
      <DialogContent sx={{ px: 4, py: 2 }}>
        <FormControl fullWidth>
          <Select
            value={status}
            onChange={e => setStatus(e.target.value as string)}
            displayEmpty
            size='small'
            sx={{ borderRadius: 2 }}
          >
            <MenuItem value={FeedbacksStatus.PENDING}>{t('cho_xu_ly')}</MenuItem>
            <MenuItem value={FeedbacksStatus.IN_PROGRESS}>{t('dang_xu_ly')}</MenuItem>
            <MenuItem value={FeedbacksStatus.DONE}>{t('da_xu_ly')}</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 2, pt: 2, gap: 2 }}>
        <Button variant='contained' color='primary' onClick={handleConfirm} sx={{ minWidth: 120 }}>
          {t('xac_nhan')}
        </Button>
        <Button
          variant='contained'
          onClick={onClose}
          sx={{
            minWidth: 120,
            bgcolor: 'action.hover',
            color: 'text.primary',
            '&:hover': { bgcolor: 'action.selected', color: 'text.primary' }
          }}
          fullWidth={false}
        >
          {t('quay_lai')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
