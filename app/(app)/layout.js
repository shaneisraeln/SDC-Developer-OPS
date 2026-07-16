'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useUser, UserButton } from '@clerk/nextjs'
import {
  LayoutDashboard, CalendarCheck, FileText,
  SquareKanban, FolderKanban, Users, Menu, X
} from 'lucide-react'
import styles from './layout.module.css'

const NAV = [
  { href: '/',           icon: LayoutDashboard, label: 'Dashboard'  },
  { href: '/attendance', icon: CalendarCheck,   label: 'Attendance' },
  { href: '/minutes',    icon: FileText,        label: 'Minutes'    },
  { href: '/kanban',     icon: SquareKanban,    label: 'Kanban'     },
  { href: '/projects',   icon: FolderKanban,    label: 'Projects'   },
  { href: '/team',       icon: Users,           label: 'Team'       },
]

export default function AppLayout({ children }) {
  const [open, setOpen] = useState(false)
  const { user } = useUser()
  const path = usePathname()
  const router = useRouter()
  const pageLabel = NAV.find(n => n.href === path)?.label ?? 'SDC'

  // Check if user's email is in the allowed members list
  const [authChecked, setAuthChecked] = useState(false)
  useEffect(() => {
    async function check() {
      try {
        const res = await fetch('/api/auth-check')
        if (res.ok) {
          const data = await res.json()
          if (!data.allowed) {
            router.replace('/unauthorized')
            return
          }
        }
      } catch { /* ignore network errors during load */ }
      setAuthChecked(true)
    }
    if (user) check()
  }, [user, router])

  if (!authChecked && user) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', fontSize:'0.9rem', color:'#666' }}>
        Verifying access…
      </div>
    )
  }

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || ''
    : ''

  return (
    <div className={styles.shell}>

      {/* ── Sidebar ── */}
      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <button className={styles.closeBtn} onClick={() => setOpen(false)}>
          <X size={13} /> Close
        </button>

        <div className={styles.logo}>
          <div className={styles.logoMark}>
            <img src="/sdc-logo.svg" alt="SDC logo" style={{ width:'100%', height:'100%', objectFit:'contain', borderRadius:'inherit' }} />
          </div>
          <div>
            <div className={styles.logoText}>SDC</div>
            <div className={styles.logoSub}>Operations Portal</div>
          </div>
        </div>

        <nav className={styles.nav}>
          <span className={styles.navLabel}>Menu</span>
          {NAV.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={`${styles.navItem} ${path === href ? styles.active : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </nav>

        <div className={styles.sideUser}>
          <UserButton afterSignOutUrl="/sign-in" />
          {displayName && (
            <div className={styles.sideUserInfo}>
              <div className={styles.sideUserName}>{displayName}</div>
              <div className={styles.sideUserSub}>SDC Member</div>
            </div>
          )}
        </div>
      </aside>

      {/* Overlay */}
      {open && <div className={styles.overlay} onClick={() => setOpen(false)} />}

      {/* ── Main ── */}
      <div className={styles.main}>
        <header className={styles.topbar}>
          <button className={styles.hamburger} onClick={() => setOpen(true)}>
            <Menu size={16} />
          </button>
          <span className={styles.topbarTitle}>{pageLabel}</span>
          <div className={styles.topbarRight}>
            {displayName && (
              <span className={styles.topbarName}>{displayName}</span>
            )}
            <UserButton afterSignOutUrl="/sign-in" />
          </div>
        </header>

        <main className={styles.content}>
          {children}
        </main>
      </div>

      {/* ── Bottom tabs (mobile) ── */}
      <nav className={styles.tabs}>
        {NAV.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={`${styles.tab} ${path === href ? styles.tabActive : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
