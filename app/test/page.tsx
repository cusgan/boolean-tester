'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useTestContext } from '@/context/TestContext'
import { PROBLEMS } from '@/lib/problems'
import Timer from '@/components/Timer'
import ProofBuilder from '@/components/ProofBuilder'
import type { ProofBuilderHandle } from '@/components/ProofBuilder'

export default function TestPage() {
  const router = useRouter()
  const ctx = useTestContext()

  const [currentProblem, setCurrentProblem] = useState<1 | 2 | 3>(1)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [timerExpired, setTimerExpired] = useState(false)

  const proofBuilderRef = useRef<ProofBuilderHandle>(null)

  // Redirect guard
  useEffect(() => {
    if (!ctx.hydrated) return
    if (!ctx.timerStartedAt) {
      router.replace('/')
      return
    }
    // Restore currentProblem from context
    if (ctx.currentProblem) {
      setCurrentProblem(ctx.currentProblem)
    }
  }, [ctx.hydrated]) // eslint-disable-line react-hooks/exhaustive-deps

  const submitAnswer = useCallback(async (
    problemNum: 1 | 2 | 3,
    isAutoSubmit = false
  ): Promise<boolean> => {
    const steps = proofBuilderRef.current?.getSteps() ?? []
    const startTime = ctx.problemStartTimes?.[String(problemNum)]
    const timeSpentSeconds = startTime
      ? Math.floor((Date.now() - startTime) / 1000)
      : 0

    try {
      const res = await fetch(`/api/answers/${problemNum}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolEmail: ctx.schoolEmail,
          answers: steps,
          timeSpentSeconds,
        }),
      })
      // ON CONFLICT DO NOTHING returns 200 — treat any 200 as success
      return res.ok
    } catch {
      return false
    }
  }, [ctx.schoolEmail, ctx.problemStartTimes])

  const handleTimerExpire = useCallback(async () => {
    setTimerExpired(true)
    // Auto-submit current problem (ON CONFLICT DO NOTHING handles race with manual submit)
    await submitAnswer(currentProblem, true)
    router.replace('/complete')
  }, [currentProblem, submitAnswer, router])

  const handleSubmitProblem = async () => {
    if (submitting || timerExpired) return
    setSubmitError('')
    setSubmitting(true)

    const ok = await submitAnswer(currentProblem)
    if (!ok) {
      setSubmitError('Submission failed. Please check your connection and try again.')
      setSubmitting(false)
      return
    }

    if (currentProblem < 3) {
      const next = (currentProblem + 1) as 1 | 2 | 3
      ctx.advanceProblem(next)
      setCurrentProblem(next)
      setSubmitError('')
      setSubmitting(false)
    } else {
      router.replace('/complete')
    }
  }

  if (!ctx.hydrated || !ctx.timerStartedAt) return null

  const problem = PROBLEMS[currentProblem - 1]

  return (
    <div className="min-h-screen pt-10">
      {/* Timer is fixed at top */}
      <Timer timerStartedAt={ctx.timerStartedAt} onExpire={handleTimerExpire} />

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Problem header */}
        <div className="mb-6">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
            <h1 className="text-xl font-bold text-gray-900">{problem.title}</h1>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 rounded-full px-3 py-1">
              Problem {currentProblem} of 3
            </span>
          </div>

          {/* Problem statement */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">Premises</p>
            <ol className="space-y-1 mb-4">
              {problem.premises.map((p, i) => (
                <li key={i} className="flex items-baseline gap-3 text-sm">
                  <span className="text-gray-400 font-mono text-xs w-5 shrink-0 select-none">P{i + 1}</span>
                  <span className="font-mono text-gray-800">{p}</span>
                </li>
              ))}
            </ol>
            <div className="pt-3 border-t border-gray-100 flex items-baseline gap-3">
              <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide shrink-0">Prove:</span>
              <span className="font-mono font-semibold text-blue-700 text-sm">{problem.conclusion}</span>
            </div>
          </div>
        </div>

        {/* ProofBuilder — key forces remount on problem change */}
        <ProofBuilder key={currentProblem} ref={proofBuilderRef} problem={problem} />

        {/* Submit */}
        <div className="mt-4 flex flex-col gap-2">
          {submitError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {submitError}
            </div>
          )}
          <button
            type="button"
            onClick={handleSubmitProblem}
            disabled={submitting || timerExpired}
            className="w-full sm:w-auto sm:self-end rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting
              ? 'Submitting…'
              : currentProblem < 3
                ? `Submit Problem ${currentProblem} → Next`
                : 'Submit & Finish'}
          </button>
        </div>
      </div>
    </div>
  )
}
