import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const COUNTIES = ['All counties','Nairobi','Mombasa','Kisumu','Nakuru','Eldoret','Thika','Machakos','Nyeri','Meru','Kisii','Kakamega','Garissa','Malindi','Lamu','Kitale']
const CATEGORIES = ['All categories','Software dev','Design','Writing','Data & analytics','Marketing','Mobile apps','Plumbing','Electrical','Cleaning','Masonry','Delivery','Salon & beauty','Gardening','House help','Tutoring','Other']
const JOB_TYPES = ['All types','Professional','Fundi']

// Fallback sample data
const SAMPLE = [
  { id:'s1', title:'Electrician — rewire 3-bedroom house, Kilimani', pay_type:'fixed', pay_min:12000, pay_max:12000, county:'Nairobi', worker_type:'fundi', category:'Electrical', created_at: new Date(Date.now()-3600000).toISOString(), proposals:5, description:'Looking for a certified electrician to rewire and install new sockets in a 3-bedroom apartment. Must bring own tools.' },
  { id:'s2', title:'M-Pesa STK push integration for e-commerce store', pay_type:'fixed', pay_min:25000, pay_max:40000, county:'Remote', worker_type:'pro', category:'Software dev', created_at: new Date(Date.now()-10800000).toISOString(), proposals:11, description:'Need a developer with Daraja API experience to add M-Pesa STK push to WooCommerce.' },
  { id:'s3', title:'House help needed — Westlands, 5 days a week', pay_type:'monthly', pay_min:15000, pay_max:15000, county:'Nairobi', worker_type:'fundi', category:'House help', created_at: new Date(Date.now()-21600000).toISOString(), proposals:23, description:'Looking for reliable house help for a family of four. Duties: cooking, cleaning, childcare.' },
  { id:'s4', title:'Brand identity design for Nairobi fintech startup', pay_type:'fixed', pay_min:35000, pay_max:35000, county:'Remote', worker_type:'pro', category:'Design', created_at: new Date(Date.now()-86400000).toISOString(), proposals:14, description:'Need a full brand identity — logo, colors, typography, brand guidelines in Figma.' },
  { id:'s5', title:'React Native developer — agri-tech mobile app', pay_type:'hourly', pay_min:800, pay_max:1200, county:'Remote', worker_type:'pro', category:'Mobile apps', created_at: new Date(Date.now()-172800000).toISOString(), proposals:22, description:'Ongoing role for an agri-tech app connecting small-scale farmers to buyers.' },
  { id:'s6', title:'Plumber needed urgently — burst pipe, Mombasa', pay_type:'fixed', pay_min:3000, pay_max:5000, county:'Mombasa', worker_type:'fundi', category:'Plumbing', created_at: new Date(Date.now()-1800000).toISOString(), proposals:3, description:'Urgent: burst pipe in the bathroom. Need a qualified plumber today.' },
  { id:'s7', title:'Private tutor — KCSE Maths & Sciences, Kisumu', pay_type:'hourly', pay_min:500, pay_max:800, county:'Kisumu', worker_type:'fundi', category:'Tutoring', created_at: new Date(Date.now()-7200000).toISOString(), proposals:8, description:'Looking for a tutor for Form 3 student. 3x per week, 2 hours per session.' },
  { id:'s8', title:'Content writer — Kenyan travel blog, 10 articles', pay_type:'fixed', pay_min:18000, pay_max:25000, county:'Remote', worker_type:'pro', category:'Writing', created_at: new Date(Date.now()-43200000).toISOString(), proposals:19, description:'Need a writer who knows Kenya well to write 10 SEO-optimised travel articles.' },
]

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 1) return 'Just now'
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d}d ago`
  return `${Math.floor(d / 7)}w ago`
}

function formatPay(job) {
  const fmt = n => `KES ${n.toLocaleString()}`
  if (job.pay_type === 'hourly') return `${fmt(job.pay_min)}/hr`
  if (job.pay_type === 'monthly') return `${fmt(job.pay_min)}/mo`
  if (job.pay_min === job.pay_max) return fmt(job.pay_min)
  return `${fmt(job.pay_min)} – ${fmt(job.pay_max)}`
}

export default function Jobs() {
  const [params] = useSearchParams()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(params.get('q') || '')
  const [county, setCounty] = useState('All counties')
  const [category, setCategory] = useState(params.get('cat') || 'All categories')
  const [workerType, setWorkerType] = useState('All types')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    fetchJobs()
  }, [county, category, workerType, sortBy])

  async function fetchJobs() {
    setLoading(true)
    try {
      let query = supabase.from('jobs').select('*').eq('status', 'open')
      if (county !== 'All counties') query = query.eq('county', county)
      if (category !== 'All categories') query = query.eq('category', category)
      if (workerType !== 'All types') query = query.eq('worker_type', workerType.toLowerCase() === 'fundi' ? 'fundi' : 'pro')
      if (sortBy === 'newest') query = query.order('created_at', { ascending: false })
      else if (sortBy === 'pay_high') query = query.order('pay_max', { ascending: false })
      const { data } = await query.limit(50)
      setJobs(data?.length ? data : SAMPLE)
    } catch {
      setJobs(SAMPLE)
    }
    setLoading(false)
  }

  const filtered = jobs.filter(j =>
    !search || j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.description?.toLowerCase().includes(search.toLowerCase()) ||
    j.category?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-wide">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>Find work</h1>
        <p style={{ color: 'var(--text-2)', fontSize: 15 }}>Browse jobs for all skill levels across Kenya</p>
      </div>

      {/* Filters */}
      <div style={{
        background: 'var(--bg-2)', border: '0.5px solid var(--border)',
        borderRadius: var(--radius-lg), padding: '16px 20px', marginBottom: 24,
        display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center'
      }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Search jobs…"
          style={{ flex: '1 1 200px', minWidth: 180 }}
        />
        <select value={county} onChange={e => setCounty(e.target.value)} style={{ flex: '0 1 160px' }}>
          {COUNTIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ flex: '0 1 180px' }}>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={workerType} onChange={e => setWorkerType(e.target.value)} style={{ flex: '0 1 140px' }}>
          {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ flex: '0 1 140px' }}>
          <option value="newest">Newest first</option>
          <option value="pay_high">Highest pay</option>
        </select>
      </div>

      <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
        {filtered.length} job{filtered.length !== 1 ? 's' : ''} found
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No jobs found</h3>
          <p>Try adjusting your filters or search term</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(job => (
            <Link key={job.id} to={`/jobs/${job.id}`}>
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                      <span className={`pill pill-${job.worker_type}`}>
                        {job.worker_type === 'pro' ? 'Professional' : 'Fundi'}
                      </span>
                      {job.category && <span className="tag">{job.category}</span>}
                      <span style={{ fontSize: 12, color: 'var(--text-3)' }}>⏱ {timeAgo(job.created_at)}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-3)' }}>📍 {job.county}</span>
                      {job.proposals > 0 && <span style={{ fontSize: 12, color: 'var(--text-3)' }}>👥 {job.proposals} proposals</span>}
                    </div>
                    <h3 style={{ fontSize: 16, fontFamily: 'Plus Jakarta Sans', fontWeight: 500, marginBottom: 8 }}>{job.title}</h3>
                    {job.description && (
                      <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 10 }}>
                        {job.description.slice(0, 140)}{job.description.length > 140 ? '…' : ''}
                      </p>
                    )}
                    <span className={`pill ${job.status === 'open' ? 'pill-open' : 'pill-closed'}`}>
                      {job.status === 'open' ? '🟢 Open' : '🔴 Closed'}
                    </span>
                  </div>
                  <div style={{ marginLeft: 24, textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--green)', fontFamily: 'Fraunces, serif' }}>{formatPay(job)}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{job.pay_type}</div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
