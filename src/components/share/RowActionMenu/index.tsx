'use client'

import { useTranslations } from 'next-intl'

import OptionMenu from '@core/components/option-menu'

import type { RowActionMenuProps } from './types'

export default function RowActionMenu({ viewHref, editHref, onDelete, extraOptions = [] }: RowActionMenuProps) {
  const t = useTranslations('common')

  const options = [
    viewHref && {
      text: t('xem'),
      icon: <i className='tabler-eye' />,
      href: viewHref,
      menuItemProps: {
        sx: {
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          '&:hover': {
            color: 'primary.main',
            backgroundColor: '#8E5DFF29'
          }
        }
      }
    },

    editHref && {
      text: t('sua'),
      icon: <i className='tabler-edit' />,
      href: editHref,
      menuItemProps: {
        sx: {
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          '&:hover': {
            color: 'primary.main',
            backgroundColor: '#8E5DFF29'
          }
        }
      }
    },

    ...extraOptions.map(({ text, icon, href, onClick }) => ({
      text,
      icon,
      href,
      menuItemProps: {
        onClick,
        sx: {
          display: 'flex',
          alignItems: 'center',
          gap: 1.5
        }
      }
    })),

    onDelete && {
      text: t('xoa'),
      icon: <i className='tabler-trash' />,
      menuItemProps: {
        onClick: onDelete,
        sx: {
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          '&:hover': {
            color: 'primary.main',
            backgroundColor: '#8E5DFF29'
          }
        }
      }
    }
  ].filter(Boolean)

  if (options.length === 0) return null

  return (
    <OptionMenu
      icon={<i className='tabler-dots' />}
      iconButtonProps={{
        size: 'small',
        sx: {
          color: 'text.secondary',
          '&:hover': {
            backgroundColor: '#8E5DFF29'
          }
        }
      }}
      options={options as any}
    />
  )
}
