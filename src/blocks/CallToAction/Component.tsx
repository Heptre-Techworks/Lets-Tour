import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'

// CMSLink renders a plain link, so the CTA styles its links as buttons (same yellow as the Form block's button).
const linkClasses = {
  default: 'bg-yellow-500 text-white hover:bg-yellow-600',
  outline: 'border border-yellow-500 text-yellow-700 hover:bg-yellow-50',
}

export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  const validLinks = (links || []).filter(({ link }) => link && (link.label || link.url || link.reference))

  if (!richText && validLinks.length === 0) {
    return null
  }

  return (
    <div className="container">
      <div className="bg-card rounded border-border border p-4 flex flex-col gap-8 md:flex-row md:justify-between md:items-center">
        <div className="max-w-[48rem] flex items-center">
          {richText && <RichText className="mb-0" data={richText} enableGutter={false} />}
        </div>
        {validLinks.length > 0 && (
          <div className="flex flex-col gap-4">
            {validLinks.map(({ link }, i) => {
              const { appearance, ...linkProps } = link
              return (
                <CMSLink
                  key={i}
                  {...(linkProps as any)}
                  className={cn(
                    'inline-flex items-center justify-center whitespace-nowrap rounded-lg px-6 py-3 text-base sm:text-lg font-medium transition-all duration-200',
                    linkClasses[appearance === 'outline' ? 'outline' : 'default'],
                  )}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
