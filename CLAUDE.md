# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Purpose

A research pretest website for studying the effects of a teaching method on rules of inference proving in Discrete Structures 1 (DS1). Students take a 20-minute timed test of 3 Hilbert-style proof problems. Two research groups (control vs. experimental) use the same site. All answers, per-problem timing, and student metadata are stored in Supabase for researcher analysis. No auto-grading.

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Initial Setup

```bash
# Scaffold (also runs git init — do NOT run git init separately)
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --no-turbopack

npm install @supabase/supabase-js
```

## Environment Variables

`.env.local` (gitignored) — copy from `.env.example`:
```
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```
No `NEXT_PUBLIC_SUPABASE_ANON_KEY` — all DB access is server-side through API routes only.

---

## App Flow

```
/ (Student info form)
  ↓  POST /api/students
/confirm (Review info — verify email before starting)
  ↓  POST /api/students/start
/test (Problems 1 → 2 → 3, same URL, internal state)
  ↓  POST /api/answers/1, /2, /3
/complete (Thank you — POST /api/students/complete on mount)
```

- `/` → `/confirm`: `router.push()` (allow going back to fix typos)
- `/confirm` → `/test` and all further transitions: `router.replace()` (no back navigation)
- `app/test/layout.tsx` neutralizes the back button with a `popstate` listener and shows a `beforeunload` warning
- Each page has its own redirect guard `useEffect` — context provides data, pages decide redirects
- **On `/` with active test in localStorage:** redirect to `/test` (prevents restart mid-test)
- **On `/` with form data but no timer started:** pre-populate form fields from localStorage; do NOT auto-redirect to `/confirm` (student may have navigated back to edit)

---

## Architecture

### Client/Server split
All database writes go through Next.js API routes (`app/api/`) using the Supabase service role key. There are no direct client-side Supabase calls. `lib/supabase/server.ts` is the only Supabase client instantiation.

### Context & SSR
`context/TestContext.tsx` holds: `schoolEmail`, `firstName`, `lastName`, `timerStartedAt`, `currentProblem`, `problemStartTimes`. It hydrates from `localStorage` **only inside a `useEffect`** — never at render time — to avoid SSR/hydration mismatches. `app/providers.tsx` is the `'use client'` wrapper used by the root `app/layout.tsx` (Server Component).

### Timer placement
The `<Timer>` component lives inside `app/test/page.tsx`, **not** the test layout. This is intentional: the Timer needs to call `proofBuilderRef.current.getSteps()` on expiry. Placing it in the layout would require cross-boundary ref forwarding through context. Since all 3 problems render on the same `/test` URL (no page unmount), the Timer stays mounted throughout. It is visually fixed at the top via `position: fixed` CSS.

### ProofBuilder ref
`ProofBuilder` exposes `getSteps(): ProofStep[]` via `useImperativeHandle`. Both the submit button handler and the Timer expiry handler call this to get current proof state. `key={currentProblem}` forces a full remount between problems to cleanly reset state.

### SymbolToolbar focus
`ProofBuilder` tracks the currently focused formula input in a `focusedInputRef: RefObject<HTMLInputElement>`, updated by each row's `onFocus`. Symbol buttons use `onMouseDown={(e) => e.preventDefault()}` to suppress blur, then insert at `selectionStart/selectionEnd` of `focusedInputRef.current`.

---

## Database Schema

### `student_info`
`school_email` is the unique natural key and FK target. Server normalizes to `toLowerCase().trim()` before every DB operation.

| Column | Type |
|---|---|
| `id` | UUID PK |
| `first_name` | TEXT NOT NULL |
| `last_name` | TEXT NOT NULL |
| `school_email` | TEXT UNIQUE NOT NULL |
| `course` | TEXT NOT NULL — `CHECK (course IN ('BSIT','BSCS'))` |
| `level` | INTEGER NOT NULL — `CHECK (level BETWEEN 1 AND 4)` |
| `section` | TEXT NOT NULL — `CHECK (section IN ('F1'…'F4','G1'…'G9'))` |
| `has_taken_ds1` | BOOLEAN NOT NULL |
| `privacy_agreed` | BOOLEAN NOT NULL — `CHECK (privacy_agreed = true)` |
| `test_started_at` | TIMESTAMPTZ (NULL until test starts) |
| `test_completed_at` | TIMESTAMPTZ (NULL until /complete page loads) |
| `created_at` | TIMESTAMPTZ DEFAULT NOW() |

### `problem_1_answers`, `problem_2_answers`, `problem_3_answers`

| Column | Type |
|---|---|
| `id` | UUID PK |
| `school_email` | TEXT NOT NULL UNIQUE — FK → `student_info(school_email)` ON DELETE RESTRICT |
| `answers` | JSONB NOT NULL — `ProofStep[]` |
| `time_spent_seconds` | INTEGER NOT NULL |
| `submitted_at` | TIMESTAMPTZ DEFAULT NOW() |

