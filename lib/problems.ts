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
      'p → (q ∧ r)',
      'p',
      'r → (s ∨ t)',
      '¬s',
      't → u',
    ],
    conclusion: 'u',
  },
  {
    id: 3,
    title: 'Problem 3',
    premises: [
      'p → q',
      'q → r',
      '¬r ∨ s',
      '¬s',
      '¬p → t',
      't → u',
    ],
    conclusion: 'u',
  },
]

export const TUTORIAL_PROBLEM: Problem = {
  id: 1,
  title: 'Tutorial Problem',
  premises: ['p → q', 'p'],
  conclusion: 'q',
}
