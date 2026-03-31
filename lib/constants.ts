export const COURSES = ['BSIT', 'BSCS'] as const
export type Course = (typeof COURSES)[number]

export const LEVELS = [1, 2, 3, 4] as const
export type Level = (typeof LEVELS)[number]

export const SECTIONS = [
  'F1', 'F2', 'F3', 'F4',
  'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9',
] as const
export type Section = (typeof SECTIONS)[number]

export const PROPOSITIONAL_RULES = [
  'Modus Ponens (MP)',
  'Modus Tollens (MT)',
  'Hypothetical Syllogism (HS)',
  'Disjunctive Syllogism (DS)',
  'Addition (Add)',
  'Simplification (Simp)',
  'Conjunction (Conj)',
  'Resolution',
  'Double Negation (DN)',
  "De Morgan's (DeM)",
] as const

export const PREDICATE_RULES = [
  'Universal Instantiation (UI)',
  'Universal Generalization (UG)',
  'Existential Instantiation (EI)',
  'Existential Generalization (EG)',
] as const

export const SYMBOLS = ['∧', '∨', '¬', '→', '↔', '∀', '∃', '⊕', '(', ')'] as const

export const TIMER_DURATION = 1200 // 20 minutes in seconds
