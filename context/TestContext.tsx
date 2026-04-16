'use client'

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react'
import type { TestState } from '@/lib/types'
import { LS_KEY } from '@/lib/config'

interface TestContextValue {
  // State fields (undefined before hydration)
  schoolEmail?: string
  firstName?: string
  lastName?: string
  course?: string
  level?: number
  section?: string
  hasTakenDs1?: boolean
  confidenceLevel?: number
  difficultiesText?: string
  timerStartedAt?: number
  currentProblem?: 1 | 2 | 3
  problemStartTimes?: Record<string, number>
  /** True once localStorage has been read on the client */
  hydrated: boolean
  // Actions
  setStudentInfo: (
    info: Omit<TestState, 'timerStartedAt' | 'currentProblem' | 'problemStartTimes'>
  ) => void
  startTimer: (timerStartedAt: number) => void
  advanceProblem: () => void
  clearState: () => void
}

const TestContext = createContext<TestContextValue | null>(null)

export function TestContextProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Partial<TestState>>({})
  const [hydrated, setHydrated] = useState(false)

  // Hydrate from localStorage once on mount — never during SSR
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LS_KEY)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored) setState(JSON.parse(stored))
    } catch {
      // ignore parse errors
    }
    setHydrated(true)
  }, [])

  const persist = (next: Partial<TestState>) => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next))
    } catch {
      // ignore storage errors
    }
  }

  const setStudentInfo = useCallback(
    (info: Omit<TestState, 'timerStartedAt' | 'currentProblem' | 'problemStartTimes'>) => {
      setState((prev) => {
        const next = { ...prev, ...info }
        persist(next)
        return next
      })
    },
    []
  )

  const startTimer = useCallback((timerStartedAt: number) => {
    setState((prev) => {
      const next: Partial<TestState> = {
        ...prev,
        timerStartedAt,
        currentProblem: 1,
        problemStartTimes: { '1': timerStartedAt },
      }
      persist(next)
      return next
    })
  }, [])

  const advanceProblem = useCallback(() => {
    setState((prev) => {
      const current = (prev.currentProblem ?? 1) as number
      const next_problem = Math.min(current + 1, 3) as 1 | 2 | 3
      const next: Partial<TestState> = {
        ...prev,
        currentProblem: next_problem,
        problemStartTimes: {
          ...prev.problemStartTimes,
          [String(next_problem)]: Date.now(),
        },
      }
      persist(next)
      return next
    })
  }, [])

  const clearState = useCallback(() => {
    setState({})
    try {
      localStorage.removeItem(LS_KEY)
    } catch {
      // ignore
    }
  }, [])

  return (
    <TestContext.Provider
      value={{
        schoolEmail: state.schoolEmail,
        firstName: state.firstName,
        lastName: state.lastName,
        course: state.course,
        level: state.level,
        section: state.section,
        hasTakenDs1: state.hasTakenDs1,
        confidenceLevel: state.confidenceLevel,
        difficultiesText: state.difficultiesText,
        timerStartedAt: state.timerStartedAt,
        currentProblem: state.currentProblem as 1 | 2 | 3 | undefined,
        problemStartTimes: state.problemStartTimes,
        hydrated,
        setStudentInfo,
        startTimer,
        advanceProblem,
        clearState,
      }}
    >
      {children}
    </TestContext.Provider>
  )
}

export function useTestContext() {
  const ctx = useContext(TestContext)
  if (!ctx) throw new Error('useTestContext must be used within TestContextProvider')
  return ctx
}
