import type { NextRequest } from 'next/server'
import type { z } from 'zod'
import { apiError } from '@/lib/supabase/helpers'

/**
 * Parse a JSON request body against a zod schema.
 * Returns `{ ok: true, data, raw }` (raw = the untouched parsed JSON, for
 * writes that need fields beyond the schema) or `{ ok: false, response }`
 * with a 400 response. Malformed JSON is a 400, never a 500.
 */
export async function parseJsonBody<S extends z.ZodTypeAny>(
  req: NextRequest,
  schema: S,
): Promise<{ ok: true; data: z.infer<S>; raw: any } | { ok: false; response: Response }> {
  let raw: any
  try {
    raw = await req.json()
  } catch {
    return { ok: false, response: apiError('Request body must be valid JSON', 400) }
  }
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    const first = parsed.error.issues[0]
    const path = first.path.length ? `${first.path.join('.')}: ` : ''
    return { ok: false, response: apiError(`${path}${first.message}`, 400) }
  }
  return { ok: true, data: parsed.data, raw }
}
