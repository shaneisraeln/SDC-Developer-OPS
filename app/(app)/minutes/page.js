'use client'
import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { Plus, Edit3, Save, X, ChevronDown, ChevronUp, FileText } from 'lucide-react'
import { useData, apiFetch } from '@/lib/useData'
import styles from './page.module.css'

const CAN_EDIT = [
  'Sham Sundar Senthil Kumar','Mrithula','Amirdha Varshini',
  'Hariharan M','Kavin Karthivk S','Mrudula','Asmitha',
  'Hariharan Vijayan','Vishanth K','Pranesh',
]

export default function Minutes() {
  const { user } = useUser()
  const { data: meetings, loading, reload } = useData('/api/meetings')

  const [expanded, setExpanded] = useState(null)
  const [editing,  setEditing]  = useState(null)
  const [draft,    setDraft]    = useState('')
  const [saving,   setSaving]   = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState({ meetingId:'', content:'' })

  const clerkName = [user?.firstName, user?.lastName].filter(Boolean).join(' ')
  const canEdit = CAN_EDIT.some(n =>
    n.toLowerCase().includes((user?.firstName||'').toLowerCase()) ||
    clerkName.toLowerCase() === n.toLowerCase()
  )

  const withMinutes = meetings?.filter(m => m.minutes).length ?? 0

  function startEdit(mt) {
    setEditing(mt.id); setDraft(mt.minutes||''); setExpanded(mt.id)
  }
  function cancelEdit() { setEditing(null); setDraft('') }

  async function saveEdit(mt) {
    setSaving(true)
    try {
      await apiFetch(`/api/meetings/${mt.id}`, { method:'PATCH', body: JSON.stringify({ minutes: draft.trim() }) })
      reload()
      setEditing(null)
    } catch(e) { alert(e.message) }
    finally { setSaving(false) }
  }

  async function submitForm(e) {
    e.preventDefault()
    if (!form.meetingId || !form.content.trim()) return
    setSaving(true)
    try {
      await apiFetch(`/api/meetings/${form.meetingId}`, { method:'PATCH', body: JSON.stringify({ minutes: form.content.trim() }) })
      reload(); setForm({ meetingId:'', content:'' }); setShowForm(false)
    } catch(e) { alert(e.message) }
    finally { setSaving(false) }
  }

  return (
    <div className={`fade-up ${styles.page}`}>
      <div className={styles.topRow}>
        <div>
          <h1 className={styles.pageTitle}>Meeting Minutes</h1>
          <p className={styles.pageSub}>
            {loading ? 'Loading…'
              : meetings?.length === 0 ? 'No meetings recorded yet'
              : `${withMinutes} of ${meetings.length} meeting${meetings.length!==1?'s':''} have minutes`}
          </p>
        </div>
        {canEdit && meetings?.length > 0 && (
          <button className="btn btn-dark btn-sm" onClick={() => setShowForm(v=>!v)}>
            <Plus size={14}/> Add minutes
          </button>
        )}
      </div>

      {showForm && canEdit && (
        <form className={`${styles.formCard} fade-up`} onSubmit={submitForm}>
          <div className={styles.formTitle}>Add minutes to a meeting</div>
          <div className={styles.fg}>
            <label className="label">Select meeting</label>
            <select className="input" required value={form.meetingId} onChange={e=>setForm(f=>({...f,meetingId:e.target.value}))}>
              <option value="">— Choose —</option>
              {meetings?.map(m=>(
                <option key={m.id} value={m.id}>
                  {m.title} — {new Date(m.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
                  {m.minutes?' ✓':''}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.fg} style={{marginTop:12}}>
            <label className="label">Minutes</label>
            <textarea className="input" rows={6} required value={form.content}
              onChange={e=>setForm(f=>({...f,content:e.target.value}))}
              placeholder="Write the meeting minutes here…" style={{resize:'vertical'}}/>
          </div>
          <div className={styles.fFoot}>
            <button type="button" className="btn btn-outline btn-sm" onClick={()=>setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-dark btn-sm" disabled={saving}>
              {saving?'Saving…':<><Save size={13}/> Save minutes</>}
            </button>
          </div>
        </form>
      )}

      {!loading && meetings?.length === 0 && (
        <div className={styles.emptyFull}>
          <FileText size={32} strokeWidth={1.2} style={{opacity:0.25}}/>
          <p className={styles.emptyTitle}>No meetings recorded yet</p>
          <p className={styles.emptySub}>Add a meeting via Attendance first, then come back to write minutes.</p>
        </div>
      )}

      <div className={styles.list}>
        {meetings?.map(mt => {
          const open   = expanded === mt.id
          const isEdit = editing  === mt.id
          const d = new Date(mt.date)
          return (
            <div key={mt.id} className={`${styles.card} ${open?styles.cardOpen:''}`}>
              <div className={styles.cardHead} onClick={()=>!isEdit&&setExpanded(open?null:mt.id)}>
                <div className={styles.cDate}>
                  <div className={styles.cDay}>{d.getUTCDate()}</div>
                  <div className={styles.cMon}>{d.toLocaleDateString('en-GB',{month:'short'})}</div>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div className={styles.cTitle}>{mt.title}</div>
                  <div className={styles.cSub}>{[mt.time,mt.venue].filter(Boolean).join(' · ')}</div>
                  <div className={styles.cChips}>
                    {(mt.tags||[]).map(t=><span key={t} className="chip chip-default">{t}</span>)}
                    {mt.minutes
                      ? <span className="chip chip-green">Has minutes</span>
                      : <span className="chip chip-red">No minutes</span>}
                  </div>
                </div>
                <div className={styles.cActions} onClick={e=>e.stopPropagation()}>
                  {canEdit && (
                    <button className="btn btn-outline btn-sm"
                      onClick={()=>isEdit?cancelEdit():startEdit(mt)}>
                      {isEdit?<><X size={12}/> Cancel</>:<><Edit3 size={12}/> Edit</>}
                    </button>
                  )}
                  <button className={styles.chevron} onClick={()=>!isEdit&&setExpanded(open?null:mt.id)}>
                    {open?<ChevronUp size={16}/>:<ChevronDown size={16}/>}
                  </button>
                </div>
              </div>

              {open && (
                <div className={`${styles.cardBody} fade-in`}>
                  {isEdit ? (
                    <>
                      <textarea className="input" rows={8} autoFocus value={draft}
                        onChange={e=>setDraft(e.target.value)}
                        placeholder="Write minutes here…" style={{resize:'vertical'}}/>
                      <div className={styles.editFoot}>
                        <button className="btn btn-outline btn-sm" onClick={cancelEdit}><X size={12}/> Cancel</button>
                        <button className="btn btn-dark btn-sm" disabled={saving} onClick={()=>saveEdit(mt)}>
                          {saving?'Saving…':<><Save size={12}/> Save</>}
                        </button>
                      </div>
                    </>
                  ) : mt.minutes ? (
                    <p className={styles.minutesText}>{mt.minutes}</p>
                  ) : (
                    <p className={styles.minutesEmpty}>No minutes recorded.{canEdit?' Click Edit to add them.':''}</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
