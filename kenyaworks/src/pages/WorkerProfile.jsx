import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const SAMPLE = {
  w1: { id:'w1', full_name:'Wanjiku Mwangi', role:'Full-stack developer', county:'Nairobi', worker_type:'pro', hourly_rate:3500, rating:4.9, jobs_done:34, skills:['React','Node.js','M-Pesa','PostgreSQL','TypeScript'], bio:"I'm a full-stack developer with 5+ years of experience building web and mobile applications for Kenyan startups and businesses.\n\nI specialize in React frontends and Node.js backends, and I have deep experience with M-Pesa Daraja API integrations — I've built payment flows for over 15 Kenyan businesses.\n\nI deliver clean, well-tested code and communicate clearly throughout every project.", avatar_bg:'#E1F5EE', avatar_color:'#0F6E56', phone:'+254 700 000 001', email:'wanjiku@example.com', availability:'Available now', joined:'January 2024', reviews:[{ author:'James K.', rating:5, comment:'Wanjiku delivered the M-Pesa integration in record time. Excellent communication throughout.', date:'2 weeks ago' },{ author:'Grace W.', rating:5, comment:'Very professional. Clean code and great attention to detail.', date:'1 month ago' }] },
  w2: { id:'w2', full_name:'John Muthoni', role:'Plumber & fundi', county:'Thika', worker_type:'fundi', hourly_rate:800, rating:4.8, jobs_done:61, skills:['Plumbing','Pipe fitting','Tiling','General repairs','Water tanks'], bio:"Experienced plumber with 8 years in the trade, covering Nairobi, Thika, and surrounding areas. I'm available 7 days a week for both emergency and scheduled work.\n\nI handle everything from burst pipes and blocked drains to full bathroom installations and water tank setup.", avatar_bg:'#FAEEDA', avatar_color:'#854F0B', phone:'+254 700 000 002', availability:'Available now', joined:'March 2024', reviews:[{ author:'Peter N.', rating:5, comment:'John fixed our burst pipe within 2 hours of calling. Very reliable and honest.', date:'3 days ago' },{ author:'Mary A.', rating:5, comment:'Professional, clean, and reasonably priced. Will definitely hire again.', date:'2 weeks ago' }] },
}

export default function WorkerProfile() {
  const { id } = useParams()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [worker, setWorker] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('about')

  useEffect(() => { fetchWorker() }, [id])

  async function fetchWorker() {
    setLoading(true)
    try {
      const { data } = await supabase.from('profiles').select('*').eq('id', id).single()
      if (data) setWorker(data)
      else setWorker(SAMPLE[id] || null)
    } catch {
      setWorker(SAMPLE[id] || null)
    }
    setLoading(false)
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>
  if (!worker) return (
    <div className="page" style={{ textAlign: 'center', padding: '80px 20px' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>👤</div>
      <h2>Profile not found</h2>
      <Link to="/workers" className="btn btn-primary" style={{ marginTop: 20 }}>Browse workers</Link>
    </div>
  )

  const initials = worker.full_name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || '?'
  const clr = worker.avatar_bg ? { bg: worker.avatar_bg, color: worker.avatar_color } : { bg:'#E1F5EE', color:'#0F6E56' }
  const isOwnProfile = user?.id === id

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <Link to="/workers" style={{ fontSize: 14, color: 'var(--text-2)', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 24 }}>
        ← Back to workers
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'start' }}>
        {/* Main */}
        <div>
          {/* Header card */}
          <div style={{ background: 'var(--bg-2)', border: '0.5px solid var(--border)', borderRadius: 14, padding: '28px', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
              <div className="avatar avatar-lg" style={{ background: clr.bg, color: clr.color, fontSize: 26 }}>{initials}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                  <h1 style={{ fontSize: 24, fontFamily: 'Fraunces, serif' }}>{worker.full_name}</h1>
                  <span className={`pill pill-${worker.worker_type}`}>{worker.worker_type === 'pro' ? 'Professional' : 'Fundi'}</span>
                </div>
                <div style={{ fontSize: 16, color: 'var(--text-2)', marginBottom: 8 }}>{worker.role}</div>
                <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-2)', flexWrap: 'wrap' }}>
                  <span>📍 {worker.county}</span>
                  {worker.rating && <span className="stars">⭐ {worker.rating} · {worker.jobs_done} jobs</span>}
                  {worker.availability && <span style={{ color: 'var(--green)', fontWeight: 500 }}>🟢 {worker.availability}</span>}
                </div>
              </div>
              {isOwnProfile && (
                <Link to="/dashboard" className="btn btn-outline btn-sm">Edit profile</Link>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '0.5px solid var(--border)', paddingBottom: 0 }}>
            {['about', 'reviews'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                padding: '10px 18px', border: 'none', background: 'none',
                fontSize: 14, fontWeight: 500, cursor: 'pointer',
                color: activeTab === tab ? 'var(--green)' : 'var(--text-2)',
                borderBottom: activeTab === tab ? '2px solid var(--green)' : '2px solid transparent',
                marginBottom: -1, transition: 'all 0.15s'
              }}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</button>
            ))}
          </div>

          {activeTab === 'about' && (
            <div>
              <div style={{ background: 'var(--bg)', border: '0.5px solid var(--border)', borderRadius: 14, padding: '24px', marginBottom: 16 }}>
                <h2 style={{ fontSize: 17, marginBottom: 14 }}>About</h2>
                <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>{worker.bio || 'No bio yet.'}</p>
              </div>

              {worker.skills?.length > 0 && (
                <div className="card">
                  <h2 style={{ fontSize: 17, marginBottom: 14 }}>Skills</h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {worker.skills.map(s => (
                      <span key={s} style={{
                        background: 'var(--green-light)', color: 'var(--green-dark)',
                        padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500
                      }}>{s}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(worker.reviews || []).length === 0 ? (
                <div className="empty-state"><h3>No reviews yet</h3><p>Reviews from completed jobs will appear here</p></div>
              ) : (worker.reviews || []).map((rev, i) => (
                <div key={i} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{rev.author}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{rev.date}</div>
                  </div>
                  <div className="stars" style={{ marginBottom: 8 }}>{'⭐'.repeat(rev.rating)}</div>
                  <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6 }}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ background: 'var(--green-light)', border: '0.5px solid #9FE1CB', borderRadius: 14, padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--green)', fontFamily: 'Fraunces, serif' }}>
              KES {worker.hourly_rate?.toLocaleString()}/hr
            </div>
            <div style={{ fontSize: 13, color: 'var(--green-dark)', marginTop: 4 }}>Hourly rate</div>
          </div>

          {!isOwnProfile && (
            <button onClick={() => user ? alert('Messaging coming soon!') : navigate('/auth')}
              className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
              💬 Contact {worker.full_name?.split(' ')[0]}
            </button>
          )}

          {isOwnProfile && (
            <Link to="/post-job" className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>
              📋 Post a job
            </Link>
          )}

          <div className="card">
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-3)', marginBottom: 14 }}>Stats</div>
            {[
              ['⭐ Rating', worker.rating ? `${worker.rating}/5.0` : 'New'],
              ['✅ Jobs done', worker.jobs_done || 0],
              ['📍 Location', worker.county],
              ['📅 Joined', worker.joined || 'Recently'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '0.5px solid var(--border)', fontSize: 14 }}>
                <span style={{ color: 'var(--text-2)' }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>

          <Link to={`/jobs?q=${encodeURIComponent(worker.role || '')}`} className="btn btn-outline" style={{ justifyContent: 'center', fontSize: 13 }}>
            Browse similar jobs →
          </Link>
        </div>
      </div>
    </div>
  )
}
