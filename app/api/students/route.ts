import { createServerClient } from '@/lib/supabase/server'
import { COURSES, LEVELS, SECTIONS } from '@/lib/constants'
import { IS_POSTTEST, STUDENT_TABLE } from '@/lib/config'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { firstName, lastName, schoolEmail, course, level, section, hasTakenDs1, confidenceLevel, difficultiesText } = body as Record<string, unknown>

  // Validate
  if (
    typeof firstName !== 'string' || !firstName.trim() ||
    typeof lastName !== 'string' || !lastName.trim() ||
    typeof schoolEmail !== 'string' || !schoolEmail.trim() ||
    typeof course !== 'string' ||
    typeof level !== 'number' ||
    typeof section !== 'string' ||
    (!IS_POSTTEST && typeof hasTakenDs1 !== 'boolean') ||
    typeof confidenceLevel !== 'number' ||
    typeof difficultiesText !== 'string'
  ) {
    return Response.json({ error: 'Missing or invalid fields' }, { status: 400 })
  }

  const normalizedEmail = schoolEmail.toLowerCase().trim()
  if (!/^[^\s@]+@cit\.edu$/.test(normalizedEmail)) {
    return Response.json({ error: 'Invalid email format. Only @cit.edu emails are allowed.' }, { status: 400 })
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

  // 1. Check if student exists and has started
  const { data: existing } = await supabase
    .from(STUDENT_TABLE)
    .select('test_started_at')
    .eq('school_email', normalizedEmail)
    .single()

  if (existing && existing.test_started_at) {
    return Response.json(
      { error: 'This email has already been used to take the test.' },
      { status: 409 }
    )
  }

  // 2. Upsert (allowed if new or not started)
  const { data, error } = await supabase
    .from(STUDENT_TABLE)
    .upsert(
      {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        school_email: normalizedEmail,
        course,
        level,
        section,
        ...(!IS_POSTTEST && { has_taken_ds1: hasTakenDs1 }),
        confidence_level: confidenceLevel,
        difficulties_text: difficultiesText.trim(),
        privacy_agreed: true,
      },
      { onConflict: 'school_email' }
    )
    .select('school_email')

  if (error) {
    console.error('Upsert error:', error)
    return Response.json({ error: 'Database error' }, { status: 500 })
  }

  return Response.json({ schoolEmail: data[0].school_email })
}
