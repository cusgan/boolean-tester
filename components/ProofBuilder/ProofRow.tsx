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
      <tr className="bg-gray-50 border-b border-gray-100">
        <td className="px-3 py-2 text-gray-400 font-mono text-xs w-10 select-none">
          {step.line}
        </td>
        <td className="px-3 py-2 font-mono text-sm text-gray-700">{step.formula}</td>
        <td className="px-3 py-2 text-gray-400 text-xs italic">Premise</td>
        <td className="px-3 py-2 text-gray-300 text-xs">—</td>
      </tr>
    )
  }

  return (
    <tr className="border-b border-gray-100 hover:bg-blue-50/30 group">
      <td className="px-3 py-1.5 text-gray-400 font-mono text-xs w-10 select-none">
        {step.line}
      </td>
      <td className="px-3 py-1.5">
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
      </td>
      <td className="px-3 py-1.5 min-w-[180px]">
        <RuleSelector
          value={step.rule}
          onChange={(value) => onUpdate({ rule: value })}
        />
      </td>
      <td className="px-3 py-1.5 w-24">
        <input
          type="text"
          value={citedInput}
          onChange={(e) => handleCitedChange(e.target.value)}
          placeholder="1, 2"
          className="w-full font-mono text-sm bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 placeholder:text-gray-300"
          autoComplete="off"
        />
      </td>
    </tr>
  )
}
