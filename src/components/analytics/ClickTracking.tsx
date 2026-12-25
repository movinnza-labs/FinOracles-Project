'use client'

import { useEffect } from 'react'
import { pushEvent } from '@/lib/track'

/**
 * Pushes phone_click, whatsapp_click and cta_click for the whole site. Mounted once in the root
 * layout. It only observes clicks (capture phase) and never stops or changes them.
 */
export function ClickTracking() {
  useEffect(() => {
    window.mvClickTracking = true
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return

      const link = e.target.closest('a[href]')
      const href = link?.getAttribute('href') ?? ''
      const event = /^tel:/i.test(href)
        ? 'phone_click'
        : /wa\.me|api\.whatsapp\.com/i.test(href)
          ? 'whatsapp_click'
          : null
      if (link && event) {
        pushEvent(event, {
          link_url: href.split('?')[0],
          label: (link.getAttribute('aria-label') || link.textContent || '').trim().slice(0, 60),
        })
      }

      const cta = e.target.closest('[data-cta-location]')
      if (cta) {
        pushEvent('cta_click', {
          cta_location: cta.getAttribute('data-cta-location'),
          cta_text: cta.getAttribute('data-cta-text'),
        })
      }
    }
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [])

  return null
}
