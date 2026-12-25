/**
 * One helper for every dataLayer push (GTM container GTM-5VXN65L6, which also sends GA4).
 * GTM remembers old values, so every push sends every key; a missing key would reuse the last one.
 * Never pass a name, phone number, email address or message.
 */
const KEYS = [
  'form_type',
  'service',
  'interest',
  'cta_location',
  'cta_text',
  'source_path',
  'page_type',
  'error_type',
  'error_reason',
  'reason',
  'link_url',
  'label',
  'page_referrer',
] as const

type EventParams = Partial<Record<(typeof KEYS)[number], string | null>>

declare global {
  interface Window {
    dataLayer?: unknown[]
    /** Tells GTM's temporary WhatsApp/phone bridge tag that the site pushes those clicks itself. */
    mvClickTracking?: boolean
  }
}

export function pageType(path = window.location.pathname): string {
  const p = path.replace(/\/+$/, '') || '/'
  if (p === '/') return 'home'
  if (p === '/products') return 'products'
  if (p.startsWith('/products/')) return 'product'
  if (p === '/services') return 'services'
  if (p.startsWith('/services/')) return 'service'
  if (p === '/blog') return 'blog'
  if (p.startsWith('/blog/')) return 'blog_post'
  if (p.startsWith('/tools')) return 'tools'
  if (p.startsWith('/contact')) return 'contact'
  if (p.startsWith('/about')) return 'about'
  if (p.startsWith('/login')) return 'login'
  if (/privacy|disclaimer/.test(p)) return 'legal'
  return 'other'
}

export function pushEvent(event: string, params: EventParams = {}) {
  const empty = Object.fromEntries(KEYS.map((k) => [k, undefined]))
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    ...empty,
    source_path: window.location.pathname,
    page_type: pageType(),
    ...params,
    event,
  })
}
