import { NextRequest } from 'next/server'
import { getDocuments, updateDocument, deleteDocument } from '@/lib/supabase/db'
import { requireAdmin, apiSuccess, apiError } from '@/lib/supabase/helpers'

// Admin actions on one certificate, addressed by its public number.
//   { action: 'revoke' }   — is_verified=false; /verify and PDF now 404
//   { action: 'restore' }  — is_verified=true again
//   { action: 'delete' }   — permanent removal (use with care)
// Re-issue is automatic: if the student completes the course again after a
// delete, issueCertificate() issues a fresh number.
export async function POST(req: NextRequest, { params }: { params: { number: string } }) {
  try {
    await requireAdmin(req)
    const { action } = await req.json().catch(() => ({}))
    if (!['revoke', 'restore', 'delete'].includes(action)) {
      return apiError('action must be revoke, restore, or delete', 400)
    }

    const rows = await getDocuments('certificates', {
      filters: [{ field: 'certificate_number', operator: 'eq', value: params.number }],
    })
    const cert = rows[0]
    if (!cert) return apiError('Certificate not found', 404)

    if (action === 'delete') {
      await deleteDocument('certificates', cert.id)
      return apiSuccess(null, 'Certificate deleted')
    }

    const updated = await updateDocument('certificates', cert.id, {
      is_verified: action === 'restore',
    })
    return apiSuccess(updated, action === 'restore' ? 'Certificate restored' : 'Certificate revoked')
  } catch (error: any) {
    return apiError(error.message, error.message === 'Unauthorized' ? 401 : 500)
  }
}
