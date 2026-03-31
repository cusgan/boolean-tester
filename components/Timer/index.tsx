'use client'

import { useEffect, useRef, useState } from 'react'
import { TIMER_DURATION } from '@/lib/constants'

interface TimerProps {
  timerStartedAt: number
  onExpire: () => void
}

export default function Timer({ timerStartedAt, onExpire }: TimerProps) {
  const [remaining, setRemaining] = useState<number | null>(null)
  const expiredRef = useRef(false)
  const onExpireRef = useRef(onExpire)

  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    const calc = () =>
      Math.max(0, TIMER_DURATION - Math.floor((Date.now() - timerStartedAt) / 1000))

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRemaining(calc())

    const interval = setInterval(() => {
      const r = calc()
      setRemaining(r)
      if (r <= 0 && !expiredRef.current) {
        expiredRef.current = true
        clearInterval(interval)
        onExpireRef.current()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [timerStartedAt])

  if (remaining === null) return null

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  const isRed = remaining <= 60
  const isYellow = !isRed && remaining <= 300

  return (
    <div
      className={`
        fixed top-0 left-0 right-0 z-50 flex items-center justify-center h-10
        border-b text-sm font-mono font-semibold tracking-widest
        transition-colors duration-500
        ${isRed
          ? 'bg-red-50 border-red-300 text-red-700'
          : isYellow
            ? 'bg-yellow-50 border-yellow-300 text-yellow-700'
            : 'bg-white border-gray-200 text-gray-700'
        }
      `}
    >
      <span className="mr-2 text-xs font-normal font-sans tracking-normal opacity-60">
        Time Remaining
      </span>
      <span className={isRed ? 'animate-pulse' : ''}>{display}</span>
    </div>
  )
}
