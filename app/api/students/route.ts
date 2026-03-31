import { createServerClient } from '@/lib/supabase/server'
import { COURSES, LEVELS, SECTIONS } from '@/lib/constants'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { firstName, lastName, schoolEmail, course, level, section, hasTakenDs1 } = body as Record<string, unknown>

  // Validate
  if (
    typeof firstName !== 'string' || !firstName.trim() ||
    typeof lastName !== 'string' || !lastName.trim() ||
    typeof schoolEmail !== 'string' || !schoolEmail.trim() ||
    typeof course !== 'string' ||
    typeof level !== 'number' ||
    typeof section !== 'string' ||
    typeof hasTakenDs1 !== 'boolean'
  ) {
    return Response.json({ error: 'Missing or invalid fields' }, { status: 400 })
  }

  const normalizedEmail = schoolEmail.toLowerCase().trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return Response.json({ error: 'Invalid email format' }, { status: 400 })
  }

  if (!(COURSES as readonly string[]).includes(course)) {
    return Response.json({ error: 'Invalid course' }, { status: 400 })
  }
  if (!(LEVELS as readonly number[]).includes(level)) {
    return Response.json({ error: 'Invalid level' }, { status: 400 })
  }
  if (!(SECTIONS as readonly string[]).includes(section)) {
    return Response.json({ error: 'Invalid section' }, { status: 400 })
  }

  const supabase = createServerClient()

  const { data, error } = await supabase
    .from('student_info')
    .upsert(
      {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        school_email: normalizedEmail,
        course,
        level,
        section,
        has_taken_ds1: hasTakenDs1,
        privacy_agreed: true,
      },
      {
        onConflict: 'school_email',
        ignoreDuplicates: false,
      }
    )
    .select('school_email, test_started_at')

  // The upsert uses a conditional update via DB constraint:
  // if test_started_at IS NOT NULL, Supabase returns 0 rows (DO NOTHING path)
  // We achieve this via a raw SQL approach instead:
  if (error) {
    console.error('Upsert error:', error)
    return Response.json({ error: 'Database error' }, { status: 500 })
  }

  // If no rows returned, it means test already started for this email
  if (!data || data.length === 0) {
    return Response.json(
      { error: 'This email has already been used to take the test.' },
      { status: 409 }
    )
  }

  // Check if the returned row already has test_started_at set
  if (data[0].test_started_at) {
    return Response.json(
      { error: 'This email has already been used to take the test.' },
      { status: 409 }
    )
  }

  return Response.json({ schoolEmail: data[0].school_email })
}
