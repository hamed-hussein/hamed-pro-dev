// Plain-assert tests for the lesson video URL resolver.
// Run with: npm run test:video
import assert from 'node:assert'
import { parseVideoUrl, normalizeVideoUrl, validateLessonVideo } from '../../src/lib/utils/video'

let passed = 0
const check = (name: string, fn: () => void) => {
  fn()
  passed += 1
  console.log(`  ✅ ${name}`)
}

check('youtube watch?v= parses to embed URL', () => {
  const v = parseVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
  assert.equal(v?.kind, 'youtube')
  assert.equal(v?.id, 'dQw4w9WgXcQ')
  assert.equal(v?.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
})

check('youtube watch with extra params keeps only the id', () => {
  const v = parseVideoUrl('https://www.youtube.com/watch?v=abc&t=42s&list=PL123')
  assert.equal(v?.id, 'abc')
  assert.equal(v?.embedUrl, 'https://www.youtube-nocookie.com/embed/abc')
})

check('youtu.be short link parses', () => {
  assert.equal(parseVideoUrl('https://youtu.be/xyz987')?.embedUrl, 'https://www.youtube-nocookie.com/embed/xyz987')
})

check('youtube Shorts and already-embedded links parse', () => {
  assert.equal(parseVideoUrl('https://www.youtube.com/shorts/xyz987')?.id, 'xyz987')
  assert.equal(parseVideoUrl('https://www.youtube-nocookie.com/embed/xyz987')?.id, 'xyz987')
})

check('vimeo link parses to player URL', () => {
  const v = parseVideoUrl('https://vimeo.com/123456789')
  assert.equal(v?.kind, 'vimeo')
  assert.equal(v?.embedUrl, 'https://player.vimeo.com/video/123456789')
})

check('direct mp4 file URL parses as file', () => {
  const v = parseVideoUrl('https://yawrixelaguczogjgxmv.supabase.co/storage/v1/object/public/uploads/courses/lesson-1.mp4')
  assert.equal(v?.kind, 'file')
  assert.equal(v?.embedUrl, 'https://yawrixelaguczogjgxmv.supabase.co/storage/v1/object/public/uploads/courses/lesson-1.mp4')
})

check('relative storage path parses as file', () => {
  assert.equal(parseVideoUrl('/uploads/courses/lesson.mp4')?.kind, 'file')
})

check('garbage / empty / non-video URLs return null', () => {
  assert.equal(parseVideoUrl(''), null)
  assert.equal(parseVideoUrl('   '), null)
  assert.equal(parseVideoUrl('not a url'), null)
  assert.equal(parseVideoUrl('https://example.com/page'), null)
  assert.equal(parseVideoUrl('https://www.youtube.com/'), null)
  assert.equal(parseVideoUrl(null), null)
  assert.equal(parseVideoUrl(undefined), null)
})

check('normalizeVideoUrl canonicalises watch links', () => {
  assert.equal(normalizeVideoUrl('https://youtube.com/watch?v=abc'), 'https://www.youtube-nocookie.com/embed/abc')
  assert.equal(normalizeVideoUrl('https://youtube.com/watch?v=abc'), normalizeVideoUrl('https://youtu.be/abc'))
})

check('video lesson without a URL is rejected', () => {
  const r = validateLessonVideo('video', '')
  assert.ok('error' in r)
})

check('video lesson with a bad URL is rejected', () => {
  const r = validateLessonVideo('video', 'https://example.com/video')
  assert.ok('error' in r)
})

check('text lesson with no video is fine', () => {
  assert.deepEqual(validateLessonVideo('text', ''), { video_url: null })
})

check('mixed lesson with a video URL normalises it', () => {
  const r = validateLessonVideo('mixed', 'https://youtu.be/abc')
  assert.deepEqual(r, { video_url: 'https://www.youtube-nocookie.com/embed/abc' })
})

console.log(`\n========== RESULTS: ${passed} passed, 0 failed ==========`)
