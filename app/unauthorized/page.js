'use client'
import { useClerk } from '@clerk/nextjs'
import styles from './page.module.css'

export default function Unauthorized() {
  const { signOut } = useClerk()

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.icon}>🚫</div>
        <h1 className={styles.title}>Access Denied</h1>
        <p className={styles.text}>
          Your account is not registered as an SDC member. Only members of the Student Developers Cell can access this portal.
        </p>
        <p className={styles.sub}>
          If you believe this is a mistake, contact an SDC admin.
        </p>
        <button className="btn btn-dark btn-sm" onClick={() => signOut({ redirectUrl: '/sign-in' })}>
          Sign out
        </button>
      </div>
    </div>
  )
}
