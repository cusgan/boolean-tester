import type { Problem } from './types'
import { IS_POSTTEST } from './config'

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

export const POSTTEST_PROBLEMS: Problem[] = [
  {
    id: 1,
    title: 'Problem 1',
    premises: [
      'a → b',
      '¬b',
      '¬a → c',
      'c → (d ∧ e)',
      'e → (f ∨ g)',
      '¬f',
    ],
    conclusion: 'd ∧ g',
  },
  {
    id: 2,
    title: 'Problem 2',
    premises: [
      'a → (b ∧ c)',
      'a',
      'b → (d ∨ e)',
      '¬d',
      'e → f',
    ],
    conclusion: 'f',
  },
  {
    id: 3,
    title: 'Problem 3',
    premises: [
      'a → b',
      'b → c',
      '¬c ∨ d',
      '¬d',
      '¬a → e',
      'e → f',
    ],
    conclusion: 'f',
  },
]

export const ACTIVE_PROBLEMS = IS_POSTTEST ? POSTTEST_PROBLEMS : PROBLEMS

export const TUTORIAL_PROBLEM: Problem = {
  id: 1,
  title: 'Tutorial Problem',
  premises: ['p → q', 'p'],
  conclusion: 'q',
}
