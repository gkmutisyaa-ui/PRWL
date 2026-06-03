import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const COUNTIES = ['All counties','Nairobi','Mombasa','Kisumu','Nakuru','Eldoret','Thika','Machakos','Nyeri','Meru','Kisii','Kakamega']
const SKILLS_LIST = ['All skills','React','Node.js','Python','Figma','M-Pesa','Plumbing','Electrical','Cleaning','Masonry','Driving','Writing','Data analysis','Marketing','Mobile apps']
const TYPES = ['All types','Professional','Fundi']

const SAMPLE_WORKERS = [
  { id:'w1', full_name:'Wanjiku Mwangi', role:'Full-stack developer', county:'Nairobi', worker_type:'pro', hourly_rate:3500, rating:4.9, jobs_done:34, skills:['React','Node.js','M-Pesa'], bio:'5+ years building web and mobile apps for Kenyan startups and businesses.', avatar_bg:'#E1F5EE', avatar_color:'#0F6E56' },
  { id:'w2', full_name:'John Muthoni', role:'Plumber & fundi', county:'Thika', worker_type:'fundi', hourly_rate:800, rating:4.8, jobs_done:61, skills:['Plumbing','Tiling','General repairs'], bio:'Experienced plumber covering Nairobi and surrounding areas. Available 7 days.', avatar_bg:'#FAEEDA', avatar_color:'#854F0B' },
  { id:'w3', full_name:'Fatuma Karimi', role:'House cleaner', county:'Mombasa', worker_type:'fundi', hourly_rate:500, rating:5.0, jobs_done:88, skills:['Deep clean','Laundry','Childcare'], bio:'Professional house cleaner with 6 years experience. References available.', avatar_bg:'#FDE8EF', avatar_color:'#993556' },
  { id:'w4', full_name:'Kamau Otieno', role:'UI/UX designer', county:'Kisumu', worker_type:'pro', hourly_rate:2800, rating:4.8, jobs_done:28, skills:['Figma','Branding','Illustration'], bio:'Crafting beautiful digital experiences for African brands and startups.', avatar_bg:'#E6F1FB', avatar_color:'#185FA5' },
  { id:'w5', full_name:'Amina Njoroge', role:'Data analyst', county:'Nairobi', worker_type:'pro', hourly_rate:4000, rating:5.0, jobs_done:19, skills:['Python','Power BI','SQL'], bio:'Helping businesses in Kenya make sense of their data. MSc Statistics, UoN.', avatar_bg:'#E1F5EE', avatar_color:'#0F6E56' },
  { id:'w6', full_name:'Peter Odhiambo', role:'Electrician', county:'Nakuru', worker_type:'fundi', hourly_rate:700, rating:4.7, jobs_done:45, skills:['Wiring','Solar installation','CCTV'], bio:'Certified electrician. Specialise in residential wiring and solar panel installation.', avatar_bg:'#FAEEDA', avatar_color:'#854F0B' },
  { id:'w7', full_name:'Sharon Mutua', role:'Content writer & copywriter', county:'Nairobi', worker_type:'pro', hourly_rate:1500, rating:4.9, jobs_done:52, skills:['SEO writing','Copywriting','Social media'], bio:'I write content that ranks and converts — blogs, ads, websites, and more.', avatar_bg:'#FDE8EF', avatar_color:'#993556' },
  { id:'w8', full_name:'Ali Hassan', role:'Mason & building contractor', county:'Mombasa', worker_type:'fundi', hourly_rate:900, rating:4.6, jobs_done:37, skills:['Masonry','Plastering','Tiling'], bio:'10 years experience in residential and commercial construction along the coast.', avatar_bg:'#E6F1FB', avatar_color:'#185FA5' },
]

