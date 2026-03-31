'use client'

import { PROPOSITIONAL_RULES, PREDICATE_RULES } from '@/lib/constants'

interface RuleSelectorProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function RuleSelector({ value, onChange, disabled }: RuleSelectorProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full text-sm bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 cursor-pointer disabled:cursor-default text-gray-800"
    >
      <option value="">Select rule…</option>
      <optgroup label="Propositional">
        {PROPOSITIONAL_RULES.map((rule) => (
          <option key={rule} value={rule}>
            {rule}
          </option>
        ))}
      </optgroup>
      <optgroup label="Predicate">
        {PREDICATE_RULES.map((rule) => (
          <option key={rule} value={rule}>
            {rule}
          </option>
        ))}
      </optgroup>
    </select>
  )
}
