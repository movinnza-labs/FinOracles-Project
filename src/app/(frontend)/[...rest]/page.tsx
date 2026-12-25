import { notFound } from 'next/navigation'

/**
 * Unknown multi-segment URLs (e.g. /old/page). Without this route they get Next.js' bare default
 * 404, outside the site layout, with no navigation and no page_not_found event.
 */
export default function UnmatchedPage() {
  notFound()
}
