'use client'

// React Imports
import { forwardRef } from 'react'

// Next Imports
import type { LinkProps } from 'next/link'

import { Link } from '@/i18n/navigation'

// Type Imports
import type { ChildrenType } from '../types'

type RouterLinkProps = LinkProps &
  Partial<ChildrenType> & {
    className?: string
  }

export const RouterLink = forwardRef((props: RouterLinkProps, ref: any) => {
  // Props
  const { href, className, ...other } = props

  return (
    <Link ref={ref} href={href} className={className} {...(other as any)}>
      {props.children}
    </Link>
  )
})
