'use client'
import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import {
  Plus, X, Trash2, Edit3, Search, UserCheck, Users,
  Lightbulb, Rocket, Flag, CheckCircle2, Github, Check
} from 'lucide-react'
import { useData, apiFetch } from '@/lib/useData'
import { ATTENDANCE_MARKERS } from '@/lib/membersData'
import styles from './page.module.css'

const STATUSES = [
  { id:'idea',           label:'Idea',           color:'#94a3b8' },
  { id:'planning',       label:'Planning',       color:'#3b82f6' },
  { id:'in-development', label:'In Development',  color:'#f59e0b' },
  { id:'testing',        label:'Testing',        color:'#8b5cf6' },
  { id:'completed',      label:'Completed',      color:'#22c55e' },
  { id:'on-hold',        label:'On Hold',        color:'#ef4444' },
]
const statusCfg = id => STATUSES.find(s => s.id === id) || STATUSES[0]

const EMPTY = {
  name:'', description:'', mentor_id:'', member_ids:[], status:'idea',
  idea_date:'', start_date:'', target_date:'', completed_date:'',
  tech_stack:'', repo_url:'', progress:0,
}

function toInput(d) { return d ? new Date(d).toISOString().slice(0, 10) : '' }
function fmt(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })
}

export default function Projects() {
  const { user } = useUser()
  const { data: projects, loading, reload } = useData('/api/projects')
  const { data: members } = useData('/api/members')

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [modal, setModal]   = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm]     = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const clerkName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
  const canEdit = ATTENDANCE_MARKERS.some(n =>
    n.toLowerCase().includes((user?.firstName || '').toLowerCase()) ||
    clerkName.toLowerCase() === n.toLowerCase()
  )

  const mem = id => (members || []).find(m => m.id === id)

  function openNew() { setEditId(null); setForm(EMPTY); setModal(true) }
  function openEdit(p) {
    setEditId(p.id)
    setForm({
      name:p.name, description:p.description || '', mentor_id:p.mentor_id || '',
      member_ids:p.member_ids || [], status:p.status,
      idea_date:toInput(p.idea_date), start_date:toInput(p.start_date),
      target_date:toInput(p.target_date), completed_date:toInput(p.completed_date),
      tech_stack:(p.tech_stack || []).join(', '), repo_url:p.repo_url || '',
      progress:p.progress ?? 0,
    })
    setModal(true)
  }

  function toggleMember(id) {
    setForm(f => ({
      ...f,
      member_ids: f.member_ids.includes(id) ? f.member_ids.filter(x => x !== id) : [...f.member_ids, id],
    }))
  }

  async function submit(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      mentor_id: form.mentor_id || null,
      member_ids: form.member_ids,
      status: form.status,
      idea_date: form.idea_date || null,
      start_date: form.start_date || null,
      target_date: form.target_date || null,
      completed_date: form.completed_date || null,
      tech_stack: form.tech_stack ? form.tech_stack.split(',').map(t => t.trim()).filter(Boolean) : [],
      repo_url: form.repo_url.trim(),
      progress: Math.max(0, Math.min(100, Number(form.progress) || 0)),
    }
    try {
      if (editId) await apiFetch(`/api/projects/${editId}`, { method:'PATCH', body: JSON.stringify(payload) })
      else await apiFetch('/api/projects', { method:'POST', body: JSON.stringify(payload) })
      setModal(false); setForm(EMPTY); setEditId(null)
      reload()
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(id) {
    if (!confirm('Delete this project?')) return
    await apiFetch(`/api/projects/${id}`, { method:'DELETE' })
    reload()
  }

  const filtered = (projects || []).filter(p => {
    const q = search.toLowerCase()
    const matchS = p.name.toLowerCase().includes(q) ||
                   (p.description || '').toLowerCase().includes(q) ||
                   (p.tech_stack || []).some(t => t.toLowerCase().includes(q))
    const matchF = filter === 'All' || p.status === filter
    return matchS && matchF
  })

  const activeCount = (projects || []).filter(p => p.status !== 'completed').length
  const doneCount   = (projects || []).filter(p => p.status === 'completed').length

  return (
    <div className={`fade-up ${styles.page}`}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.pageTitle}>Projects</h1>
          <p className={styles.pageSub}>
            {loading ? 'Loading…' : `${projects?.length ?? 0} total · ${activeCount} active · ${doneCount} completed`}
          </p>
        </div>
        {canEdit && (
          <button className="btn btn-dark btn-sm" onClick={openNew}>
            <Plus size={14} /> New project
          </button>
        )}
      </div>

      <div className={styles.filterBar}>
        <div className={styles.search}>
          <Search size={14} color="var(--ink-3)" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects, tech…" />
        </div>
        <div className={styles.statusPills}>
          <button className={`${styles.pill} ${filter === 'All' ? styles.pillOn : ''}`} onClick={() => setFilter('All')}>All</button>
          {STATUSES.map(s => (
            <button key={s.id}
              className={`${styles.pill} ${filter === s.id ? styles.pillOn : ''}`}
              style={filter === s.id ? { background:s.color, borderColor:s.color, color:'#fff' } : {}}
              onClick={() => setFilter(s.id)}
            >{s.label}</button>
          ))}
        </div>
      </div>

      {!loading && filtered.length === 0 ? (
        <div className={styles.emptyFull}>
          <Rocket size={30} strokeWidth={1.3} />
          <p className={styles.emptyTitle}>No projects{filter !== 'All' ? ' in this stage' : ' yet'}</p>
          <p className={styles.emptySub}>{canEdit ? 'Click "New project" to add one.' : 'Projects will appear here once added.'}</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map(p => {
            const cfg = statusCfg(p.status)
            const mentor = mem(p.mentor_id)
            return (
              <div key={p.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.statusBadge} style={{ background:`${cfg.color}18`, color:cfg.color }}>
                    <span className={styles.statusDot} style={{ background:cfg.color }} />
                    {cfg.label}
                  </span>
                  {canEdit && (
                    <div className={styles.cardActions}>
                      <button className={styles.iconBtn} onClick={() => openEdit(p)} title="Edit"><Edit3 size={13} /></button>
                      <button className={styles.iconBtn} onClick={() => remove(p.id)} title="Delete"><Trash2 size={13} /></button>
                    </div>
                  )}
                </div>

                <div className={styles.cardName}>{p.name}</div>
                {p.description && <p className={styles.cardDesc}>{p.description}</p>}

                {p.tech_stack?.length > 0 && (
                  <div className={styles.tags}>
                    {p.tech_stack.map(t => <span key={t} className="chip chip-default" style={{ fontSize:'0.66rem' }}>{t}</span>)}
                  </div>
                )}

                <div className={styles.progressWrap}>
                  <div className={styles.progressLabel}><span>Progress</span><span>{p.progress ?? 0}%</span></div>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width:`${p.progress ?? 0}%`, background:cfg.color }} />
                  </div>
                </div>

                <div className={styles.timeline}>
                  <div className={styles.tItem}><Lightbulb size={12} className={styles.tIcon} /><span className={styles.tLbl}>Idea</span><span className={styles.tVal}>{fmt(p.idea_date)}</span></div>
                  <div className={styles.tItem}><Rocket size={12} className={styles.tIcon} /><span className={styles.tLbl}>Dev started</span><span className={styles.tVal}>{fmt(p.start_date)}</span></div>
                  <div className={styles.tItem}><Flag size={12} className={styles.tIcon} /><span className={styles.tLbl}>Target</span><span className={styles.tVal}>{fmt(p.target_date)}</span></div>
                  <div className={styles.tItem}><CheckCircle2 size={12} className={styles.tIcon} /><span className={styles.tLbl}>Completed</span><span className={styles.tVal}>{fmt(p.completed_date)}</span></div>
                </div>

                <div className={styles.people}>
                  <div className={styles.mentorRow}>
                    <UserCheck size={13} color="var(--ink-3)" />
                    <span className={styles.peopleLbl}>Mentor</span>
                    {mentor ? (
                      <span className={styles.mentorChip}><span className={styles.miniAv}>{mentor.initials}</span>{mentor.name}</span>
                    ) : <span className={styles.none}>Not assigned</span>}
                  </div>
                  <div className={styles.teamRow}>
                    <Users size={13} color="var(--ink-3)" />
                    <span className={styles.peopleLbl}>Team</span>
                    <div className={styles.avRow}>
                      {(p.member_ids || []).map(id => {
                        const m = mem(id)
                        return m ? <div key={id} className={styles.miniAv} title={m.name}>{m.initials}</div> : null
                      })}
                      {(!p.member_ids || p.member_ids.length === 0) && <span className={styles.none}>No members</span>}
                    </div>
                  </div>
                </div>

                {p.repo_url && (
                  <a href={p.repo_url} target="_blank" rel="noreferrer" className={styles.repoLink}><Github size={13} /> Repository</a>
                )}
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <div className={styles.overlay} onClick={() => setModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.mHead}>
              <h3>{editId ? 'Edit project' : 'New project'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(false)}><X size={15} /></button>
            </div>
            <form className={styles.mBody} onSubmit={submit}>
              <div className={styles.fGroup}>
                <label className="label">Project name *</label>
                <input className="input" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. SDC Portal" required />
              </div>
              <div className={styles.fGroup}>
                <label className="label">Description</label>
                <textarea className="input" rows={2} value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} style={{ resize:'none' }} placeholder="What is this project about?" />
              </div>

              <div className={styles.fRow}>
                <div className={styles.fGroup}>
                  <label className="label">Mentor</label>
                  <select className="input" value={form.mentor_id} onChange={e => setForm(f=>({...f,mentor_id:e.target.value}))}>
                    <option value="">— Select mentor —</option>
                    {(members || []).map(m => <option key={m.id} value={m.id}>{m.name} · {m.position}</option>)}
                  </select>
                </div>
                <div className={styles.fGroup}>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={e => setForm(f=>({...f,status:e.target.value}))}>
                    {STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </div>
              </div>

              <div className={styles.fRow}>
                <div className={styles.fGroup}><label className="label">Idea date</label><input type="date" className="input" value={form.idea_date} onChange={e => setForm(f=>({...f,idea_date:e.target.value}))} /></div>
                <div className={styles.fGroup}><label className="label">Development started</label><input type="date" className="input" value={form.start_date} onChange={e => setForm(f=>({...f,start_date:e.target.value}))} /></div>
              </div>
              <div className={styles.fRow}>
                <div className={styles.fGroup}><label className="label">Target date</label><input type="date" className="input" value={form.target_date} onChange={e => setForm(f=>({...f,target_date:e.target.value}))} /></div>
                <div className={styles.fGroup}><label className="label">Completed date</label><input type="date" className="input" value={form.completed_date} onChange={e => setForm(f=>({...f,completed_date:e.target.value}))} /></div>
              </div>

              <div className={styles.fRow}>
                <div className={styles.fGroup}><label className="label">Tech stack</label><input className="input" value={form.tech_stack} onChange={e => setForm(f=>({...f,tech_stack:e.target.value}))} placeholder="React, Node, Postgres" /></div>
                <div className={styles.fGroup}><label className="label">Progress — {form.progress}%</label><input type="range" min="0" max="100" value={form.progress} onChange={e => setForm(f=>({...f,progress:e.target.value}))} style={{ width:'100%' }} /></div>
              </div>

              <div className={styles.fGroup}>
                <label className="label">Repository URL</label>
                <input className="input" value={form.repo_url} onChange={e => setForm(f=>({...f,repo_url:e.target.value}))} placeholder="https://github.com/..." />
              </div>

              <div className={styles.fGroup}>
                <label className="label">Assign members — <span style={{ color:'var(--ink-3)', fontWeight:400 }}>{form.member_ids.length} selected</span></label>
                <div className={styles.memberPick}>
                  {(members || []).map(m => {
                    const on = form.member_ids.includes(m.id)
                    return (
                      <button type="button" key={m.id} className={`${styles.pickChip} ${on ? styles.pickOn : ''}`} onClick={() => toggleMember(m.id)}>
                        <span className={styles.miniAv}>{m.initials}</span>
                        <span className={styles.pickName}>{m.name.split(' ')[0]}</span>
                        {on && <Check size={11} />}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className={styles.mFoot}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-dark btn-sm" disabled={saving}>
                  {saving ? 'Saving…' : editId ? <><Edit3 size={13} /> Save changes</> : <><Plus size={13} /> Create project</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