export default function Workers() {
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [county, setCounty] = useState('All counties')
  const [type, setType] = useState('All types')
  const [skill, setSkill] = useState('All skills')
  const [sortBy, setSortBy] = useState('rating')

  useEffect(() => { fetchWorkers() }, [county, type, sortBy])

  async function fetchWorkers() {
    setLoading(true)
    try {
      let query = supabase.from('profiles').select('*').eq('is_worker', true)
      if (county !== 'All counties') query = query.eq('county', county)
      if (type !== 'All types') query = query.eq('worker_type', type.toLowerCase() === 'fundi' ? 'fundi' : 'pro')
      if (sortBy === 'rating') query = query.order('rating', { ascending: false })
      else if (sortBy === 'rate_low') query = query.order('hourly_rate', { ascending: true })
      else if (sortBy === 'jobs') query = query.order('jobs_done', { ascending: false })
      const { data } = await query.limit(50)
      setWorkers(data?.length ? data : SAMPLE_WORKERS)
    } catch {
      setWorkers(SAMPLE_WORKERS)
    }
    setLoading(false)
  }

  const filtered = workers.filter(w => {
    const matchSearch = !search || w.full_name.toLowerCase().includes(search.toLowerCase()) || w.role?.toLowerCase().includes(search.toLowerCase()) || w.bio?.toLowerCase().includes(search.toLowerCase())
    const matchSkill = skill === 'All skills' || w.skills?.some(s => s.toLowerCase().includes(skill.toLowerCase()))
    const matchType = type === 'All types' || (type === 'Professional' ? w.worker_type === 'pro' : w.worker_type === 'fundi')
    return matchSearch && matchSkill && matchType
  })

  const initials = (name) => name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || '?'
  const colors = [
    { bg:'#E1F5EE', color:'#0F6E56' },{ bg:'#E6F1FB', color:'#185FA5' },
    { bg:'#FAEEDA', color:'#854F0B' },{ bg:'#FDE8EF', color:'#993556' }
  ]
  const getColor = (name) => colors[name?.charCodeAt(0) % 4] || colors[0]

  return (
    <div className="page-wide">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Find talent</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 15 }}>Browse skilled and unskilled workers across Kenya</p>
      </div>

      {/* Filters */}
      <div style={{
        background: 'var(--bg-2)', border: '0.5px solid var(--border)',
        borderRadius: 14, padding: '16px 20px', marginBottom: 24,
        display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center'
      }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search workers…" style={{ flex: '1 1 200px' }} />
        <select value={county} onChange={e => setCounty(e.target.value)} style={{ flex: '0 1 160px' }}>
          {COUNTIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={type} onChange={e => setType(e.target.value)} style={{ flex: '0 1 150px' }}>
          {TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
        <select value={skill} onChange={e => setSkill(e.target.value)} style={{ flex: '0 1 160px' }}>
          {SKILLS_LIST.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ flex: '0 1 150px' }}>
          <option value="rating">Top rated</option>
          <option value="jobs">Most jobs done</option>
          <option value="rate_low">Lowest rate</option>
        </select>
      </div>

      <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
        {filtered.length} worker{filtered.length !== 1 ? 's' : ''} found
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><h3>No workers found</h3><p>Try adjusting your filters</p></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {filtered.map(worker => {
            const clr = worker.avatar_bg ? { bg: worker.avatar_bg, color: worker.avatar_color } : getColor(worker.full_name)
            return (
              <Link key={worker.id} to={`/workers/${worker.id}`}>
                <div className="card" style={{ height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div className="avatar avatar-md" style={{ background: clr.bg, color: clr.color }}>
                      {initials(worker.full_name)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 15 }}>{worker.full_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-2)' }}>📍 {worker.county}</div>
                    </div>
                  </div>

                  <span className={`pill pill-${worker.worker_type}`} style={{ marginBottom: 8 }}>
                    {worker.worker_type === 'pro' ? 'Professional' : 'Fundi'}
                  </span>

                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6, marginTop: 6 }}>{worker.role}</div>

                  {worker.bio && (
                    <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 10 }}>
                      {worker.bio.slice(0, 90)}{worker.bio.length > 90 ? '…' : ''}
                    </p>
                  )}

                  {worker.skills?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                      {worker.skills.slice(0, 3).map(s => <span key={s} className="tag">{s}</span>)}
                    </div>
                  )}

                  <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      {worker.rating && (
                        <div className="stars">⭐ {worker.rating} {worker.jobs_done ? <span style={{ color: 'var(--text-3)' }}>· {worker.jobs_done} jobs</span> : ''}</div>
                      )}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--green)', fontFamily: 'Fraunces, serif' }}>
                      KES {worker.hourly_rate?.toLocaleString()}/hr
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
