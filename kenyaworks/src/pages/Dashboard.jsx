import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 1) return 'Just now'
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return d < 7 ? `${d}d ago` : `${Math.floor(d/7)}w ago`
}

export default function Dashboard() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('overview')
  const [jobs, setJobs] = useState([])
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [profileForm, setProfileForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  useEffect(() => {
    if (user) { fetchData(); setProfileForm(profile || {}) }
  }, [user, profile])

  async function fetchData() {
    setLoading(true)
    try {
      const [jobsRes, propsRes] = await Promise.all([
        supabase.from('jobs').select('*').eq('client_id', user.id).order('created_at', { ascending: false }),
        supabase.from('applications').select('*, jobs(title, pay_min, pay_max, pay_type)').eq('worker_id', user.id).order('created_at', { ascending: false })
      ])
      setJobs(jobsRes.data || [])
      setProposals(propsRes.data || [])
    } catch {}
    setLoading(false)
  }

  async function saveProfile() {
    setSaving(true)
    setSaveMsg('')
    try {
      const { error } = await supabase.from('profiles').update({
        full_name: profileForm.full_name,
        role: profileForm.role,
        bio: profileForm.bio,
        county: profileForm.county,
        phone: profileForm.phone,
        hourly_rate: parseFloat(profileForm.hourly_rate) || null,
        skills: profileForm.skills,
        worker_type: profileForm.worker_type,
        is_worker: true,
        availability: profileForm.availability,
      }).eq('id', user.id)
      if (error) throw error
      setSaveMsg('Profile saved!')
      setEditMode(false)
    } catch (err) {
      setSaveMsg('Error saving: ' + err.message)
    }
    setSaving(false)
  }

  async function closeJob(jobId) {
    await supabase.from('jobs').update({ status: 'closed' }).eq('id', jobId)
    fetchData()
  }

  async function deleteJob(jobId) {
    if (!confirm('Delete this job? This cannot be undone.')) return
    await supabase.from('jobs').delete().eq('id', jobId)
    fetchData()
  }

  const initials = profile?.full_name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || '?'
  const COUNTIES = ['Nairobi','Mombasa','Kisumu','Nakuru','Eldoret','Thika','Machakos','Nyeri','Meru','Kisii','Kakamega']
  const setF = (k, v) => setProfileForm(f => ({ ...f, [k]: v }))

  const TABS = [
    { key: 'overview', label: '📊 Overview' },
    { key: 'jobs', label: '📋 My jobs' },
    { key: 'proposals', label: '📬 My proposals' },
    { key: 'profile', label: '👤 Profile' },
  ]

  return (
    <div className="page-wide">
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 28, alignItems: 'start' }}>
        {/* Sidebar */}
        <div>
          <div style={{ border: '0.5px solid var(--border)', borderRadius: 14, padding: '20px', marginBottom: 14, textAlign: 'center' }}>
            <div className="avatar avatar-lg" style={{ background: '#E1F5EE', color: 'var(--green)', margin: '0 auto 12px', fontSize: 22 }}>{initials}</div>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>{profile?.full_name || 'Your Name'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 6 }}>{profile?.role || 'No role set'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>📍 {profile?.county || 'Kenya'}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                padding: '10px 14px', borderRadius: 8, border: 'none', textAlign: 'left',
                background: tab === t.key ? 'var(--green-light)' : 'none',
                color: tab === t.key ? 'var(--green-dark)' : 'var(--text-2)',
                fontWeight: tab === t.key ? 600 : 400, fontSize: 14, cursor: 'pointer'
              }}>{t.label}</button>
            ))}
            <hr style={{ border: 'none', borderTop: '0.5px solid var(--border)', margin: '8px 0' }} />
            <Link to="/post-job" className="btn btn-primary btn-sm" style={{ justifyContent: 'center' }}>+ Post a job</Link>
            <button onClick={() => { signOut(); navigate('/') }}
              style={{ padding: '10px 14px', borderRadius: 8, border: 'none', textAlign: 'left', background: 'none', color: '#A32D2D', fontSize: 14, cursor: 'pointer', marginTop: 4 }}>
              Sign out
            </button>
          </div>
        </div>

        {/* Main content */}
        <div>
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div>
              <h1 style={{ fontSize: 24, marginBottom: 6 }}>Welcome back, {profile?.full_name?.split(' ')[0] || 'there'} 👋</h1>
              <p style={{ color: 'var(--text-2)', marginBottom: 28 }}>Here's what's happening with your KenyaWorks account</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 28 }}>
                {[
                  { label: 'Jobs posted', value: jobs.length, icon: '📋', color: '#E6F1FB' },
                  { label: 'Proposals sent', value: proposals.length, icon: '📬', color: 'var(--green-light)' },
                  { label: 'Active jobs', value: jobs.filter(j => j.status === 'open').length, icon: '🟢', color: 'var(--amber-light)' },
                ].map(card => (
                  <div key={card.label} style={{ background: card.color, border: '0.5px solid var(--border)', borderRadius: 14, padding: '20px' }}>
                    <div style={{ fontSize: 24, marginBottom: 8 }}>{card.icon}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Fraunces, serif', marginBottom: 4 }}>{card.value}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-2)' }}>{card.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div>
                  <h2 style={{ fontSize: 17, marginBottom: 14 }}>Recent jobs</h2>
                  {jobs.slice(0, 3).length === 0 ? (
                    <div style={{ border: '0.5px dashed var(--border)', borderRadius: 10, padding: '28px', textAlign: 'center' }}>
                      <p style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 12 }}>No jobs posted yet</p>
                      <Link to="/post-job" className="btn btn-primary btn-sm">Post your first job</Link>
                    </div>
                  ) : jobs.slice(0, 3).map(j => (
                    <div key={j.id} className="card" style={{ marginBottom: 10, padding: '14px' }}>
                      <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{j.title}</div>
                      <div style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--text-3)' }}>
                        <span className={`pill ${j.status === 'open' ? 'pill-open' : 'pill-closed'}`} style={{ fontSize: 11 }}>{j.status}</span>
                        <span>{j.proposals || 0} proposals</span>
                        <span>{timeAgo(j.created_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  <h2 style={{ fontSize: 17, marginBottom: 14 }}>Recent proposals</h2>
                  {proposals.slice(0, 3).length === 0 ? (
                    <div style={{ border: '0.5px dashed var(--border)', borderRadius: 10, padding: '28px', textAlign: 'center' }}>
                      <p style={{ color: 'var(--text-2)', fontSize: 14, marginBottom: 12 }}>No proposals sent yet</p>
                      <Link to="/jobs" className="btn btn-outline btn-sm">Browse jobs</Link>
                    </div>
                  ) : proposals.slice(0, 3).map(p => (
                    <div key={p.id} className="card" style={{ marginBottom: 10, padding: '14px' }}>
                      <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{p.jobs?.title || 'Job'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
                        <span className={`pill ${p.status === 'accepted' ? 'pill-open' : p.status === 'rejected' ? 'pill-closed' : 'pill-fundi'}`} style={{ fontSize: 11 }}>
                          {p.status}
                        </span>
                        {p.proposed_rate && <span style={{ marginLeft: 8 }}>KES {p.proposed_rate.toLocaleString()}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MY JOBS */}
          {tab === 'jobs' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h1 style={{ fontSize: 24 }}>My posted jobs</h1>
                <Link to="/post-job" className="btn btn-primary">+ Post a job</Link>
              </div>
              {loading ? <div className="spinner" /> :
                jobs.length === 0 ? (
                  <div className="empty-state">
                    <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
                    <h3>No jobs posted yet</h3>
                    <p>Post your first job and get proposals from workers across Kenya</p>
                    <Link to="/post-job" className="btn btn-primary" style={{ marginTop: 20 }}>Post a job</Link>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {jobs.map(j => (
                      <div key={j.id} className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                              <span className={`pill ${j.status === 'open' ? 'pill-open' : 'pill-closed'}`}>{j.status === 'open' ? '🟢 Open' : '🔴 Closed'}</span>
                              <span className="tag">{j.category}</span>
                              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{timeAgo(j.created_at)}</span>
                            </div>
                            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 6 }}>{j.title}</div>
                            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>
                              👥 {j.proposals || 0} proposals · 📍 {j.county} · 💰 KES {(j.pay_min || 0).toLocaleString()}{j.pay_max && j.pay_max !== j.pay_min ? `–${j.pay_max.toLocaleString()}` : ''}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 8, flexShrink: 0, marginLeft: 16 }}>
                            {j.status === 'open' && (
                              <button onClick={() => closeJob(j.id)} className="btn btn-outline btn-sm">Close</button>
                            )}
                            <button onClick={() => deleteJob(j.id)} style={{ padding: '7px 14px', borderRadius: 8, background: '#FCEBEB', color: '#A32D2D', border: 'none', fontSize: 13, cursor: 'pointer' }}>Delete</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              }
            </div>
          )}

          {/* MY PROPOSALS */}
          {tab === 'proposals' && (
            <div>
              <h1 style={{ fontSize: 24, marginBottom: 24 }}>My proposals</h1>
              {loading ? <div className="spinner" /> :
                proposals.length === 0 ? (
                  <div className="empty-state">
                    <div style={{ fontSize: 48, marginBottom: 16 }}>📬</div>
                    <h3>No proposals sent yet</h3>
                    <p>Browse jobs and send your first proposal</p>
                    <Link to="/jobs" className="btn btn-primary" style={{ marginTop: 20 }}>Browse jobs</Link>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {proposals.map(p => (
                      <div key={p.id} className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6 }}>{p.jobs?.title || 'Job'}</div>
                            <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                              <span className={`pill ${p.status === 'accepted' ? 'pill-open' : p.status === 'rejected' ? 'pill-closed' : 'pill-fundi'}`}>
                                {p.status === 'accepted' ? '✅ Accepted' : p.status === 'rejected' ? '❌ Rejected' : '⏳ Pending'}
                              </span>
                              {p.proposed_rate && <span className="tag">KES {p.proposed_rate.toLocaleString()}/hr</span>}
                            </div>
                            <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>
                              {p.cover_letter?.slice(0, 120)}{p.cover_letter?.length > 120 ? '…' : ''}
                            </p>
                          </div>
                          <Link to={`/jobs/${p.job_id}`} className="btn btn-outline btn-sm" style={{ marginLeft: 16, flexShrink: 0 }}>View job</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              }
            </div>
          )}

          {/* PROFILE EDIT */}
          {tab === 'profile' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h1 style={{ fontSize: 24 }}>My profile</h1>
                <button onClick={() => editMode ? saveProfile() : setEditMode(true)} className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editMode ? '✅ Save changes' : '✏️ Edit profile'}
                </button>
              </div>
              {saveMsg && <div className={`alert ${saveMsg.includes('Error') ? 'alert-error' : 'alert-success'}`}>{saveMsg}</div>}

              <div style={{ border: '0.5px solid var(--border)', borderRadius: 14, padding: '28px' }}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full name</label>
                    <input value={profileForm.full_name || ''} onChange={e => setF('full_name', e.target.value)} disabled={!editMode} />
                  </div>
                  <div className="form-group">
                    <label>Role / title</label>
                    <input value={profileForm.role || ''} onChange={e => setF('role', e.target.value)} placeholder="e.g. Plumber, UI Designer, House cleaner" disabled={!editMode} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Bio</label>
                  <textarea value={profileForm.bio || ''} onChange={e => setF('bio', e.target.value)} rows={4} placeholder="Tell clients about yourself, your experience, and what makes you great..." disabled={!editMode} style={{ resize: 'vertical' }} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>County</label>
                    <select value={profileForm.county || ''} onChange={e => setF('county', e.target.value)} disabled={!editMode}>
                      <option value="">Select county…</option>
                      {COUNTIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input value={profileForm.phone || ''} onChange={e => setF('phone', e.target.value)} placeholder="+254 7xx xxx xxx" disabled={!editMode} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Worker type</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {[['pro','Professional 💼'],['fundi','Fundi 🔧']].map(([val, label]) => (
                        <button key={val} type="button" onClick={() => editMode && setF('worker_type', val)}
                          style={{
                            flex: 1, padding: '10px', borderRadius: 10, border: '0.5px solid',
                            borderColor: profileForm.worker_type === val ? 'var(--green)' : 'var(--border-2)',
                            background: profileForm.worker_type === val ? 'var(--green-light)' : 'var(--bg)',
                            color: profileForm.worker_type === val ? 'var(--green-dark)' : 'var(--text-2)',
                            fontSize: 13, fontWeight: profileForm.worker_type === val ? 600 : 400,
                            cursor: editMode ? 'pointer' : 'default', opacity: editMode ? 1 : 0.7
                          }}>{label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Hourly rate (KES)</label>
                    <input type="number" value={profileForm.hourly_rate || ''} onChange={e => setF('hourly_rate', e.target.value)} placeholder="e.g. 1500" disabled={!editMode} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Skills (comma separated)</label>
                  <input value={Array.isArray(profileForm.skills) ? profileForm.skills.join(', ') : (profileForm.skills || '')}
                    onChange={e => setF('skills', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                    placeholder="e.g. React, Node.js, M-Pesa" disabled={!editMode} />
                </div>
                <div className="form-group">
                  <label>Availability</label>
                  <select value={profileForm.availability || 'Available now'} onChange={e => setF('availability', e.target.value)} disabled={!editMode}>
                    <option>Available now</option>
                    <option>Available part-time</option>
                    <option>Not available</option>
                  </select>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <Link to={`/workers/${user?.id}`} className="btn btn-outline">👁 View public profile →</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
