'use client'
import { useState } from 'react'
import { Plus, X, Calendar } from 'lucide-react'
import { useData, apiFetch } from '@/lib/useData'
import styles from './page.module.css'

const COLS = [
  { id:'todo',       label:'To Do',       color:'#94a3b8' },
  { id:'inprogress', label:'In Progress', color:'#3b82f6' },
  { id:'review',     label:'Review',      color:'#f59e0b' },
  { id:'done',       label:'Done',        color:'#22c55e' },
]
const PRIO = { low:'#22c55e', medium:'#f59e0b', high:'#ef4444' }

function uid() { return 't_' + Date.now() }

export default function Kanban() {
  const { data: tasks,   loading: tLoad, reload: reloadTasks }   = useData('/api/tasks')
  const { data: members, loading: mLoad } = useData('/api/members')

  const [modal,   setModal]   = useState(false)
  const [initCol, setInitCol] = useState('todo')
  const [saving,  setSaving]  = useState(false)
  const [form, setForm] = useState({ title:'', description:'', assignee_id:'', priority:'medium', due_date:'', tags:'' })

  function openModal(col) { setInitCol(col); setModal(true) }

  async function submit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    try {
      await apiFetch('/api/tasks', {
        method:'POST',
        body: JSON.stringify({
          id: uid(), title: form.title.trim(),
          description: form.description || null,
          column: initCol,
          assignee_id: form.assignee_id || null,
          priority: form.priority,
          due_date: form.due_date || null,
          tags: form.tags ? form.tags.split(',').map(t=>t.trim()).filter(Boolean) : [],
        }),
      })
      setForm({ title:'', description:'', assignee_id:'', priority:'medium', due_date:'', tags:'' })
      setModal(false)
      reloadTasks()
    } catch(e) { alert(e.message) }
    finally { setSaving(false) }
  }

  async function moveTask(id, column) {
    await apiFetch(`/api/tasks/${id}`, { method:'PATCH', body: JSON.stringify({ column }) })
    reloadTasks()
  }

  async function deleteTask(id) {
    if (!confirm('Delete this task?')) return
    await apiFetch(`/api/tasks/${id}`, { method:'DELETE' })
    reloadTasks()
  }

  const active = tasks?.filter(t=>t.column!=='done').length ?? 0
  const done   = tasks?.filter(t=>t.column==='done').length  ?? 0

  return (
    <div className={`fade-up ${styles.page}`}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.pageTitle}>Kanban Board</h1>
          <p className={styles.pageSub}>{tLoad?'Loading…':`${active} active · ${done} done`}</p>
        </div>
        <button className="btn btn-dark btn-sm" onClick={()=>openModal('todo')}>
          <Plus size={14}/> Add task
        </button>
      </div>

      {/* Modal */}
      {modal && (
        <div className={styles.overlay} onClick={()=>setModal(false)}>
          <div className={styles.modal} onClick={e=>e.stopPropagation()}>
            <div className={styles.mHead}>
              <h3>New task</h3>
              <button className="btn btn-ghost btn-sm" onClick={()=>setModal(false)}><X size={15}/></button>
            </div>
            <form className={styles.mBody} onSubmit={submit}>
              <div className={styles.fg}>
                <label className="label">Title *</label>
                <input className="input" required value={form.title}
                  onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="Task title"/>
              </div>
              <div className={styles.fg}>
                <label className="label">Description</label>
                <textarea className="input" rows={2} value={form.description}
                  onChange={e=>setForm(f=>({...f,description:e.target.value}))}
                  style={{resize:'none'}} placeholder="Optional"/>
              </div>
              <div className={styles.fRow}>
                <div className={styles.fg}>
                  <label className="label">Assign to</label>
                  <select className="input" value={form.assignee_id} onChange={e=>setForm(f=>({...f,assignee_id:e.target.value}))}>
                    <option value="">Unassigned</option>
                    {(members||[]).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div className={styles.fg}>
                  <label className="label">Priority</label>
                  <select className="input" value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className={styles.fRow}>
                <div className={styles.fg}>
                  <label className="label">Due date</label>
                  <input type="date" className="input" value={form.due_date} onChange={e=>setForm(f=>({...f,due_date:e.target.value}))}/>
                </div>
                <div className={styles.fg}>
                  <label className="label">Column</label>
                  <select className="input" value={initCol} onChange={e=>setInitCol(e.target.value)}>
                    {COLS.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
              </div>
              <div className={styles.fg}>
                <label className="label">Tags</label>
                <input className="input" value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value}))} placeholder="Design, Event …"/>
              </div>
              <div className={styles.mFoot}>
                <button type="button" className="btn btn-outline btn-sm" onClick={()=>setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-dark btn-sm" disabled={saving}>
                  {saving?'Saving…':<><Plus size={13}/> Add task</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Board */}
      <div className={styles.board}>
        {!tLoad && tasks?.length === 0 && (
          <div className={styles.boardEmpty}>
            <p className={styles.beTitle}>No tasks yet</p>
            <p className={styles.beSub}>Click "Add task" to create the first one.</p>
          </div>
        )}
        {COLS.map(col => {
          const colTasks = (tasks||[]).filter(t=>t.column===col.id)
          return (
            <div key={col.id} className={styles.col}>
              <div className={styles.colHead}>
                <div className={styles.colDot} style={{background:col.color}}/>
                <span className={styles.colTitle}>{col.label}</span>
                <span className={styles.colCount}>{colTasks.length}</span>
                <button className={styles.colAdd} onClick={()=>openModal(col.id)}><Plus size={12}/></button>
              </div>
              <div className={styles.colBody}>
                {colTasks.length===0 && <div className={styles.colEmpty}>No tasks</div>}
                {colTasks.map(t => {
                  const assignee = (members||[]).find(m=>m.id===t.assignee_id)
                  const od = t.column!=='done' && t.due_date && new Date(t.due_date)<new Date()
                  return (
                    <div key={t.id} className={styles.taskCard}>
                      <div className={styles.tTop}>
                        <div className={styles.tPrio} style={{background:PRIO[t.priority]}}/>
                        <div className={styles.tTitle}>{t.title}</div>
                        <button className={styles.tDel} onClick={()=>deleteTask(t.id)}><X size={11}/></button>
                      </div>
                      {t.description && <div className={styles.tDesc}>{t.description}</div>}
                      {(t.tags||[]).length>0 && (
                        <div className={styles.tTags}>
                          {t.tags.map(tag=><span key={tag} className="chip chip-default" style={{fontSize:'0.62rem'}}>{tag}</span>)}
                        </div>
                      )}
                      <div className={styles.tFoot}>
                        {assignee && <div className={styles.tAv} title={assignee.name}>{assignee.initials}</div>}
                        {t.due_date && (
                          <span className={`${styles.tDue} ${od?styles.tDueOd:''}`}>
                            <Calendar size={9}/>
                            {new Date(t.due_date).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
                          </span>
                        )}
                        <select className={styles.tMove} value={t.column} onChange={e=>moveTask(t.id,e.target.value)}>
                          {COLS.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}
                        </select>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
