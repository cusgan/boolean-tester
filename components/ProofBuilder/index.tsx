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
        <SymbolToolbar
          focusedInputRef={focusedInputRef}
          onInsert={handleInsertSymbol}
        />

        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-10">
                  #
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Formula
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-48">
                  Rule
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">
                  Lines
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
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
            </tbody>
          </table>
        </div>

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

        {/* Rules Legend */}
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Rule Abbreviations</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs text-gray-500 font-mono">
            <div><span className="text-gray-800 font-bold">MP</span>: Modus Ponens</div>
            <div><span className="text-gray-800 font-bold">MT</span>: Modus Tollens</div>
            <div><span className="text-gray-800 font-bold">HS</span>: Hypothetical Syllogism</div>
            <div><span className="text-gray-800 font-bold">DS</span>: Disjunctive Syllogism</div>
            <div><span className="text-gray-800 font-bold">Simp</span>: Simplification</div>
            <div><span className="text-gray-800 font-bold">Conj</span>: Conjunction</div>
            <div><span className="text-gray-800 font-bold">Add</span>: Addition</div>
            <div><span className="text-gray-800 font-bold">Res</span>: Resolution</div>
            <div><span className="text-gray-800 font-bold">DN</span>: Double Negation</div>
            <div><span className="text-gray-800 font-bold">DeM</span>: De Morgan&apos;s</div>
          </div>
        </div>
      </div>
    )
  }
)

ProofBuilder.displayName = 'ProofBuilder'
export default ProofBuilder
