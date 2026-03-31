import type { Problem } from './types'

export const PROBLEMS: Problem[] = [
  {
    id: 1,
    title: 'Problem 1',
    premises: [
      'p → q',
      '¬q',
      '¬p → v',
      'v → (r ∧ s)',
      's → (t ∨ u)',
      '¬t',
    ],
    conclusion: 'r ∧ u',
  },
  {
    id: 2,
    title: 'Problem 2',
    premises: [
      'p → (q ∨ r)',
      'p',
      '¬q',
      'r → (s ∧ t)',
    ],
    conclusion: 't',
  },
  {
    id: 3,
    title: 'Problem 3',
    premises: [
      'p → q',
      'q → r',
      '¬r ∨ s',
      '¬s',
      'p ∨ t',
    ],
    conclusion: 't',
  },
]
