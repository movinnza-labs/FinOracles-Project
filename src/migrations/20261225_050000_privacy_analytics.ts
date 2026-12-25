import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { richText } from '../seed/lexical'

/**
 * Adds the "Analytics" section to the published Privacy Policy, for a database seeded before Google
 * Analytics was installed. Skipped when the page already mentions Google Analytics. On a fresh
 * database there is no page yet and the seed writes the same text itself.
 */

type Doc = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const TEXT =
  'We use Google Analytics and Microsoft Clarity to understand how visitors use this site. These tools collect data such as pages visited, clicks and scrolling. They do not collect what you type in forms.'

const plain = (node: Doc): string =>
  node.type === 'text' ? String(node.text ?? '') : ((node.children ?? []) as Doc[]).map(plain).join('')

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const common = { req, context: { disableRevalidate: true }, overrideAccess: true, depth: 0 } as const
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'privacy-policy' } },
    limit: 1,
    ...common,
  })
  const doc = docs[0] as Doc | undefined
  if (!doc || doc._status !== 'published') return

  const layout = structuredClone(doc.layout ?? []) as Doc[]
  const bodies = layout.filter((b) => b.blockType === 'content' && b.body?.root)
  if (!bodies.length || bodies.some((b) => plain(b.body.root).includes('Google Analytics'))) return

  const added = (richText([{ h2: 'Analytics' }, TEXT]).root as Doc).children as Doc[]
  const isMarker = (n: Doc) => n.type === 'heading' && plain(n) === 'Data security and retention'
  const target = bodies.find((b) => b.body.root.children.some(isMarker)) ?? bodies[bodies.length - 1]
  const children = target.body.root.children as Doc[]
  const at = children.findIndex(isMarker)
  children.splice(at === -1 ? children.length : at, 0, ...added)

  await payload.update({
    collection: 'pages',
    id: doc.id,
    data: { layout, _status: 'published' } as never,
    ...common,
  })
  payload.logger.info('[privacy-analytics] added the Analytics section to the Privacy Policy')
}

/** Content-only migration: rolling back the code leaves the text in place. */
export async function down(_args: MigrateDownArgs): Promise<void> {}
