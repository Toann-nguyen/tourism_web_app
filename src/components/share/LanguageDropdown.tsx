'use client'

// React Imports
import { useRef, useState, useTransition } from 'react'

// Next Imports

// MUI Imports
import { useParams } from 'next/navigation'

import IconButton from '@mui/material/IconButton'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'

// Type Imports
import { useLocale, useTranslations } from 'next-intl'

import { routing, type Locale } from '@/i18n/routing'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import { usePathname, useRouter } from '@/i18n/navigation'



const LanguageDropdown = () => {
  // States
  const [open, setOpen] = useState(false)

  // Refs
  const anchorRef = useRef<HTMLButtonElement>(null)

  // Hooks
  const t = useTranslations('LocaleSwitcher');

  const router = useRouter()
  const pathname = usePathname()
  const params = useParams()
  const { settings } = useSettings()
  const lang = useLocale();

  const handleClose = () => {
    setOpen(false)
  }

  const handleToggle = () => {
    setOpen(prevOpen => !prevOpen)
  }

  const [isPending, startTransition] = useTransition()

  function onSelectChange(nextLocale: Locale) {
    handleClose()


    startTransition(() => {
      router.replace(

        // @ts-expect-error -- TypeScript will validate that only known `params`
        // are used in combination with a given `pathname`. Since the two will
        // always match for the current route, we can skip runtime checks.
        { pathname, params },
        { locale: nextLocale }
      )
    })
  }

  return (
    <>
      <IconButton ref={anchorRef} onClick={handleToggle} className='text-textPrimary' disabled={isPending}>
        <i className='tabler-language' />
      </IconButton>
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-start'
        anchorEl={anchorRef.current}
        className='min-is-[160px] !mbs-3 z-[1]'
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{ transformOrigin: placement === 'bottom-start' ? 'left top' : 'right top' }}
          >
            <Paper className={settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg'}>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList onKeyDown={handleClose}>
                  {routing.locales.map(cur => (
                    <MenuItem
                      key={cur}
                      onClick={() => onSelectChange(cur)}
                      selected={lang === cur}
                    >
                      {t('locale', { locale: cur })}
                    </MenuItem>
                  ))}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default LanguageDropdown
