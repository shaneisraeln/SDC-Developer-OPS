'use client'
import { useState } from 'react'
import { Search, Phone, Hash, Calendar } from 'lucide-react'
import { useData } from '@/lib/useData'
import { SDC_TEAMS, positionRank } from '@/lib/membersData'
import styles from './page.module.css'

export default function Team() {
  const { data: members, loading } = useData('/api/members')
  const { data: tasks   }          = useData('/api/tasks')
  const { data: meetings }         = useData('/api/meetings')

  const [search,  setSearch]  = useState('')
  const [sel,     setSel]     = useState(null)
  const [deptFilter, setDeptFilter] = useState('All')
  const [collapsed, setCollapsed]   = useState({})

  function toggleCollapse(dept) {
    setCollapsed(c => ({ ...c, [dept]: !c[dept] }))
  }

  const filtered = (members || []).filter(m => {
    const q = search.toLowerCase()
    const matchS = !q || m.name.toLowerCase().includes(q) ||
      (m.department||'').toLowerCase().includes(q) ||
      (m.position||'').toLowerCase().includes(q) ||
      (m.sdc_team||'').toLowerCase().includes(q)
    const matchD = deptFilter === 'All' || m.sdc_team === deptFilter
    return matchS && matchD
  })

  // Group by SDC team, preserve order from SDC_TEAMS
  const grouped = {}
  for (const dept of Object.keys(SDC_TEAMS)) grouped[dept] = []
  for (const m of filtered) {
    const d = m.sdc_team || 'Other'
    if (!grouped[d]) grouped[d] = []
    grouped[d].push(m)
  }
  // Sort within each group by position seniority
  for (const d of Object.keys(grouped)) {
    grouped[d].sort((a,b) => positionRank(a.position) - positionRank(b.position))
  }

  function stats(id) {
    const mt = (tasks||[]).filter(t => t.assignee_id === id)
    return {
      tasks:    mt.length,
      done:     mt.filter(t => t.column === 'done').length,
      meetings: (meetings||[]).filter(m => (m.attendees||[]).includes(id)).length,
    }
  }

  const selMember = (members||[]).find(m => m.id === sel)
  const selStats  = sel ? stats(sel) : null
  const selTasks  = sel ? (tasks||[]).filter(t => t.assignee_id === sel && t.column !== 'done').slice(0,4) : []

  return (
    <div className={`fade-up ${styles.page}`}>
      {/* Header */}
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.pageTitle}>Team</h1>
          <p className={styles.pageSub}>
            {loading ? 'Loading…'
              : `${members?.length ?? 0} members across ${Object.keys(SDC_TEAMS).length} teams`}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filterBar}>
        <div className={styles.search}>
          <Search size={14} color="var(--ink-3)"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, position, team…"/>
        </div>
        <div className={styles.deptPills}>
          <button className={`${styles.pill} ${deptFilter==='All'?styles.pillOn:''}`} onClick={()=>setDeptFilter('All')}>All</button>
          {Object.entries(SDC_TEAMS).map(([d,cfg])=>(
            <button key={d} className={`${styles.pill} ${deptFilter===d?styles.pillOn:''}`}
              style={deptFilter===d?{background:cfg.color,borderColor:cfg.color}:{}} onClick={()=>setDeptFilter(d)}>
              {cfg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main layout */}
      <div className={styles.layout}>
        <div className={styles.deptList}>
          {loading && <div className={styles.loading}>Loading members…</div>}

          {Object.entries(grouped).map(([dept, deptMembers]) => {
            if (!deptMembers.length) return null
            const cfg = SDC_TEAMS[dept] || { color:'#111', light:'#f5f5f5', label: dept }
            const isCollapsed = collapsed[dept]

            return (
              <div key={dept} className={styles.deptSection}>
                {/* Team header */}
                <button className={styles.deptHeader} onClick={()=>toggleCollapse(dept)}>
                  <div className={styles.deptStripe} style={{background:cfg.color}}/>
                  <span className={styles.deptName}>{cfg.label}</span>
                  <span className={styles.deptCount}>{deptMembers.length}</span>
                </button>

                {!isCollapsed && (
                  <div className={styles.memberGrid}>
                    {deptMembers.map(m => (
                      <MemberCard key={m.id} m={m} cfg={cfg} sel={sel} setSel={setSel} stats={stats(m.id)}/>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Profile panel — desktop sidebar */}
        {selMember && (
          <ProfilePanel
            member={selMember}
            stats={selStats}
            tasks={selTasks}
            cfg={SDC_TEAMS[selMember.sdc_team] || {color:'#111',light:'#f5f5f5'}}
            onClose={()=>setSel(null)}
            variant="sidebar"
          />
        )}
      </div>

      {/* Profile panel — mobile bottom sheet */}
      {selMember && (
        <>
          <div className={styles.sheetOverlay} onClick={()=>setSel(null)}/>
          <div className={styles.bottomSheet}>
            <div className={styles.sheetHandle}/>
            <div
              className={styles.panelBanner}
              style={{background:`linear-gradient(135deg, ${(SDC_TEAMS[selMember.sdc_team]||{color:'#111'}).color} 0%, ${(SDC_TEAMS[selMember.sdc_team]||{color:'#111'}).color}cc 100%)`}}
            >
              <button className={styles.panelClose} onClick={()=>setSel(null)}>✕</button>
              <div className={styles.panelAv}>{selMember.initials}</div>
            </div>
            <div className={styles.sheetBody}>
              <SheetBody
                member={selMember}
                stats={selStats}
                tasks={selTasks}
                cfg={SDC_TEAMS[selMember.sdc_team] || {color:'#111',light:'#f5f5f5'}}
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/* ── Shared profile content ──────────────────────────────────────────── */
function ProfileDetails({ member: m, stats, tasks, cfg }) {
  const PRIO = { low:'#22c55e', medium:'#f59e0b', high:'#ef4444' }
  return (
    <div className={styles.panelBody}>
      <div className={styles.panelName}>{m.name}</div>
      <div className={styles.panelRole} style={{color: cfg.color}}>{m.position}</div>
      <div className={styles.panelMeta}>
        <span className={styles.panelDept} style={{background:cfg.light,color:cfg.color}}>{m.sdc_team}</span>
        <span className="chip chip-default">{m.year}</span>
      </div>
      {m.bio && <p className={styles.panelBio}>{m.bio}</p>}

      {/* Stats */}
      <div className={styles.panelStats}>
        {[{v:stats?.meetings??0,l:'Meetings'},{v:stats?.done??0,l:'Done'},{v:(stats?.tasks??0)-(stats?.done??0),l:'Active'}].map(({v,l})=>(
          <div key={l} className={styles.pStat}>
            <div className={styles.pStatV}>{v}</div>
            <div className={styles.pStatL}>{l}</div>
          </div>
        ))}
      </div>

      {/* Department */}
      <div className={styles.pRow}>
        <span className={styles.pLabel}>Department</span>
        <span className={styles.pVal}>{m.department} · {m.year}</span>
      </div>

      {/* Contact */}
      <div className={styles.pRow}>
        <span className={styles.pLabel}>Contact</span>
        <div style={{display:'flex',flexDirection:'column',gap:4,marginTop:5}}>
          {m.phone && <a href={`tel:${m.phone}`} className={styles.contactLink}><Phone size={12}/>{m.phone}</a>}
          {m.register_number && <span className={styles.contactLink}><Hash size={12}/>{m.register_number}</span>}
          {m.dob && <span className={styles.contactLink}><Calendar size={12}/>{m.dob}</span>}
        </div>
      </div>

      {/* Active tasks */}
      {tasks.length > 0 && (
        <div className={styles.pRow}>
          <span className={styles.pLabel}>Active tasks</span>
          <div style={{display:'flex',flexDirection:'column',gap:5,marginTop:6}}>
            {tasks.map(t=>(
              <div key={t.id} style={{display:'flex',alignItems:'center',gap:8,padding:'6px 10px',background:'var(--surface-2)',borderRadius:7,border:'1px solid var(--border-2)'}}>
                <div style={{width:6,height:6,borderRadius:99,background:PRIO[t.priority],flexShrink:0}}/>
                <span style={{fontSize:'0.78rem',flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{t.title}</span>
                <span className="chip chip-default" style={{fontSize:'0.62rem'}}>{t.column}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ── Sheet body (mobile) ─────────────────────────────────────────────── */
function SheetBody(props) {
  return <ProfileDetails {...props} />
}

/* ── Member card ─────────────────────────────────────────────────────── */
function MemberCard({ m, cfg, sel, setSel, stats }) {
  const isLeader = positionRank(m.position) <= 2
  return (
    <div
      className={`${styles.mCard} ${sel===m.id?styles.mCardSel:''} ${isLeader?styles.mCardLeader:''}`}
      onClick={()=>setSel(m.id===sel?null:m.id)}
    >
      {/* Avatar */}
      <div className={styles.avWrap}>
        <div
          className={styles.av}
          style={{
            background: cfg.color,
            color: '#fff',
            boxShadow: sel===m.id ? `0 0 0 3px ${cfg.color}40` : 'none',
          }}
        >
          {m.initials}
        </div>
        {isLeader && (
          <div className={styles.leaderBadge} style={{background:cfg.color}}>
            ★
          </div>
        )}
      </div>

      {/* Info */}
      <div className={styles.mName}>{m.name}</div>
      <div className={styles.mRole}>{m.position}</div>
      <div className={styles.mProg}>{m.department} · {m.year.replace(' Year','')}</div>

      {/* Stats */}
      <div className={styles.mStats}>
        <span>{stats.meetings} <em>mtgs</em></span>
        <span className={styles.dot}/>
        <span>{stats.done}/{stats.tasks} <em>tasks</em></span>
      </div>
    </div>
  )
}

/* ── Profile panel (desktop sidebar) ─────────────────────────────────── */
function ProfilePanel({ member: m, stats, tasks, cfg, onClose, variant }) {
  const isSidebar = variant === 'sidebar'
  return (
    <div className={isSidebar ? styles.panel : styles.sheetBody}>
      <div className={styles.panelBanner} style={{background:`linear-gradient(135deg, ${cfg.color} 0%, ${cfg.color}cc 100%)`}}>
        <button className={styles.panelClose} onClick={onClose}>✕</button>
        <div className={styles.panelAv}>{m.initials}</div>
      </div>
      <ProfileDetails member={m} stats={stats} tasks={tasks} cfg={cfg} />
    </div>
  )
}
