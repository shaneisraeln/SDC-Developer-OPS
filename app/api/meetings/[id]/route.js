import { auth } from '@clerk/nextjs/server'
import sql from '@/lib/db'

export async function PATCH(req, { params }) {
  await auth.protect()
  const body = await req.json()
  const { id } = await params

  if (body.minutes !== undefined) {
    await sql`UPDATE meetings SET minutes = ${body.minutes} WHERE id = ${id}`
  } else {
    await sql`
      UPDATE meetings SET
        title = ${body.title}, date = ${body.date},
        time  = ${body.time  ?? null},
        venue = ${body.venue ?? null},
        tags  = ${body.tags  ?? []}
      WHERE id = ${id}
    `
  }
  return Response.json({ ok: true })
}

export async function DELETE(_req, { params }) {
  await auth.protect()
  const { id } = await params
  await sql`DELETE FROM meetings WHERE id = ${id}`
  return Response.json({ ok: true })
}
