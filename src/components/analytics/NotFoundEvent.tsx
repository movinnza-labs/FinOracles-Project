'use client'

import { useEffect } from 'react'
import { pushEvent } from '@/lib/track'

/** Reports a 404 page view, to find broken links. */
export function NotFoundEvent() {
  useEffect(() => {
    pushEvent('page_not_found', { page_type: 'not_found', page_referrer: document.referrer || undefined })
  }, [])
  return null
}
