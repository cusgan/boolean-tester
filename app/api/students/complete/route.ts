import { createServerClient } from '@/lib/supabase/server'
import { STUDENT_TABLE } from '@/lib/config'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { schoolEmail } = body as { schoolEmail?: string }

  if (typeof schoolEmail !== 'string' || !schoolEmail.trim()) {
    return Response.json({ error: 'Email is required' }, { status: 400 })
  }

  const normalizedEmail = schoolEmail.toLowerCase().trim()
  const supabase = createServerClient()

  // Set test_completed_at only if it's currently null (idempotent)
  const { error } = await supabase
    .from(STUDENT_TABLE)
    .update({ test_completed_at: new Date().toISOString() })
    .eq('school_email', normalizedEmail)
    .is('test_completed_at', null)

  if (error) {
    console.error('Complete test error:', error)
    return Response.json({ error: 'Database error' }, { status: 500 })
  }

  return Response.json({ success: true })
}
