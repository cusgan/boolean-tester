'use client'

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useCallback,
} from 'react'
import type { MutableRefObject } from 'react'
import type { Problem, ProofStep } from '@/lib/types'
import ProofRow from './ProofRow'
import SymbolToolbar from './SymbolToolbar'

export interface ProofBuilderHandle {
  getSteps: () => ProofStep[]
}

interface ProofBuilderProps {
  problem: Problem
}

const ProofBuilder = forwardRef<ProofBuilderHandle, ProofBuilderProps>(
  ({ problem }, ref) => {
    const premiseSteps: ProofStep[] = problem.premises.map((formula, i) => ({
      line: i + 1,
      formula,
      rule: 'Premise',
      cited: [],
    }))

    const [steps, setSteps] = useState<ProofStep[]>(premiseSteps)
    const [focusedRowIndex, setFocusedRowIndex] = useState<number | null>(null)

    // Tracks the currently-focused formula <input> so SymbolToolbar can read selectionStart/End
    const focusedInputRef: MutableRefObject<HTMLInputElement | null> = useRef(null)

    const premiseCount = problem.premises.length

    useImperativeHandle(ref, () => ({
      getSteps: () => steps,
    }))

    const updateStep = useCallback((index: number, updates: Partial<ProofStep>) => {
      setSteps((prev) =>
        prev.map((s, i) => (i === index ? { ...s, ...updates } : s))
      )
    }, [])

    const handleInsertSymbol = useCallback(
      (symbol: string, cursorStart: number, cursorEnd: number) => {
        if (focusedRowIndex === null) return
        const step = steps[focusedRowIndex]
        if (!step) return

        const before = step.formula.slice(0, cursorStart)
        const after = step.formula.slice(cursorEnd)
        const newFormula = before + symbol + after

        updateStep(focusedRowIndex, { formula: newFormula })

        // Restore cursor after React re-renders the controlled input
        requestAnimationFrame(() => {
          const input = focusedInputRef.current
          if (input) {
            input.focus()
            const newCursor = cursorStart + symbol.length
            input.setSelectionRange(newCursor, newCursor)
          }
        })
      },
      [focusedRowIndex, steps, updateStep]
    )

    const addStep = () => {
      setSteps((prev) => [
        ...prev,
        { line: prev.length + 1, formula: '', rule: '', cited: [] },
      ])
    }

    const deleteLastStep = () => {
      setSteps((prev) => {
        if (prev.length <= premiseCount) return prev
        return prev.slice(0, -1)
      })
    }

    return (
      <div className="space-y-3">
        <div className="rounded-lg border border-gray-200 shadow-sm overflow-hidden bg-white">
          {/* Header - Hidden on mobile */}
          <div className="hidden sm:grid grid-cols-[40px_1fr_180px_100px] bg-gray-100 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
            <div className="px-3 py-2">#</div>
            <div className="px-3 py-2">Formula</div>
            <div className="px-3 py-2">Rule</div>
            <div className="px-3 py-2 text-right">Lines</div>
          </div>

          <div className="divide-y divide-gray-100">
            {steps.map((step, index) => (
              <ProofRow
                key={index}
                step={step}
                isLocked={index < premiseCount}
                onUpdate={(updates) => updateStep(index, updates)}
                onFocus={() => setFocusedRowIndex(index)}
                focusedInputRef={focusedInputRef}
              />
            ))}
          </div>
        </div>

        <SymbolToolbar
          focusedInputRef={focusedInputRef}
          onInsert={handleInsertSymbol}
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={addStep}
            className="px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors"
          >
            + Add Step
          </button>
          <button
            type="button"
            onClick={deleteLastStep}
            disabled={steps.length <= premiseCount}
            className="px-3 py-1.5 text-sm font-medium bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Delete Last Step
          </button>
        </div>
      </div>
    )
  }
)

ProofBuilder.displayName = 'ProofBuilder'
export default ProofBuilder
