-- SDC Portal — Neon DB Schema (Student Developers Cell, CIT)
-- Run /api/setup to apply this, or use `node scripts/seed.mjs`

CREATE TABLE IF NOT EXISTS members (
  id                  TEXT PRIMARY KEY,
  name                TEXT NOT NULL,
  initials            TEXT NOT NULL,
  register_number     TEXT,
  year                TEXT NOT NULL,       -- '4th Year' | '3rd Year' | '2nd Year'
  phone               TEXT,
  dob                 TEXT,
  department          TEXT,                -- programme, e.g. 'MSC AIML'
  email               TEXT,
  bio                 TEXT,
  status              TEXT DEFAULT 'offline',
  can_mark_attendance BOOLEAN DEFAULT false,
  is_admin            BOOLEAN DEFAULT false,
  position            TEXT DEFAULT 'Member',        -- SDC position / title
  sdc_team            TEXT DEFAULT '',              -- SDC team
  created_at          TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS meetings (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  date       DATE NOT NULL,
  time       TEXT,
  venue      TEXT,
  tags       TEXT[],
  minutes    TEXT,
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS attendance (
  id         SERIAL PRIMARY KEY,
  meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
  member_id  TEXT NOT NULL REFERENCES members(id)  ON DELETE CASCADE,
  present    BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(meeting_id, member_id)
);

CREATE TABLE IF NOT EXISTS tasks (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT,
  "column"    TEXT NOT NULL DEFAULT 'todo',  -- quoted: reserved word
  assignee_id TEXT REFERENCES members(id) ON DELETE SET NULL,
  priority    TEXT DEFAULT 'medium',         -- 'low' | 'medium' | 'high'
  due_date    DATE,
  tags        TEXT[],
  created_by  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
  id             TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  description    TEXT,
  mentor_id      TEXT REFERENCES members(id) ON DELETE SET NULL,
  member_ids     TEXT[],
  status         TEXT DEFAULT 'idea',   -- idea|planning|in-development|testing|completed|on-hold
  idea_date      DATE,
  start_date     DATE,
  target_date    DATE,
  completed_date DATE,
  tech_stack     TEXT[],
  repo_url       TEXT,
  progress       INT DEFAULT 0,
  created_by     TEXT,
  created_at     TIMESTAMPTZ DEFAULT now()
);
