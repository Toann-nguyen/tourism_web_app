'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Box, Button, Grid, Paper, Typography } from '@mui/material'

import { useTranslations } from 'next-intl'

import CustomTextField from '@core/components/mui/TextField'
import Editor from '@/components/share/TextEditor/RichTextEditor'

import { ROUTES } from '@/constants/routes'
import { useFaq } from '@/hooks/faq/faq'
import { Link as NextLink } from '@/i18n/navigation'

export default function Page() {
  const t = useTranslations('faq')
  const params = useParams()
  const id = params?.id as string

  const { data: faqRes } = useFaq(id)

  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')

  useEffect(() => {
    const detail = faqRes?.data

    if (detail) {
      setQuestion(detail.question ?? '')
      setAnswer(detail.answer ?? '')
    }
  }, [faqRes])

  return (
    <Box display="flex" flexDirection="column" gap={4} flex={1}>
      <Box display="flex" alignItems="center" gap={1}>
        <Typography variant="body2" color="text.secondary">
          {t('quan_ly_phan_hoi')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('danh_sach_faq')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          /
        </Typography>
        <Typography variant="body2" fontWeight={700} color="text.primary">
          {t('chi_tiet_faq')}
        </Typography>
      </Box>

      <Box display="flex" flexDirection="column" gap={4} flex={1}>
        <Typography variant="h5" fontWeight={700}>
          {t('chi_tiet_faq')}
        </Typography>

        <Paper className="p-6 common-paper" elevation={0}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12 }}>
              <CustomTextField
                value={question}
                fullWidth
                label={t('cau_hoi')}
                multiline
                rows={3}
                disabled
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Editor
                value={answer}
                onChange={() => { }}
                label={t('giai_dap')}
                placeholder={t('giai_dap')}
                disabled
                minHeight={200}
                variant="outlined"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box display="flex" gap={2} justifyContent="flex-start">
                <Button component={NextLink} href={ROUTES.FAQ.LIST} variant="tonal">
                  {t('tro_lai')}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    </Box>
  )
}

