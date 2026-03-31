'use client'

import type { MutableRefObject } from 'react'
import { SYMBOLS } from '@/lib/constants'

interface SymbolToolbarProps {
  focusedInputRef: MutableRefObject<HTMLInputElement | null>
  onInsert: (symbol: string, cursorStart: number, cursorEnd: number) => void
}

export default function SymbolToolbar({ focusedInputRef, onInsert }: SymbolToolbarProps) {
  return (
    <div className="flex flex-wrap gap-1 p-2 bg-gray-50 rounded-lg border border-gray-200">
      <span className="text-xs text-gray-400 self-center mr-1 select-none">Symbols:</span>
      {SYMBOLS.map((symbol) => (
        <button
          key={symbol}
          type="button"
          onMouseDown={(e) => {
            // Prevent the formula input from losing focus
            e.preventDefault()
            const input = focusedInputRef.current
            const start = input?.selectionStart ?? 0
            const end = input?.selectionEnd ?? 0
            onInsert(symbol, start, end)
          }}
          className="px-2 py-1 font-mono text-sm bg-white border border-gray-300 rounded hover:bg-blue-50 hover:border-blue-400 active:bg-blue-100 transition-colors select-none"
        >
          {symbol}
        </button>
      ))}
    </div>
  )
}
