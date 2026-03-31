'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTestContext } from '@/context/TestContext'
import { TUTORIAL_PROBLEM } from '@/lib/problems'
import ProofBuilder from '@/components/ProofBuilder'

export default function TutorialPage() {
  const router = useRouter()
  const ctx = useTestContext()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Redirect guard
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

  const handleStartTest = async () => {
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/students/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schoolEmail: ctx.schoolEmail }),
      })

      if (res.status === 409) {
        setError('This email has already been used to start the test.')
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

  return (
    <div className="min-h-screen py-10 bg-blue-50/30">
      <div className="max-w-3xl mx-auto px-4">
        {/* Tutorial Header */}
        <div className="mb-8 text-center">
          <div className="inline-block px-3 py-1 mb-3 text-xs font-bold text-blue-600 bg-blue-100 rounded-full uppercase tracking-widest">
            Tutorial
          </div>
          <h1 className="text-2xl font-bold text-gray-900">How to use the interface</h1>
          <p className="mt-2 text-sm text-gray-600">
            Practice adding steps and entering rules before starting the timed test.
          </p>
        </div>

        {/* Instructions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 mb-2">1. Adding Steps</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Click <span className="font-bold text-blue-600">+ Add Step</span> to create a new row. Type your logical formula in the box.
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 mb-2">2. Rules & Citing</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Type the rule abbreviation (e.g., <span className="font-mono font-bold text-gray-700">MP</span>) and the line numbers you are citing (e.g., <span className="font-mono font-bold text-gray-700">1, 2</span>).
            </p>
          </div>
        </div>

        {/* Practice Area */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-md mb-8">
          <div className="mb-6 pb-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-1">{TUTORIAL_PROBLEM.title}</h2>
            <div className="flex items-baseline gap-3">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Goal:</span>
              <span className="font-mono font-bold text-blue-600">Prove {TUTORIAL_PROBLEM.conclusion}</span>
            </div>
          </div>

          <ProofBuilder problem={TUTORIAL_PROBLEM} />
          
          <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-100 text-xs text-amber-800 flex flex-col gap-3">
            <div className="flex gap-3">
              <div className="font-bold shrink-0">How to solve this:</div>
              <div className="space-y-1">
                <p>1. Click <span className="font-bold text-blue-600">+ Add Step</span>.</p>
                <p>2. In the <span className="font-bold">Formula</span> box, type <span className="font-mono font-bold">q</span>.</p>
                <p>3. In the <span className="font-bold">Rule</span> box, type <span className="font-mono font-bold">Modus Ponens</span>.</p>
                <p>4. In the <span className="font-bold">Lines</span> box, type <span className="font-mono font-bold">1, 2</span>.</p>
              </div>
            </div>
            <div className="pt-2 border-t border-amber-200/50 space-y-2 italic">
              <p>• <strong>Note:</strong> Spacing and spelling for rules are <strong>not strict</strong> (e.g., &quot;MP&quot;, &quot;modusponens&quot;, and &quot;Modus Ponens&quot; are all acceptable) as your work will be <strong>checked by a human researcher</strong>.</p>
              <p>• Remember: This is <strong>not graded</strong>. We only want to test your current understanding of the rules.</p>
            </div>
          </div>
        </div>

        {/* Start Button */}
        <div className="space-y-4">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-sm text-red-700 rounded-lg">
              {error}
            </div>
          )}
          
          <button
            onClick={handleStartTest}
            disabled={submitting}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {submitting ? 'Starting…' : 'I Understood, Start the 20-Min Test →'}
          </button>
          
          <p className="text-center text-xs text-gray-400">
            Clicking this button will start the official timer.
          </p>
        </div>
      </div>
    </div>
  )
}
