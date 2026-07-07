'use client'
import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import Link from 'next/link'
import { CalendarCheck, FileText, SquareKanban, Users, CheckSquare, AlertCircle, Clock } from 'lucide-react'
import { useData } from '@/lib/useData'
import { YEARS } from '@/lib/membersData'
import styles from './page.module.css'

const AV_COLORS = ['#dbeafe','#dcfce7','#fef9c3','#fce7f3','#ede9fe','#ffedd5','#e0f2fe','#f0fdf4']
const PRIO_COLOR = { high:'#ef4444', medium:'#f59e0b', low:'#22c55e' }

function useGreeting() {
  const [greeting, setGreeting] = useState('')
  const [emoji,    setEmoji]    = useState('')

  useEffect(() => {
    function update() {
      const h = new Date().getHours()
      if (h >= 5  && h < 12) { setGreeting('Good morning');   setEmoji('🌤️') }
      else if (h >= 12 && h < 17) { setGreeting('Good afternoon'); setEmoji('☀️') }
      else if (h >= 17 && h < 21) { setGreeting('Good evening');   setEmoji('🌇') }
      else                         { setGreeting('Good night');     setEmoji('🌙') }
    }
    update()
    // update every minute so it stays correct if tab is left open
    const timer = setInterval(update, 60_000)
    return () => clearInterval(timer)
  }, [])

  return { greeting, emoji }
}

