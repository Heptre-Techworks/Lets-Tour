import Script from 'next/script'
import React from 'react'

import { defaultTheme } from '../ThemeSelector/types'

// The public site is designed light-only: backgrounds stay white in every theme (globals.css has no
// dark palette). Following the visitor's dark-mode setting (or the admin panel's theme, which shares
// the 'payload-theme' storage key) only switched text to light grey on those white backgrounds, so
// the site always renders light. Sections on dark images set their own data-theme="dark".
export const InitTheme: React.FC = () => {
  return (
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
    <Script
      dangerouslySetInnerHTML={{
        __html: `document.documentElement.setAttribute('data-theme', '${defaultTheme}')`,
      }}
      id="theme-script"
      strategy="beforeInteractive"
    />
  )
}
