'use client'

import { SessionProvider } from 'next-auth/react';
import { ConfirmProvider } from "material-ui-confirm";

import { SnackbarProvider } from 'notistack'

import { DialogsProvider } from '@toolpad/core/useDialogs';

import type { ChildrenType } from '@/@core/types';
import { QueryProvider } from '@/providers/query-provider';

const ClientProviders = ({ children }: ChildrenType) => {

  return (
    <QueryProvider>
    <SessionProvider>
      <ConfirmProvider defaultOptions={{
        buttonOrder: ['confirm', 'cancel'],
        confirmationText: 'Xác nhận',
        cancellationText: 'Quay lại',
        confirmationButtonProps: {
          color: 'primary',
          variant: 'contained',
        },
        cancellationButtonProps: {
          color: 'secondary',
          variant: 'tonal',
        },
        dialogProps: {
          sx: {
            '& .MuiDialog-paper': {
              maxWidth: 452,
            },
            '& .MuiDialogTitle-root': {
              pb: 4,
              textAlign: 'center'
            },
            '& .MuiDialogActions-root': {
              justifyContent: 'center'
            },
            '& .MuiDialogContent-root': {
              textAlign: 'center',
              px: 13,
            },
            '& .MuiDialogContentText-root': {
              color: 'var(--mui-palette-text-primary)'
            }
          }
        },
      }}>
        <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
          <DialogsProvider>
            {children}
          </DialogsProvider>
        </SnackbarProvider>
      </ConfirmProvider>
    </SessionProvider>
    </QueryProvider>
  )
}

export default ClientProviders
