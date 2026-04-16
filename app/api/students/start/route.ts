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

  // Atomic check-and-set: update only if test_started_at is NULL
  const { data, error } = await supabase
    .from(STUDENT_TABLE)
    .update({ test_started_at: new Date().toISOString() })
    .eq('school_email', normalizedEmail)
    .is('test_started_at', null)
    .select('test_started_at')

  if (error) {
    console.error('Start test error:', error)
    return Response.json({ error: 'Database error' }, { status: 500 })
  }

  // If no rows updated, it means the student wasn't found or test already started
  if (!data || data.length === 0) {
    return Response.json(
      { error: 'Test already started or student record not found.' },
      { status: 409 }
    )
  }

  return Response.json({ test_started_at: data[0].test_started_at })
}
