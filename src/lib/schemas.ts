import { z } from 'zod'

/**
 * Request-body schemas for API routes. Routes parse with `parseJsonBody`
 * (src/lib/validate.ts) and then use the *original* body for the write —
 * schemas validate the fields the route depends on, they don't strip the
 * rest of the admin-form payload.
 */

const email = z.string().trim().toLowerCase().pipe(z.string().email())

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email,
  subject: z.string().max(200).optional(),
  message: z.string().trim().min(2).max(5000),
  reason: z.string().trim().max(100).optional(),
  // Honeypot: a real user never fills this (hidden field). Bots do.
  honeypot: z.string().optional(),
})

export const newsletterSubscribeSchema = z.object({ email })

export const analyticsEventSchema = z.object({
  page: z.string().startsWith('/').max(500),
  event: z.string().max(50).optional(),
  referrer: z.string().max(500).optional(),
})

export const courseWriteSchema = z.object({
  title: z.string().trim().min(1).max(200),
}).passthrough()

export const lessonWriteSchema = z.object({
  title: z.string().trim().min(1).max(200),
  type: z.enum(['video', 'text', 'quiz', 'mixed']).optional(),
  content: z.string().max(200_000).optional(),
}).passthrough()

/** Partial variants for update endpoints (fields optional, still typed). */
export const courseUpdateSchema = courseWriteSchema.partial()
export const lessonUpdateSchema = lessonWriteSchema.partial()

export const enrollSchema = z.object({
  courseId: z.string().trim().min(1),
})

export const progressSchema = z.object({
  lessonId: z.string().trim().min(1),
  answers: z.array(z.number().int()).optional(),
})

export const completeSchema = z.object({
  answers: z.array(z.number().int()).default([]),
})

export const commentSchema = z.object({
  content: z.string().trim().min(1).max(1000),
  parent_id: z.string().trim().min(1).optional(),
})

export const adminUserCreateSchema = z.object({
  email,
  name: z.string().trim().min(1).max(120).optional(),
  password: z.string().min(8).max(200),
})
