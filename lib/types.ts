export interface ProofStep {
  line: number
  formula: string
  rule: string
  cited: number[]
}

export interface Problem {
  id: 1 | 2 | 3
  title: string
  premises: string[]
  conclusion: string
  description?: string
}

export interface TestState {
  schoolEmail: string
  firstName: string
  lastName: string
  course: string
  level: number
  section: string
  hasTakenDs1?: boolean
  confidenceLevel: number
  difficultiesText: string
  timerStartedAt?: number
  currentProblem?: 1 | 2 | 3
  problemStartTimes?: Record<string, number>
}
