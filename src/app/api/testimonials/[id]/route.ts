import { NextRequest } from 'next/server'
import { getDocument, updateDocument, deleteDocument } from '@/lib/supabase/db'
import { revalidatePublic } from '@/lib/revalidate'
import { requireAdmin, apiSuccess, apiError, mapFormToDb, isAdminRequest } from '@/lib/supabase/helpers'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const testimonial = await getDocument('testimonials', params.id)
    if (!testimonial) return apiError('Not found', 404)
    if (testimonial.is_published === false && !(await isAdminRequest(req))) return apiError('Not found', 404)
    return apiSuccess(testimonial)
  } catch (error: any) {
    console.error('[route] request failed:', error)
    return apiError('Internal server error', 500)
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    const body = await req.json()
    const testimonial = await updateDocument('testimonials', params.id, mapFormToDb('testimonials', body))
    if (!testimonial) return apiError('Not found', 404)
    revalidatePublic('testimonials')
    return apiSuccess(testimonial, 'Testimonial updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(req)
    await deleteDocument('testimonials', params.id)
    revalidatePublic('testimonials')
    return apiSuccess(null, 'Testimonial deleted')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    if (body._method === 'DELETE') {
      await requireAdmin(req)
      await deleteDocument('testimonials', params.id)
      revalidatePublic('testimonials')
      return apiSuccess(null, 'Testimonial deleted')
    }
    await requireAdmin(req)
    const testimonial = await updateDocument('testimonials', params.id, mapFormToDb('testimonials', body))
    if (!testimonial) return apiError('Not found', 404)
    revalidatePublic('testimonials')
    return apiSuccess(testimonial, 'Testimonial updated')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}