export default function Dashboard() {
  const { user } = useUser()
  const { data: members  } = useData('/api/members')
  const { data: meetings } = useData('/api/meetings')
  const { data: tasks    } = useData('/api/tasks')

  const { greeting, emoji } = useGreeting()
  const firstName = user?.firstName || user?.username || 'there'

  const totalTasks  = tasks?.length ?? 0
  const doneTasks   = tasks?.filter(t => t.column === 'done').length ?? 0
  const activeTasks = tasks?.filter(t => t.column !== 'done').length ?? 0
  const overdue     = tasks?.filter(t => t.column !== 'done' && t.due_date && new Date(t.due_date) < new Date()).length ?? 0


  const recentMeeting = meetings?.[0]
  const yearGroups = YEARS
    .map(y => ({ label: y, list: members?.filter(m => m.year === y) ?? [] }))
    .filter(g => g.list.length > 0)

  return (
    <div className={`fade-up ${styles.page}`}>

      {/* Banner */}
      <div className={styles.banner}>
        <div>
          <h1 className={styles.bannerTitle}>
            {greeting ? `${greeting}, ${firstName} ${emoji}` : `Hey, ${firstName} 👋`}
          </h1>
          <p className={styles.bannerSub}>SDC Operations Portal · CIT</p>
        </div>
        <div className={styles.bannerAv}>
          {(user?.firstName?.[0] ?? '') + (user?.lastName?.[0] ?? '?')}
        </div>
      </div>

      {/* Stats */}
      <div className={styles.stats}>
        {[
          { icon: CalendarCheck, val: meetings?.length ?? '—', lbl: 'Meetings' },
          { icon: CheckSquare,   val: `${doneTasks}/${totalTasks}`, lbl: 'Tasks done' },
          { icon: Clock,         val: activeTasks, lbl: 'Active tasks' },
          { icon: AlertCircle,   val: overdue, lbl: 'Overdue', red: overdue > 0 },
          { icon: Users,         val: members?.length ?? '—', lbl: 'Members' },
        ].map(({ icon: Icon, val, lbl, red }) => (
          <div key={lbl} className={styles.stat}>
            <Icon size={15} color="var(--ink-3)" />
            <div className={styles.statNum} style={{ color: red ? 'var(--red)' : undefined }}>{val}</div>
            <div className={styles.statLbl}>{lbl}</div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className={styles.quickGrid}>
        {[
          { href:'/attendance', icon:CalendarCheck, label:'Attendance', sub:'Record & view' },
          { href:'/minutes',    icon:FileText,      label:'Minutes',    sub:'Meeting notes' },
          { href:'/kanban',     icon:SquareKanban,  label:'Kanban',     sub:'Task board' },
          { href:'/team',       icon:Users,         label:'Team',       sub:`${members?.length ?? '—'} members` },
        ].map(({ href, icon: Icon, label, sub }) => (
          <Link key={href} href={href} className={styles.quickItem}>
            <div className={styles.quickIcon}><Icon size={18} /></div>
            <div className={styles.quickLabel}>{label}</div>
            <div className={styles.quickSub}>{sub}</div>
          </Link>
        ))}
      </div>

      {/* Two col */}
      <div className={styles.cols}>

        {/* Recent tasks */}
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardTitle}>Active tasks</span>
            <Link href="/kanban" className={styles.cardLink}>View board →</Link>
          </div>
          {!tasks ? (
            <div className={styles.loading}>Loading…</div>
          ) : tasks.filter(t => t.column !== 'done').length === 0 ? (
            <div className={styles.empty}>No active tasks right now.</div>
          ) : (
            <div>
              {tasks.filter(t => t.column !== 'done').slice(0, 5).map(t => {
                const assignee = members?.find(m => m.id === t.assignee_id)
                const od = t.due_date && new Date(t.due_date) < new Date()
                return (
                  <div key={t.id} className={styles.taskRow}>
                    <div className={styles.taskBar} style={{ background: PRIO_COLOR[t.priority] }} />
                    <div className={styles.taskInfo}>
                      <div className={styles.taskName}>{t.title}</div>
                      <div className={styles.taskMeta}>
                        {assignee ? `${assignee.name.split(' ')[0]}` : 'Unassigned'}
                        {t.due_date ? ` · Due ${new Date(t.due_date).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}` : ''}
                      </div>
                    </div>
                    <span className={`chip ${od ? 'chip-red' : t.column === 'inprogress' ? 'chip-blue' : t.column === 'review' ? 'chip-gold' : 'chip-default'}`}>
                      {od ? 'Overdue' : t.column === 'inprogress' ? 'In progress' : t.column === 'review' ? 'Review' : 'To do'}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Last meeting */}
        <div className={styles.card}>
          <div className={styles.cardHead}>
            <span className={styles.cardTitle}>Last meeting</span>
            <Link href="/attendance" className={styles.cardLink}>All meetings →</Link>
          </div>
          {!meetings ? (
            <div className={styles.loading}>Loading…</div>
          ) : !recentMeeting ? (
            <div className={styles.empty}>No meetings recorded yet.</div>
          ) : (
            <div className={styles.meetBlock}>
              <div className={styles.meetDateBox}>
                <div className={styles.meetDay}>{new Date(recentMeeting.date).getUTCDate()}</div>
                <div className={styles.meetMon}>{new Date(recentMeeting.date).toLocaleDateString('en-GB',{month:'short'})}</div>
              </div>
              <div className={styles.meetInfo}>
                <div className={styles.meetName}>{recentMeeting.title}</div>
                <div className={styles.meetMeta}>{[recentMeeting.time, recentMeeting.venue].filter(Boolean).join(' · ')}</div>
                <div className={styles.meetAvs}>
                  {(recentMeeting.attendees || []).slice(0,8).map((id, i) => {
                    const m = members?.find(x => x.id === id)
                    return (
                      <div key={id} className={styles.meetAv} style={{ background: AV_COLORS[i%AV_COLORS.length] }} title={m?.name}>
                        {m?.initials ?? '?'}
                      </div>
                    )
                  })}
                  {(recentMeeting.attendees?.length ?? 0) > 8 && (
                    <div className={styles.meetAvMore}>+{recentMeeting.attendees.length - 8}</div>
                  )}
                </div>
                {members && (
                  <span className={styles.meetRate}>
                    {Math.round((recentMeeting.attendees?.length ?? 0) / members.length * 100)}% attended
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Members overview */}
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.cardTitle}>Team overview</span>
          <Link href="/team" className={styles.cardLink}>View all →</Link>
        </div>
        {!members ? (
          <div className={styles.loading}>Loading…</div>
        ) : (
          <div className={styles.memberOverview}>
            {yearGroups.map(({ label, list }) => (
              <div key={label} className={styles.memberGroup}>
                <div className={styles.memberGroupLabel}>
                  {label} <span className={styles.memberGroupCount}>{list.length}</span>
                </div>
                <div className={styles.memberAvRow}>
                  {list.map((m, i) => (
                    <div key={m.id} className={styles.memberAv} style={{ background: AV_COLORS[i % AV_COLORS.length] }} title={`${m.name} — ${m.department}`}>
                      {m.initials}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
