'use client'

// Third-party Imports
import classnames from 'classnames'

// Component Imports
// import { InputAdornment } from '@mui/material'

import NavToggle from './NavToggle'
import ModeDropdown from '@components/layout/shared/ModeDropdown'
import UserDropdown from '@components/layout/shared/UserDropdown'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'
import { NavCollapseIcons } from '@/@menu/vertical-menu'
import useVerticalNav from '@/@menu/hooks/useVerticalNav'

// import CustomTextField from '@/@core/components/mui/TextField'
import LanguageDropdown from '@/components/share/LanguageDropdown'

const NavbarContent = () => {
  const { isBreakpointReached } = useVerticalNav()

  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex items-center gap-4'>
        <NavToggle />
        {!isBreakpointReached && (
          <NavCollapseIcons
            lockedIcon={<i className='tabler-layout-sidebar text-xl' />}
            unlockedIcon={<i className='tabler-layout-sidebar text-xl' />}
            closeIcon={<i className='tabler-layout-sidebar text-xl' />}
          />
        )}
        <div className="h-6 w-px bg-divider"></div>
        {/* <CustomTextField
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='tabler-search' />
                </InputAdornment>
              )
            }
          }}
          color='secondary'
          placeholder='Tìm kiếm'
          sx={{
            '& .MuiInputBase-root': {
              border: 'none',
              boxShadow: 'none',
            }
          }}
        /> */}
      </div>
      <div className='flex items-center gap-4'>
        <LanguageDropdown />
        <ModeDropdown />
        <div className="h-6 w-px bg-divider"></div>
        <UserDropdown />
      </div>
    </div>
  )
}

export default NavbarContent
