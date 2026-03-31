-- Run this once in the Supabase SQL editor to create all tables.

CREATE TABLE IF NOT EXISTS student_info (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name       TEXT        NOT NULL,
  last_name        TEXT        NOT NULL,
  school_email     TEXT        UNIQUE NOT NULL,
  course           TEXT        NOT NULL CHECK (course IN ('BSIT', 'BSCS')),
  level            INTEGER     NOT NULL CHECK (level BETWEEN 1 AND 4),
  section          TEXT        NOT NULL CHECK (section IN (
                     'F1','F2','F3','F4',
                     'G1','G2','G3','G4','G5','G6','G7','G8','G9'
                   )),
  has_taken_ds1    BOOLEAN     NOT NULL,
  privacy_agreed   BOOLEAN     NOT NULL CHECK (privacy_agreed = true),
  test_started_at  TIMESTAMPTZ,
  test_completed_at TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS problem_1_answers (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  school_email        TEXT        NOT NULL UNIQUE
                                  REFERENCES student_info(school_email) ON DELETE RESTRICT,
  answers             JSONB       NOT NULL DEFAULT '[]',
  time_spent_seconds  INTEGER     NOT NULL,
  submitted_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS problem_2_answers (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  school_email        TEXT        NOT NULL UNIQUE
                                  REFERENCES student_info(school_email) ON DELETE RESTRICT,
  answers             JSONB       NOT NULL DEFAULT '[]',
  time_spent_seconds  INTEGER     NOT NULL,
  submitted_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS problem_3_answers (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  school_email        TEXT        NOT NULL UNIQUE
                                  REFERENCES student_info(school_email) ON DELETE RESTRICT,
  answers             JSONB       NOT NULL DEFAULT '[]',
  time_spent_seconds  INTEGER     NOT NULL,
  submitted_at        TIMESTAMPTZ DEFAULT NOW()
);
