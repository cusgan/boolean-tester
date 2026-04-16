'use client'

interface RuleSelectorProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function RuleSelector({ value, onChange, disabled }: RuleSelectorProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder="Rule…"
      className="w-full text-sm bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 placeholder:text-gray-400 disabled:cursor-default text-gray-800"
      autoComplete="off"
      spellCheck={false}
    />
  )
}
