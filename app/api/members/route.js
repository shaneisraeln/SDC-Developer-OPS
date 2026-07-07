import { auth } from '@clerk/nextjs/server'
import sql from '@/lib/db'

export async function GET() {
  await auth.protect()
  const members = await sql`
    SELECT * FROM members
    ORDER BY
      CASE sdc_team
        WHEN 'Leadership'         THEN 1
        WHEN 'Technical'          THEN 2
        WHEN 'Program Management' THEN 3
        WHEN 'Public Relations'   THEN 4
        WHEN 'Design'             THEN 5
        WHEN 'Finance'            THEN 6
        ELSE 7
      END,
      CASE
        WHEN position ILIKE '%Executive Director%' THEN 1
        WHEN position ILIKE '%Chief%'              THEN 1
        WHEN position ILIKE '%Head of%'            THEN 1
        WHEN position ILIKE '%Lead%'               THEN 1
        WHEN position ILIKE '%Associate Director%' THEN 2
        ELSE 3
      END,
      name ASC
  `
  return Response.json(members)
}
