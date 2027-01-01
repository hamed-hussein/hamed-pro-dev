// Unit tests for pure helpers: gamification math, slug generation, SEO.
// Run with: npm run test:unit
import assert from 'node:assert'
import { levelForXp, badgesFor, XP } from '../../src/lib/gamification'
import { generateSlug } from '../../src/lib/utils/slug'
import { absoluteUrl, generateSEOMetadata, SITE_URL } from '../../src/lib/utils/seo'
import { resolveHomeStats } from '../../src/lib/content/home-stats'

let passed = 0
const check = (name: string, fn: () => void) => {
  fn()
  passed += 1
  console.log(`  ✅ ${name}`)
}

console.log('\n========== GAMIFICATION ==========')
check('level 1 at 0 XP', () => {
  assert.deepEqual(levelForXp(0), { level: 1, intoLevel: 0, nextLevelNeed: 100 })
})
check('level 2 at 100 XP, next need 150', () => {
  assert.deepEqual(levelForXp(100), { level: 2, intoLevel: 0, nextLevelNeed: 150 })
})
check('progress within a level is tracked', () => {
  assert.deepEqual(levelForXp(120), { level: 2, intoLevel: 20, nextLevelNeed: 150 })
})
check('multi-level XP compounds (100 + 150 + 200)', () => {
  assert.deepEqual(levelForXp(450), { level: 4, intoLevel: 0, nextLevelNeed: 250 })
})
check('negative XP clamps to level 1', () => {
  assert.equal(levelForXp(-50).level, 1)
})
check('badges derive from events, streak, and XP', () => {
  const badges = badgesFor({
    xp_points: 1200,
    longest_streak: 8,
    events: [{ event: 'lesson_complete' }, { event: 'final_quiz_pass' }],
  })
  const byId = Object.fromEntries(badges.map(b => [b.id, b.earned]))
  assert.equal(byId['first-lesson'], true)
  assert.equal(byId['quiz-ace'], true)
  assert.equal(byId['streak-7'], true)
  assert.equal(byId['xp-1000'], true)
  assert.equal(byId['course-graduate'], false)
  assert.equal(byId['community'], false)
})
check('XP table stays positive', () => {
  assert.ok(Object.values(XP).every(v => v > 0))
})

console.log('\n========== SLUG ==========')
check('generateSlug lowercases and hyphenates', () => {
  assert.equal(generateSlug('React Basics'), 'react-basics')
})
check('generateSlug strips punctuation', () => {
  assert.equal(generateSlug('Next.js & TypeScript!'), 'nextjs-and-typescript')
})
check('generateSlug collapses repeated separators', () => {
  assert.equal(generateSlug('  Hello   World  '), 'hello-world')
})

console.log('\n========== SEO ==========')
check('absoluteUrl joins without double slashes', () => {
  assert.equal(absoluteUrl('/courses'), `${SITE_URL}/courses`)
  assert.equal(absoluteUrl('courses'), `${SITE_URL}/courses`)
})
check('generateSEOMetadata builds title, canonical, og image', () => {
  const meta = generateSEOMetadata({ title: 'React Basics', url: '/courses/react' })
  assert.equal(meta.title, 'React Basics | Hamed Hussein')
  assert.equal(meta.alternates?.canonical, `${SITE_URL}/courses/react`)
  assert.equal((meta.openGraph as any).images[0].url, `${SITE_URL}/og/default.png`)
  assert.equal((meta.openGraph as any).url, `${SITE_URL}/courses/react`)
})
check('generateSEOMetadata handles urls without leading slash', () => {
  const meta = generateSEOMetadata({ url: 'about' })
  assert.equal(meta.alternates?.canonical, `${SITE_URL}/about`)
})
check('noindex sets robots noindex/nofollow', () => {
  const meta = generateSEOMetadata({ noindex: true })
  assert.deepEqual(meta.robots, { index: false, follow: false })
})
check('SITE_URL is never localhost', () => {
  assert.ok(!/localhost|127\.0\.0\.1/.test(SITE_URL))
})

console.log('\n========== HOME STATS ==========')
check('empty published stats fall back to the four supplied numbers', () => {
  const out = resolveHomeStats([] as any[])
  assert.equal(out.length, 4)
  assert.equal((out as any[])[0].label, 'Years of coding')
  assert.equal((out as any[])[0].value, 5)
  assert.equal((out as any[])[0].suffix, '+')
})
check('published stats always win over the fallback', () => {
  const rows = [{ label: 'Projects shipped', value: 12, icon: 'Rocket' }]
  assert.deepEqual(resolveHomeStats(rows), rows)
})
check('a single published row is enough to suppress the fallback', () => {
  const rows = [{ label: 'Projects shipped', value: 12, icon: 'Rocket' }]
  assert.equal(resolveHomeStats(rows).length, 1)
})

console.log(`\n========== RESULTS: ${passed} passed, 0 failed ==========`)
