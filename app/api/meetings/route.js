import { auth } from '@clerk/nextjs/server'
import sql from '@/lib/db'

export async function GET() {
  await auth.protect()

  const meetings = await sql`
    SELECT m.*,
      COALESCE(
        json_agg(DISTINCT a.member_id) FILTER (WHERE a.present = true),
        '[]'
      ) AS attendees,
      COALESCE(
        json_agg(DISTINCT a.member_id) FILTER (WHERE a.present = false),
        '[]'
      ) AS absentees
    FROM meetings m
    LEFT JOIN attendance a ON a.meeting_id = m.id
    GROUP BY m.id
    ORDER BY m.date DESC
  `
  return Response.json(meetings)
}

export async function POST(req) {
  const { userId } = await auth.protect()
  const body = await req.json()
  const { title, date, time, venue, tags, attendees, absentees } = body

  if (!title || !date) {
    return Response.json({ error: 'title and date are required' }, { status: 400 })
  }

  // Create meeting
  const id = 'mt_' + Date.now()
  await sql`
    INSERT INTO meetings (id, title, date, time, venue, tags, created_by)
    VALUES (${id}, ${title}, ${date}, ${time || null}, ${venue || null}, ${tags || []}, ${userId})
  `

  // Insert attendance rows
  const allIds = [...(attendees || []), ...(absentees || [])]
  for (const memberId of allIds) {
    const present = (attendees || []).includes(memberId)
    await sql`
      INSERT INTO attendance (meeting_id, member_id, present)
      VALUES (${id}, ${memberId}, ${present})
      ON CONFLICT (meeting_id, member_id) DO UPDATE SET present = EXCLUDED.present
    `
  }

  return Response.json({ id }, { status: 201 })
}
