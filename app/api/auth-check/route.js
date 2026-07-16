import { auth, currentUser } from '@clerk/nextjs/server'
import sql from '@/lib/db'

// GET /api/auth-check — returns { allowed: true/false, email }
// Checks if the signed-in user's email exists in the members table.
export async function GET() {
  await auth.protect()

  const user = await currentUser()
  if (!user) {
    return Response.json({ allowed: false, email: null })
  }

  // Get the user's primary email
  const email = user.emailAddresses?.find(
    e => e.id === user.primaryEmailAddressId
  )?.emailAddress || user.emailAddresses?.[0]?.emailAddress || ''

  if (!email) {
    return Response.json({ allowed: false, email: null })
  }

  // Check against DB
  const rows = await sql`SELECT id FROM members WHERE LOWER(email) = LOWER(${email}) LIMIT 1`

  return Response.json({
    allowed: rows.length > 0,
    email: email,
  })
}
