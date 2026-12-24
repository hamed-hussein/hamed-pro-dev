import { NextRequest } from 'next/server'
import { getDocuments, createDocument, deleteDocument } from '@/lib/supabase/db'
import { getCurrentUser, apiSuccess, apiError } from '@/lib/supabase/helpers'
import { awardXp, XP } from '@/lib/gamification'
import { parseJsonBody } from '@/lib/validate'
import { commentSchema } from '@/lib/schemas'
import { rateLimited } from '@/lib/rate-limit'

export async function GET(req: NextRequest, { params }: { params: { lessonId: string } }) {
  try {
    const comments = await getDocuments('lesson_comments', {
      filters: [
        { field: 'lesson_id', operator: 'eq', value: params.lessonId },
        { field: 'status', operator: 'eq', value: 'visible' },
      ],
      orderBy: { field: 'created_at', direction: 'asc' },
    })

    // Resolve author names.
    const userIds = Array.from(new Set(comments.map((c: any) => c.user_id)))
    let authors: Record<string, { name: string; avatar_url: string | null }> = {}
    if (userIds.length > 0) {
      const profiles = await getDocuments('profiles', {
        filters: [{ field: 'id', operator: 'in', value: userIds }],
      })
      authors = Object.fromEntries(
        profiles.map((p: any) => [p.id, { name: p.name || p.email?.split('@')[0] || 'Student', avatar_url: p.avatar_url || null }])
      )
    }

    return apiSuccess(comments.map((c: any) => ({ ...c, author: authors[c.user_id] || { name: 'Student', avatar_url: null } })))
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function POST(req: NextRequest, { params }: { params: { lessonId: string } }) {
  try {
    const user = await getCurrentUser(req)
    if (!user) return apiError('Unauthorized', 401)

    const limit = rateLimited(req, `comments:${user.uid}`, { limit: 20, windowSeconds: 60 })
    if (!limit.ok) return apiError('Too many comments. Please wait a moment.', 429)

    const parsed = await parseJsonBody(req, commentSchema)
    if (!parsed.ok) return parsed.response
    const { content, parent_id } = parsed.data

    // Replies (one level deep): parent must be a top-level comment on this lesson.
    let parentId: string | null = null
    if (typeof parent_id === 'string' && parent_id) {
      const parents = await getDocuments('lesson_comments', { filters: [{ field: 'id', operator: 'eq', value: parent_id }] })
      if (!parents[0] || parents[0].lesson_id !== params.lessonId || parents[0].parent_id) {
        return apiError('Invalid parent comment', 400)
      }
      parentId = parent_id
    }

    const comment = await createDocument('lesson_comments', {
      lesson_id: params.lessonId,
      user_id: user.uid,
      content: content.trim().slice(0, 1000),
      status: 'visible',
      parent_id: parentId,
    })

    await awardXp(user.uid, XP.COMMENT_POSTED, 'comment_posted', { lesson_id: params.lessonId })

    return apiSuccess({ ...comment, author: { name: user.name, avatar_url: user.image || null } }, 'Comment posted')
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { lessonId: string } }) {
  try {
    const user = await getCurrentUser(req)
    if (!user) return apiError('Unauthorized', 401)

    const { commentId } = await req.json()
    if (!commentId) return apiError('commentId is required', 400)

    const comments = await getDocuments('lesson_comments', {
      filters: [{ field: 'id', operator: 'eq', value: commentId }],
    })
    const comment = comments[0]
    if (!comment) return apiError('Comment not found', 404)
    if (comment.user_id !== user.uid && user.role !== 'admin') return apiError('Unauthorized', 403)

    await deleteDocument('lesson_comments', commentId)
    return apiSuccess(null, 'Comment deleted')
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}
