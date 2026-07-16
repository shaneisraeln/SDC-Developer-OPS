// Seed the SDC database. Run with: node scripts/seed.mjs
// Loads DATABASE_URL from .env.local, creates tables, seeds members.
import { readFileSync } from 'node:fs'
import { neon } from '@neondatabase/serverless'
import { MEMBERS, SDC_TEAMS } from '../lib/membersData.js'
import { PROJECTS } from '../lib/projectsData.js'

// Load DATABASE_URL from .env.local
const envFile = readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
const line = envFile.split('\n').find(l => l.trim().startsWith('DATABASE_URL='))
if (!line) { console.error('DATABASE_URL not found in .env.local'); process.exit(1) }
const DATABASE_URL = line.split('=').slice(1).join('=').trim().replace(/^"|"$/g, '')
const sql = neon(DATABASE_URL)

async function run() {
  console.log('Creating tables…')
  await sql`
    CREATE TABLE IF NOT EXISTS members (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, initials TEXT NOT NULL,
      register_number TEXT, year TEXT NOT NULL, phone TEXT, dob TEXT,
      department TEXT, bio TEXT, status TEXT DEFAULT 'offline',
      can_mark_attendance BOOLEAN DEFAULT false, is_admin BOOLEAN DEFAULT false,
      position TEXT DEFAULT 'Member', sdc_team TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT now()
    )`
  await sql`
    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY, title TEXT NOT NULL, date DATE NOT NULL, time TEXT,
      venue TEXT, tags TEXT[], minutes TEXT, created_by TEXT,
      created_at TIMESTAMPTZ DEFAULT now()
    )`
  await sql`
    CREATE TABLE IF NOT EXISTS attendance (
      id SERIAL PRIMARY KEY,
      meeting_id TEXT NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      present BOOLEAN NOT NULL DEFAULT false, UNIQUE(meeting_id, member_id)
    )`
  await sql`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT,
      "column" TEXT NOT NULL DEFAULT 'todo',
      assignee_id TEXT REFERENCES members(id) ON DELETE SET NULL,
      priority TEXT DEFAULT 'medium', due_date DATE, tags TEXT[],
      created_by TEXT, created_at TIMESTAMPTZ DEFAULT now()
    )`
  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT,
      mentor_id TEXT REFERENCES members(id) ON DELETE SET NULL,
      member_ids TEXT[], status TEXT DEFAULT 'idea',
      idea_date DATE, start_date DATE, target_date DATE, completed_date DATE,
      tech_stack TEXT[], repo_url TEXT, progress INT DEFAULT 0,
      created_by TEXT, created_at TIMESTAMPTZ DEFAULT now()
    )`

  // Fresh members: clear and re-insert so IDs/roles stay correct
  await sql`DELETE FROM members`
  console.log('Cleared old members.')

  for (const m of MEMBERS) {
    await sql`
      INSERT INTO members
        (id, name, initials, register_number, year, phone, dob, department, email, bio,
         status, can_mark_attendance, is_admin, position, sdc_team)
      VALUES (
        ${m.id}, ${m.name}, ${m.initials}, ${m.register_number}, ${m.year},
        ${m.phone || null}, ${m.dob || null}, ${m.department}, ${m.email || null}, ${m.bio},
        'offline', ${m.can_mark_attendance}, ${m.is_admin}, ${m.position}, ${m.team}
      )`
  }

  const total = await sql`SELECT COUNT(*) FROM members`
  console.log(`\n✓ Seeded ${MEMBERS.length} members (DB total: ${total[0].count})`)

  // Seed sample projects (fresh)
  await sql`DELETE FROM projects`
  for (const p of PROJECTS) {
    await sql`
      INSERT INTO projects
        (id, name, description, mentor_id, member_ids, status,
         idea_date, start_date, target_date, completed_date,
         tech_stack, repo_url, progress)
      VALUES (
        ${p.id}, ${p.name}, ${p.description}, ${p.mentor_id}, ${p.member_ids}, ${p.status},
        ${p.idea_date}, ${p.start_date}, ${p.target_date}, ${p.completed_date},
        ${p.tech_stack}, ${p.repo_url || null}, ${p.progress}
      )`
  }
  console.log(`✓ Seeded ${PROJECTS.length} projects`)

  for (const team of Object.keys(SDC_TEAMS)) {
    const names = MEMBERS.filter(m => m.team === team).map(m => m.name)
    console.log(`\n  ${team} (${names.length})`)
    names.forEach(n => console.log(`    - ${n}`))
  }
}

run().catch(e => { console.error('FAILED:', e.message); process.exit(1) })
