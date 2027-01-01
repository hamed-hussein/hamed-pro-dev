#!/usr/bin/env node
/**
 * Tell IndexNow (Bing, Yandex, Seznam, Naver) that pages changed.
 *
 *   node scripts/indexnow.mjs                    # every URL in the sitemap
 *   node scripts/indexnow.mjs / /projects /cv    # only these paths
 *   SITE_URL=https://example.com node scripts/indexnow.mjs
 *
 * IndexNow is fire-and-forget: engines answer 200/202 when they accept the
 * batch, and Google does not use it (it has no public ping endpoint — use the
 * Search Console URL inspection tool for Google).
 *
 * Requirements: the key file must be live at <host>/<key>.txt before this runs,
 * so deploy the build that contains it first.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SITE_URL = (process.env.SITE_URL || 'https://hamedhussein.is-a.dev').replace(/\/$/, '')

function readKey() {
  try {
    const src = readFileSync(resolve(root, 'src/lib/indexnow.ts'), 'utf8')
    const key = src.match(/INDEXNOW_KEY\s*=\s*'([^']+)'/)?.[1]
    if (key) return key
  } catch {}
  const file = readdirSync(resolve(root, 'public')).find(f => /^[a-f0-9]{32}\.txt$/.test(f))
  return file?.replace('.txt', '') ?? null
}

async function sitemapPaths() {
  const res = await fetch(`${SITE_URL}/sitemap.xml`).catch(() => null)
  if (!res) throw new Error(`cannot reach ${SITE_URL} — check the URL and your connection`)
  if (!res.ok) throw new Error(`sitemap fetch failed: HTTP ${res.status} from ${SITE_URL}/sitemap.xml`)
  const xml = await res.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(m => m[1])
    .map(u => u.replace(SITE_URL, '') || '/')
}

async function main() {
  const key = readKey()
  if (!key) throw new Error('No IndexNow key found (src/lib/indexnow.ts or public/<key>.txt)')

  const args = process.argv.slice(2)
  const paths = args.length > 0 ? args : await sitemapPaths()
  const urlList = paths.map(p => (p.startsWith('http') ? p : `${SITE_URL}${p.startsWith('/') ? p : `/${p}`}`))

  // Fail loudly if the key file is not actually served — otherwise every engine
  // rejects the batch and the only symptom is silence.
  const keyCheck = await fetch(`${SITE_URL}/${key}.txt`).catch(() => null)
  if (!keyCheck?.ok) {
    console.error(`✗ ${SITE_URL}/${key}.txt returned ${keyCheck?.status ?? 'no response'}`)
    console.error('  Either the site is unreachable from here, or the build with the key file is not deployed yet.')
    process.exit(1)
  }

  console.log(`Submitting ${urlList.length} URL(s) to IndexNow for ${SITE_URL} …`)
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(SITE_URL).host,
      key,
      keyLocation: `${SITE_URL}/${key}.txt`,
      urlList,
    }),
  }).catch(() => null)

  if (!res) {
    console.error('✗ could not reach api.indexnow.org (network blocked?) — URLs were valid, nothing was submitted')
    process.exit(1)
  }

  // 200 = accepted, 202 = accepted (key pending validation), 4xx = problem.
  console.log(`IndexNow responded: HTTP ${res.status}`)
  if (!res.ok) {
    console.error(await res.text())
    process.exit(1)
  }
  console.log('✓ Submitted. Bing usually picks these up within hours.')
}

main().catch(err => {
  console.error('✗', err.message)
  process.exit(1)
})
