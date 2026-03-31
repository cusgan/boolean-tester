'use client'

import { useState, useEffect, type MutableRefObject } from 'react'
import type { ProofStep } from '@/lib/types'
import RuleSelector from './RuleSelector'

interface ProofRowProps {
  step: ProofStep
  isLocked: boolean
  onUpdate: (updates: Partial<ProofStep>) => void
  onFocus: () => void
  focusedInputRef: MutableRefObject<HTMLInputElement | null>
}

export default function ProofRow({
  step,
  isLocked,
  onUpdate,
  onFocus,
  focusedInputRef,
}: ProofRowProps) {
  const [citedInput, setCitedInput] = useState('')

  // Sync local state with prop when it changes (e.g. initial load or parent update)
  useEffect(() => {
    const formatted = step.cited.join(', ')
    // Only update if the parsed numbers don't match to avoid interrupting user typing
    const currentParsed = citedInput
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n))
    
    if (JSON.stringify(currentParsed) !== JSON.stringify(step.cited)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCitedInput(formatted)
    }
  }, [step.cited]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleCitedChange = (val: string) => {
    setCitedInput(val)
    
    const parsed = val
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0)
    
    onUpdate({ cited: parsed })
  }

  if (isLocked) {
    return (
      <div className="grid grid-cols-[40px_1fr] sm:grid-cols-[40px_1fr_180px_100px] bg-gray-50/50 items-center text-sm">
        <div className="px-3 py-2 text-gray-400 font-mono text-xs select-none">
          {step.line}
        </div>
        <div className="px-3 py-2 font-mono text-gray-700 break-all">
          {step.formula}
        </div>
        {/* Hidden on mobile for premises as they are static */}
        <div className="hidden sm:block px-3 py-2 text-gray-400 text-xs italic">
          Premise
        </div>
        <div className="hidden sm:block px-3 py-2 text-gray-300 text-xs text-right">—</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col sm:grid sm:grid-cols-[40px_1fr_180px_100px] hover:bg-blue-50/30 group transition-colors">
      {/* Line Number - Mobile Header Style */}
      <div className="flex items-center justify-between sm:justify-start bg-gray-50/50 sm:bg-transparent px-3 py-1 sm:py-2 border-b sm:border-0 border-gray-100">
        <span className="sm:hidden text-[10px] font-bold text-gray-400 uppercase tracking-tight">Step</span>
        <span className="text-gray-400 font-mono text-xs select-none">{step.line}</span>
      </div>

      {/* Formula Input */}
      <div className="px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col gap-1 border-b sm:border-0 border-gray-100">
        <label className="sm:hidden text-[10px] font-bold text-gray-400 uppercase tracking-tight">Formula</label>
        <input
          type="text"
          value={step.formula}
          onChange={(e) => onUpdate({ formula: e.target.value })}
          onFocus={(e) => {
            focusedInputRef.current = e.target
            onFocus()
          }}
          placeholder="Enter formula…"
          className="w-full font-mono text-sm bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 placeholder:text-gray-300"
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      {/* Rule Input */}
      <div className="px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col gap-1 border-b sm:border-0 border-gray-100">
        <label className="sm:hidden text-[10px] font-bold text-gray-400 uppercase tracking-tight">Rule</label>
        <div className="min-w-[140px]">
          <RuleSelector
            value={step.rule}
            onChange={(value) => onUpdate({ rule: value })}
          />
        </div>
      </div>

      {/* Cited Lines Input */}
      <div className="px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col gap-1">
        <label className="sm:hidden text-[10px] font-bold text-gray-400 uppercase tracking-tight">Lines</label>
        <input
          type="text"
          value={citedInput}
          onChange={(e) => handleCitedChange(e.target.value)}
          placeholder="1, 2"
          className="w-full font-mono text-sm bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 placeholder:text-gray-300 sm:text-right"
          autoComplete="off"
        />
      </div>
    </div>
  )
}
