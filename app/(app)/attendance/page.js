'use client'
import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { Plus, Search, ChevronDown, ChevronUp, Trash2, Check, X, CheckCheck } from 'lucide-react'
import { useData, apiFetch } from '@/lib/useData'
import { YEARS, ATTENDANCE_MARKERS } from '@/lib/membersData'
import styles from './page.module.css'

// Members permitted to record attendance (SDC admins)
const CAN_MARK = ATTENDANCE_MARKERS

function uid() { return 'mt_' + Date.now() }

export default function Attendance() {
  const { user } = useUser()
  const { data: members, loading: mLoad } = useData('/api/members')
  const { data: meetings, loading: mtLoad, reload } = useData('/api/meetings')

  const [expanded, setExpanded] = useState(null)
  const [search,   setSearch]   = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [form, setForm] = useState({ title:'', date:'', time:'', venue:'', attendees:[], tags:'' })

  // Permission check — match by first name or full name from Clerk
  const clerkName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
  const canRecord = CAN_MARK.some(n =>
    n.toLowerCase().includes((user?.firstName || '').toLowerCase()) ||
    clerkName.toLowerCase() === n.toLowerCase()
  )

  const filtered = (meetings || []).filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    (m.venue || '').toLowerCase().includes(search.toLowerCase())
  )

  function toggleAttendee(id) {
    setForm(f => ({
      ...f,
      attendees: f.attendees.includes(id)
        ? f.attendees.filter(x => x !== id)
        : [...f.attendees, id],
    }))
  }

  function selectAll()   { setForm(f => ({ ...f, attendees: (members||[]).map(m => m.id) })) }
  function deselectAll() { setForm(f => ({ ...f, attendees: [] })) }

  async function submit(e) {
    e.preventDefault()
    if (!form.title || !form.date) return
    setSaving(true)
    try {
      const absentees = (members || [])
        .filter(m => !form.attendees.includes(m.id))
        .map(m => m.id)
      await apiFetch('/api/meetings', {
        method: 'POST',
        body: JSON.stringify({
          id: uid(),
          title: form.title, date: form.date,
          time: form.time || null, venue: form.venue || null,
          tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
          attendees: form.attendees, absentees,
        }),
      })
      setForm({ title:'', date:'', time:'', venue:'', attendees:[], tags:'' })
      setShowForm(false)
      reload()
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteMeeting(id) {
    if (!confirm('Delete this meeting record?')) return
    await apiFetch(`/api/meetings/${id}`, { method: 'DELETE' })
    reload()
  }

  const avgRate = meetings?.length
    ? Math.round(meetings.reduce((s, m) => s + (m.attendees?.length || 0) / (members?.length || 1) * 100, 0) / meetings.length)
    : 0

  const yearGroups = YEARS
    .map(y => ({ label: y, list: (members || []).filter(m => m.year === y) }))
    .filter(g => g.list.length > 0)

  return (
    <div className={`fade-up ${styles.page}`}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.pageTitle}>Attendance</h1>
          <p className={styles.pageSub}>
            {!meetings ? 'Loading…'
              : meetings.length === 0 ? 'No meetings recorded yet'
              : `Avg. rate: ${avgRate}% across ${meetings.length} meeting${meetings.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        {canRecord && (
          <button className="btn btn-dark btn-sm" onClick={() => setShowForm(v => !v)}>
            <Plus size={14} /> Record meeting
          </button>
        )}
        {!canRecord && user && (
          <span className="chip chip-default" style={{ fontSize:'0.72rem' }}>View only</span>
        )}
      </div>

      {/* Form */}
      {showForm && canRecord && (
        <form className={`${styles.formCard} fade-up`} onSubmit={submit}>
          <div className={styles.formTitle}>New meeting record</div>
          <div className={styles.formGrid}>
            <div className={styles.fg}>
              <label className="label">Title *</label>
              <input className="input" value={form.title} required
                onChange={e => setForm(f=>({...f,title:e.target.value}))}
                placeholder="e.g. General Body Meeting" />
            </div>
            <div className={styles.fg}>
              <label className="label">Date *</label>
              <input type="date" className="input" value={form.date} required
                onChange={e => setForm(f=>({...f,date:e.target.value}))} />
            </div>
            <div className={styles.fg}>
              <label className="label">Time</label>
              <input type="time" className="input" value={form.time}
                onChange={e => setForm(f=>({...f,time:e.target.value}))} />
            </div>
            <div className={styles.fg}>
              <label className="label">Venue</label>
              <input className="input" value={form.venue}
                onChange={e => setForm(f=>({...f,venue:e.target.value}))}
                placeholder="e.g. Seminar Hall A, CIT" />
            </div>
            <div className={`${styles.fg} ${styles.span2}`}>
              <label className="label">Tags</label>
              <input className="input" value={form.tags}
                onChange={e => setForm(f=>({...f,tags:e.target.value}))}
                placeholder="e.g. GBM, Planning, Event" />
            </div>
          </div>

          <div className={styles.attendSect}>
            <div className={styles.attendHeader}>
              <label className="label" style={{margin:0}}>
                Attendance — <span style={{color:'var(--ink-3)',fontWeight:400}}>{form.attendees.length} selected</span>
              </label>
              <div style={{display:'flex',gap:4}}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={selectAll}><CheckCheck size={12}/> All</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={deselectAll}><X size={12}/> None</button>
              </div>
            </div>

            {yearGroups.map(({label,list}) => (
              <div key={label} className={styles.yearBlock}>
                <div className={styles.yearBlockLabel}>{label}</div>
                <div className={styles.attendGrid}>
                  {list.map(m => {
                    const on = form.attendees.includes(m.id)
                    return (
                      <button type="button" key={m.id}
                        className={`${styles.chip} ${on ? styles.chipOn : ''}`}
                        onClick={() => toggleAttendee(m.id)}>
                        <div className={styles.chipAv}>{m.initials}</div>
                        <span className={styles.chipName}>{m.name.split(' ')[0]}</span>
                        {on ? <Check size={10}/> : <X size={10} style={{opacity:0.3}}/>}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.formFoot}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-dark btn-sm" disabled={saving}>
              {saving ? 'Saving…' : <><Plus size={13}/> Save meeting</>}
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className={styles.search}>
        <Search size={14} color="var(--ink-3)"/>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or venue…"/>
      </div>

      {/* List */}
      <div className={styles.list}>
        {(mtLoad || mLoad) && <div className={styles.loading}>Loading meetings…</div>}
        {!mtLoad && meetings?.length === 0 && (
          <div className={styles.emptyFull}>
            <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.3" style={{opacity:0.25}}>
              <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>
            </svg>
            <p className={styles.emptyTitle}>No meetings yet</p>
            <p className={styles.emptySub}>{canRecord ? 'Click "Record meeting" to add the first one.' : 'Meetings will appear here once recorded.'}</p>
          </div>
        )}
        {!mtLoad && filtered.length === 0 && meetings?.length > 0 && (
          <div className={styles.empty}>No meetings match your search.</div>
        )}

        {filtered.map(mt => {
          const attendees = mt.attendees || []
          const absentees = mt.absentees || []
          const rate = members?.length ? Math.round(attendees.length / members.length * 100) : 0
          const open = expanded === mt.id
          const rateClass = rate >= 75 ? styles.rateHigh : rate >= 50 ? styles.rateMid : styles.rateLow

          return (
            <div key={mt.id} className={styles.mCard}>
              <div className={styles.mHead} onClick={() => setExpanded(open ? null : mt.id)}>
                <div className={styles.mDateBox}>
                  <div className={styles.mDay}>{new Date(mt.date).getUTCDate()}</div>
                  <div className={styles.mMon}>{new Date(mt.date).toLocaleDateString('en-GB',{month:'short'})}</div>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div className={styles.mTitle}>{mt.title}</div>
                  <div className={styles.mMeta}>{[mt.time,mt.venue].filter(Boolean).join(' · ')}</div>
                  {mt.tags?.length > 0 && (
                    <div className={styles.mChips}>
                      {mt.tags.map(t => <span key={t} className="chip chip-default">{t}</span>)}
                    </div>
                  )}
                </div>
                <div className={styles.mRight}>
                  <span className={`${styles.mRate} ${rateClass}`}>{rate}%</span>
                  {canRecord && (
                    <button className={styles.mDel} onClick={e=>{e.stopPropagation();deleteMeeting(mt.id)}}>
                      <Trash2 size={12}/>
                    </button>
                  )}
                  {open ? <ChevronUp size={16} color="var(--ink-3)"/> : <ChevronDown size={16} color="var(--ink-3)"/>}
                </div>
              </div>

              {open && (
                <div className={`${styles.mBody} fade-in`}>
                  <div className={styles.mGrid}>
                    <div>
                      <div className={styles.mBodyLabel}><Check size={11}/> Present — {attendees.length}</div>
                      {attendees.map(id => {
                        const m = members?.find(x => x.id === id)
                        return (
                          <div key={id} className={styles.mRow}>
                            <div className={styles.mAv}>{m?.initials}</div>
                            <div>
                              <div className={styles.mName}>{m?.name}</div>
                              <div className={styles.mProg}>{m?.department}</div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    {absentees.length > 0 && (
                      <div>
                        <div className={styles.mBodyLabel}><X size={11}/> Absent — {absentees.length}</div>
                        {absentees.map(id => {
                          const m = members?.find(x => x.id === id)
                          return (
                            <div key={id} className={styles.mRow}>
                              <div className={`${styles.mAv} ${styles.mAvAbsent}`}>{m?.initials}</div>
                              <div>
                                <div className={styles.mName} style={{color:'var(--ink-3)'}}>{m?.name}</div>
                                <div className={styles.mProg}>{m?.department}</div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                  <div style={{marginTop:16}}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.73rem',color:'var(--ink-3)',marginBottom:6}}>
                      <span>Attendance rate</span><span>{rate}%</span>
                    </div>
                    <div style={{height:5,background:'var(--bg)',borderRadius:99,overflow:'hidden'}}>
                      <div style={{height:'100%',borderRadius:99,width:`${rate}%`,background:rate>=75?'var(--green)':rate>=50?'#f59e0b':'var(--red)',transition:'width 0.6s ease'}}/>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
