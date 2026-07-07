import { SignUp } from '@clerk/nextjs'
import styles from '../../sign-in/[[...sign-in]]/page.module.css'

export default function SignUpPage() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <img src="/sdc-logo.svg" alt="SDC logo" style={{ width:'100%', height:'100%', objectFit:'contain', borderRadius:'inherit' }} />
          </div>
          <div>
            <div className={styles.brandName}>SDC Portal</div>
            <div className={styles.brandSub}>Student Developers Cell · CIT</div>
          </div>
        </div>
        <SignUp />
      </div>
    </div>
  )
}
