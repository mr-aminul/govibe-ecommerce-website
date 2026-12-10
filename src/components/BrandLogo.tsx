'use client'

import { useState } from 'react'
import Link from 'next/link'
import { resolveSiteMediaUrl } from '@/lib/website/media-url'

type BrandLogoProps = {
  className?: string
  /** `dark` = black mark for light backgrounds; `light` = white mark for dark backgrounds */
  variant?: 'dark' | 'light'
  heightClassName?: string
  /** Optional override (e.g. Website → Menu logo). */
  src?: string | null
}

const LOGO_SRC = {
  dark: '/logo-dark.png',
  light: '/logo.png',
} as const

/**
 * Site brand mark using the GoVibe wordmark image.
 * Falls back to the built-in file, then a text mark, so the nav never shows a broken icon.
 */
export function BrandLogo({
  className = '',
  variant = 'dark',
  heightClassName = 'h-8 md:h-9',
  src: srcOverride,
}: BrandLogoProps) {
  const builtIn = variant === 'light' ? LOGO_SRC.light : LOGO_SRC.dark
  const primary = resolveSiteMediaUrl(srcOverride || builtIn, builtIn)
  const [src, setSrc] = useState<string | null>(primary)
  const [failedPrimary, setFailedPrimary] = useState(primary)

  // Menu logo changed (admin preview) → try the new file again.
  if (failedPrimary !== primary) {
    setFailedPrimary(primary)
    setSrc(primary)
  }

  return (
    <Link
      href="/"
      className={`inline-flex items-center ${className}`}
      aria-label="GoVibe home"
      prefetch={false}
    >
      {src ? (
        <img
          src={src}
          alt="GoVibe"
          className={`w-auto ${heightClassName}`}
          width={714}
          height={536}
          decoding="async"
          fetchPriority="high"
          onError={() => {
            if (src !== builtIn) setSrc(builtIn)
            else setSrc(null)
          }}
        />
      ) : (
        <span
          className={[
            'font-display flex items-center font-extrabold tracking-tight text-[1.35rem] md:text-[1.5rem]',
            heightClassName,
            variant === 'light' ? 'text-white' : 'text-navy',
          ].join(' ')}
        >
          GoVibe
        </span>
      )}
    </Link>
  )
}
