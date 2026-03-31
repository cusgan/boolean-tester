'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTestContext } from '@/context/TestContext'

export default function ConfirmPage() {
  const router = useRouter()
  const ctx = useTestContext()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!ctx.hydrated) return
    if (!ctx.schoolEmail) {
      router.replace('/')
      return
    }
    if (ctx.timerStartedAt) {
      router.replace('/test')
    }
  }, [ctx.hydrated]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleStart = async () => {
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/students/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schoolEmail: ctx.schoolEmail }),
      })

      if (res.status === 409) {
        setError('This email has already been used to start the test. If you believe this is an error, please contact your instructor.')
        setSubmitting(false)
        return
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error ?? 'Something went wrong. Please try again.')
        setSubmitting(false)
        return
      }

      const data = await res.json()
      ctx.startTimer(new Date(data.test_started_at).getTime())
      router.replace('/test')
    } catch {
      setError('Network error. Please check your connection and try again.')
      setSubmitting(false)
    }
  }

  if (!ctx.hydrated || !ctx.schoolEmail) return null

  const levelLabel = ctx.level ? `${ctx.level}${['st','nd','rd','th'][Math.min(ctx.level - 1, 3)]} Year` : '—'

  return (
    <div className="min-h-screen flex items-start justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Confirm Your Information</h1>
          <p className="mt-1 text-sm text-gray-500">Review carefully before starting — you cannot go back once the test begins.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 space-y-6">

          {/* Email — highlighted prominently */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">School Email</p>
            <p className="text-base font-mono font-semibold text-amber-900 break-all">{ctx.schoolEmail}</p>
            <p className="mt-1.5 text-xs text-amber-700">
              ⚠ Please verify this email carefully. It cannot be changed once the test begins, and your submission will be recorded under this address.
            </p>
          </div>

          {/* Other info */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <div>
              <dt className="text-gray-500 font-medium">First Name</dt>
              <dd className="text-gray-900 mt-0.5">{ctx.firstName}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Last Name</dt>
              <dd className="text-gray-900 mt-0.5">{ctx.lastName}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Course</dt>
              <dd className="text-gray-900 mt-0.5">{ctx.course}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Year Level</dt>
              <dd className="text-gray-900 mt-0.5">{levelLabel}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Section</dt>
              <dd className="text-gray-900 mt-0.5">{ctx.section}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Taken DS1 Before?</dt>
              <dd className="text-gray-900 mt-0.5">{ctx.hasTakenDs1 ? 'Yes' : 'No'}</dd>
            </div>
            <div>
              <dt className="text-gray-500 font-medium">Confidence Level</dt>
              <dd className="text-gray-900 mt-0.5">{ctx.confidenceLevel} / 5</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-gray-500 font-medium">Reported Weaknesses</dt>
              <dd className="text-gray-900 mt-0.5 italic text-xs leading-relaxed">{ctx.difficultiesText}</dd>
            </div>
          </dl>

          {/* Warnings */}
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 space-y-2.5 text-xs text-blue-800">
            <p className="font-semibold text-blue-900 uppercase tracking-wide flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
              Research Participation Notice
            </p>
            <p>• This is a <strong>research pretest</strong>. Your performance is <strong>not scored or graded</strong> for your course, but completing all problems is required for the study.</p>
            <p>• Please <strong>answer honestly</strong> based on your current understanding. Do not use external resources.</p>
            <p>• The test has a <strong>20-minute timer</strong> that starts immediately. It cannot be paused.</p>
            <p>• There are <strong>3 proof problems</strong>. You cannot go back once a problem is submitted.</p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row-reverse sm:items-center">
            <button
              type="button"
              onClick={handleStart}
              disabled={submitting}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white text-center hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Starting…' : 'Start Test →'}
            </button>
            <Link
              href="/"
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 text-center hover:bg-gray-50 transition-colors"
            >
              ← Edit Info
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
