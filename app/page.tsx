'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTestContext } from '@/context/TestContext'
import { COURSES, LEVELS, SECTIONS, TIMER_DURATION } from '@/lib/constants'
import { IS_POSTTEST, SITE_LABEL } from '@/lib/config'

export default function StudentInfoPage() {
  const router = useRouter()
  const ctx = useTestContext()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [schoolEmail, setSchoolEmail] = useState('')
  const [course, setCourse] = useState('')
  const [level, setLevel] = useState('')
  const [section, setSection] = useState('')
  const [hasTakenDs1, setHasTakenDs1] = useState<boolean | null>(null)
  const [confidenceLevel, setConfidenceLevel] = useState<number | null>(null)
  const [difficultiesText, setDifficultiesText] = useState('')
  const [privacyAgreed, setPrivacyAgreed] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Redirect guard and pre-population — only after hydration
  useEffect(() => {
    if (!ctx.hydrated) return

    if (ctx.timerStartedAt) {
      const elapsed = Math.floor((Date.now() - ctx.timerStartedAt) / 1000)
      if (elapsed < TIMER_DURATION) {
        router.replace('/test')
      } else {
        router.replace('/complete')
      }
      return
    }

    // Pre-populate from localStorage state if form was already submitted
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (ctx.firstName) setFirstName(ctx.firstName)
    if (ctx.lastName) setLastName(ctx.lastName)
    if (ctx.schoolEmail) setSchoolEmail(ctx.schoolEmail)
    if (ctx.course) setCourse(ctx.course)
    if (ctx.level) setLevel(String(ctx.level))
    if (ctx.section) setSection(ctx.section)
    if (ctx.hasTakenDs1 !== undefined) setHasTakenDs1(ctx.hasTakenDs1)
    if (ctx.confidenceLevel) setConfidenceLevel(ctx.confidenceLevel)
    if (ctx.difficultiesText) setDifficultiesText(ctx.difficultiesText)
  }, [ctx.hydrated]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter your full name.')
      return
    }
    if (!schoolEmail.trim() || !/^[^\s@]+@cit\.edu$/.test(schoolEmail.trim().toLowerCase())) {
      setError('Please enter a valid school email address ending in @cit.edu')
      return
    }
    if (!course) {
      setError('Please select your course.')
      return
    }
    if (!level) {
      setError('Please select your year level.')
      return
    }
    if (!section) {
      setError('Please select your section.')
      return
    }
    if (!IS_POSTTEST && hasTakenDs1 === null) {
      setError('Please answer whether you have taken DS1 before.')
      return
    }
    if (confidenceLevel === null) {
      setError('Please rate your current confidence level.')
      return
    }
    if (!difficultiesText.trim()) {
      setError('Please briefly describe your current weaknesses or difficulties.')
      return
    }
    if (!privacyAgreed) {
      setError('You must agree to the privacy policy to continue.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          schoolEmail: schoolEmail.trim(),
          course,
          level: Number(level),
          section,
          ...(!IS_POSTTEST && { hasTakenDs1 }),
          confidenceLevel,
          difficultiesText: difficultiesText.trim(),
        }),
      })

      if (res.status === 409) {
        setError('This email has already been used to take the test. If you believe this is an error, please contact your instructor.')
        setSubmitting(false)
        return
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? 'Something went wrong. Please try again.')
        setSubmitting(false)
        return
      }

      ctx.setStudentInfo({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        schoolEmail: schoolEmail.trim(),
        course,
        level: Number(level),
        section,
        ...(!IS_POSTTEST && { hasTakenDs1: hasTakenDs1 ?? undefined }),
        confidenceLevel,
        difficultiesText: difficultiesText.trim(),
      })

      router.push('/confirm')
    } catch {
      setError('Network error. Please check your connection and try again.')
      setSubmitting(false)
    }
  }

  if (!ctx.hydrated) return null

  return (
    <div className="min-h-screen flex items-start justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">DS1 Rules of Inference</h1>
          <p className="mt-1 text-sm text-gray-500">Research {SITE_LABEL} — Student Information</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">

            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Juan"
                  autoComplete="given-name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="dela Cruz"
                  autoComplete="family-name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* School Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                School Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={schoolEmail}
                onChange={(e) => setSchoolEmail(e.target.value)}
                placeholder="you@school.edu.ph"
                autoComplete="email"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-gray-400">You will verify this on the next screen. Make sure it is correct.</p>
            </div>

            {/* Course / Level / Section */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course <span className="text-red-500">*</span>
                </label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">—</option>
                  {COURSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year Level <span className="text-red-500">*</span>
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">—</option>
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Section <span className="text-red-500">*</span>
                </label>
                <select
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">—</option>
                  {SECTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Have you taken DS1 — pretest only */}
            {!IS_POSTTEST && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Have you taken Discrete Structures 1 (DS1) before? <span className="text-red-500">*</span>
                </p>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="hasTakenDs1"
                      checked={hasTakenDs1 === true}
                      onChange={() => setHasTakenDs1(true)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="hasTakenDs1"
                      checked={hasTakenDs1 === false}
                      onChange={() => setHasTakenDs1(false)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">No, this is my first time</span>
                  </label>
                </div>
              </div>
            )}

            {/* Confidence Level */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">
                How would you rate your current confidence in proving using rules of inference? <span className="text-red-500">*</span>
              </p>
              <div className="flex justify-between items-center gap-2 max-w-sm">
                <span className="text-xs text-gray-400">Very Low</span>
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setConfidenceLevel(num)}
                    className={`w-10 h-10 rounded-full border transition-all flex items-center justify-center font-semibold ${
                      confidenceLevel === num
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                        : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <span className="text-xs text-gray-400">Very High</span>
              </div>
            </div>

            {/* Weaknesses/Difficulties */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                What are your current weaknesses or difficulties in proving using rules of inference? <span className="text-red-500">*</span>
              </label>
              <textarea
                value={difficultiesText}
                onChange={(e) => setDifficultiesText(e.target.value)}
                placeholder="e.g. Identifying which rule to use, dealing with negations..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[80px] resize-none"
              />
            </div>

            {/* Privacy Policy */}
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Privacy Policy</p>
              <div className="text-xs text-gray-500 space-y-1.5 max-h-28 overflow-y-auto pr-1 leading-relaxed">
                <p>Your responses to this pretest will be collected and used solely for academic research purposes as part of a study on teaching methods in Discrete Structures 1 at this institution.</p>
                <p>The data collected includes your name, school email address, course, year level, section, and your answers to the proof problems. Your school email is used as a unique identifier to link your pretest and posttest submissions and to prevent duplicate submissions.</p>
                <p>Your individual responses will be kept confidential and will only be accessible to the researcher and authorized faculty members. Aggregate findings may be published in academic work, but no personally identifiable information will be disclosed.</p>
                <p>By proceeding, you voluntarily consent to participate in this research study.</p>
              </div>
              <label className="flex items-start gap-2 mt-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyAgreed}
                  onChange={(e) => setPrivacyAgreed(e.target.checked)}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-gray-600">
                  I have read and agree to the privacy policy above. I voluntarily consent to participate in this research study.
                </span>
              </label>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Submitting…' : 'Continue to Review →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
