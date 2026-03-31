'use client'

import { useEffect, useRef } from 'react'
import { useTestContext } from '@/context/TestContext'

export default function CompletePage() {
  const ctx = useTestContext()
  const calledRef = useRef(false)

  useEffect(() => {
    if (!ctx.hydrated) return
    if (calledRef.current) return
    calledRef.current = true

    const finish = async () => {
      if (ctx.schoolEmail) {
        try {
          await fetch('/api/students/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ schoolEmail: ctx.schoolEmail }),
          })
        } catch {
          // Best-effort — do not block the thank-you screen
        }
      }
      ctx.clearState()
    }

    finish()
  }, [ctx.hydrated]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {ctx.firstName ? `Thank you, ${ctx.firstName}!` : 'Test Complete'}
        </h1>
        <p className="text-gray-600 text-sm leading-relaxed">
          Your answers have been recorded.
          {ctx.schoolEmail && (
            <> Your submission is linked to <span className="font-mono font-semibold text-gray-800 break-all">{ctx.schoolEmail}</span>.</>
          )}
        </p>
        <p className="mt-3 text-gray-500 text-sm">
          Your instructor will be able to confirm your submission. You may now close this tab.
        </p>
      </div>
    </div>
  )
}
