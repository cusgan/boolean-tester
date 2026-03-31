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
      '∀x (P(x) → (Q(x) ∧ R(x)))',
      '∀x (R(x) → S(x))',
      '∃x P(x)',
      '∀x (Q(x) → T(x))',
    ],
    conclusion: '∃x (S(x) ∧ T(x))',
  },
  {
    id: 3,
    title: 'Problem 3',
    premises: [
      '∀x (P(x) → (Q(x) ∨ R(x)))',
      '∀x (¬Q(x))',
      '∀x P(x)',
    ],
    conclusion: '∀x R(x)',
  },
]