`UNIQUE` on `school_email` enforces one submission per student per problem and makes API submissions idempotent (`ON CONFLICT DO NOTHING`).

`ProofStep` shape: `{ line: number, formula: string, rule: string, cited: number[] }`

---

## API Routes

### `POST /api/students`
Atomic upsert. If `test_started_at IS NOT NULL` on conflict, PostgreSQL's `ON CONFLICT DO UPDATE WHERE` skips the update and `RETURNING` yields 0 rows → **409**. 1 row returned → **200**.

```sql
INSERT INTO student_info (...) VALUES (...)
ON CONFLICT (school_email) DO UPDATE SET ...
  WHERE student_info.test_started_at IS NULL
RETURNING school_email, test_started_at
```

### `POST /api/students/start`
Atomic check-and-set. 0 rows updated → **409**. 1 row → returns ISO timestamp.
Client converts: `timerStartedAt = new Date(test_started_at).getTime()`.

### `POST /api/answers/[problem]`
`problem` ∈ `{'1','2','3'}` validated server-side. Table name selected from a hardcoded map (never interpolated from user input). Verifies `test_started_at IS NOT NULL`. `ON CONFLICT DO NOTHING` → idempotent.

### `POST /api/students/complete`
Sets `test_completed_at` if null. Idempotent. Called by `/complete` page on mount regardless of how the test ended (timer expiry or normal completion).

---

## localStorage Schema

Key: `pretest_state`
```json
{
  "schoolEmail": "student@university.edu",
  "firstName": "Juan",
  "lastName": "dela Cruz",
  "course": "BSIT",
  "level": 2,
  "section": "G3",
  "hasTakenDs1": true,
  "timerStartedAt": 1711234567890,
  "currentProblem": 2,
  "problemStartTimes": { "1": 1711234567000, "2": 1711234900000 }
}
```

Cleared by `/complete` page after calling `POST /api/students/complete`.

---

## Proof Problems

### Problem 1 — Pure Propositional (6 premises, 8 derived steps)

| Premise | Formula | | Prove | r ∧ u |
|---|---|---|---|---|
| P1 | p → q |
| P2 | ¬q |
| P3 | ¬p → v |
| P4 | v → (r ∧ s) |
| P5 | s → (t ∨ u) |
| P6 | ¬t |

Expected path: MT(P1,P2)→¬p, HS(P3,P4)→¬p→(r∧s), MP→r∧s, Simp×2→r,s, MP(P5,s)→t∨u, DS(t∨u,P6)→u, Conj(r,u)→r∧u

Rules: **MT, HS, MP×2, Simp×2, DS, Conj**

### Problem 2 — Predicate + Propositional (4 premises, 11 derived steps)

| Premise | Formula | | Prove | ∃x (S(x) ∧ T(x)) |
|---|---|---|---|---|
| P1 | ∀x (P(x) → (Q(x) ∧ R(x))) |
| P2 | ∀x (R(x) → S(x)) |
| P3 | ∃x P(x) |
| P4 | ∀x (Q(x) → T(x)) |

Expected path: EI(P3)→P(a), UI×3 to instantiate at a, MP(P(a)→(Q∧R), P(a))→Q(a)∧R(a), Simp×2→Q(a),R(a), MP×2→S(a),T(a), Conj→S(a)∧T(a), EG→∃x(S(x)∧T(x))

Rules: **EI, UI×3, MP×3, Simp×2, Conj, EG**

> EI must be applied before UI to avoid variable capture. Constant `a` from EI cannot be used with UG. UG is reserved for Problem 3.

### Problem 3 — Researcher-Defined
Researcher fills in `lib/problems.ts`. Recommend including UG (Universal Generalization) to cover all 4 predicate rules, plus Addition and/or Resolution.

---

## Key Implementation Rules

1. **`'use client'` required on:** `providers.tsx`, `app/page.tsx`, `app/confirm/page.tsx`, `app/test/layout.tsx`, `app/test/page.tsx`, `app/complete/page.tsx`, all components in `components/`
2. **localStorage reads only in `useEffect`** — never in render or SSR paths
3. **`currentProblem` only advances after confirmed API success** — never optimistically
4. **`problemStartTimes[n]` is set when `currentProblem` is set to `n`**
5. **Dynamic table routing in `POST /api/answers/[problem]`**: use a hardcoded map `{ '1': 'problem_1_answers', ... }`, never string interpolation
6. **`school_email` normalized before every DB operation**: `email.toLowerCase().trim()`
7. **`<ProofBuilder key={currentProblem}>` — `key` forces remount** between problems to reset state
