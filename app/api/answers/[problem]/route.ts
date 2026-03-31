import { createServerClient } from '@/lib/supabase/server'

const PROBLEM_TABLES: Record<string, string> = {
  '1': 'problem_1_answers',
  '2': 'problem_2_answers',
  '3': 'problem_3_answers',
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ problem: string }> }
) {
  const { problem } = await params

  const tableName = PROBLEM_TABLES[problem]
  if (!tableName) {
    return Response.json({ error: 'Invalid problem number' }, { status: 400 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { schoolEmail, answers, timeSpentSeconds } = body as {
    schoolEmail?: string
    answers?: unknown[]
    timeSpentSeconds?: number
  }

  if (
    typeof schoolEmail !== 'string' || !schoolEmail.trim() ||
    !Array.isArray(answers) ||
    typeof timeSpentSeconds !== 'number'
  ) {
    return Response.json({ error: 'Missing or invalid fields' }, { status: 400 })
  }

  const normalizedEmail = schoolEmail.toLowerCase().trim()
  const supabase = createServerClient()

  // Verify student has started the test before accepting answers
  const { data: student, error: studentError } = await supabase
    .from('student_info')
    .select('test_started_at')
    .eq('school_email', normalizedEmail)
    .single()

  if (studentError || !student?.test_started_at) {
    return Response.json(
      { error: 'Student not found or test has not been started.' },
      { status: 403 }
    )
  }

  // Upsert answers using ON CONFLICT (school_email) DO NOTHING (idempotent)
  const { error } = await supabase
    .from(tableName)
    .upsert(
      {
        school_email: normalizedEmail,
        answers,
        time_spent_seconds: timeSpentSeconds,
      },
      { onConflict: 'school_email', ignoreDuplicates: true }
    )

  if (error) {
    console.error(`Error saving problem ${problem} answers:`, error)
    return Response.json({ error: 'Database error' }, { status: 500 })
  }

  return Response.json({ success: true })
}
