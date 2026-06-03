import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const SAMPLE_JOBS = {
  s1: { id:'s1', title:'Electrician — rewire 3-bedroom house, Kilimani', pay_type:'fixed', pay_min:12000, pay_max:12000, county:'Nairobi', worker_type:'fundi', category:'Electrical', created_at: new Date(Date.now()-3600000).toISOString(), proposals:5, description:'Looking for a certified electrician to rewire and install new sockets in a 3-bedroom apartment. Must bring own tools. One-day job, starting this week.\n\nRequirements:\n- Certified electrician with proof\n- Own tools\n- Available Mon-Fri this week\n- References from previous work', status:'open', client_name:'James Kariuki', client_county:'Nairobi', client_jobs_posted:3 },
  s2: { id:'s2', title:'M-Pesa STK push integration for e-commerce store', pay_type:'fixed', pay_min:25000, pay_max:40000, county:'Remote', worker_type:'pro', category:'Software dev', created_at: new Date(Date.now()-10800000).toISOString(), proposals:11, description:'Need a developer with Safaricom Daraja API experience to add M-Pesa STK push to our WooCommerce site.\n\nWhat we need:\n- STK push payment initiation\n- Payment confirmation callback\n- Order status update on payment\n- Testing in sandbox + production\n\nMust share links to previous M-Pesa integrations.', status:'open', client_name:'Grace Wambui', client_county:'Nairobi', client_jobs_posted:7 },
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 1) return 'Just now'
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return d < 7 ? `${d}d ago` : `${Math.floor(d/7)}w ago`
}

function formatPay(job) {
  const fmt = n => `KES ${n.toLocaleString()}`
  if (job.pay_type === 'hourly') return `${fmt(job.pay_min)}/hr`
  if (job.pay_type === 'monthly') return `${fmt(job.pay_min)}/mo`
  if (job.pay_min === job.pay_max) return fmt(job.pay_min)
  return `${fmt(job.pay_min)} – ${fmt(job.pay_max)}`
}

export default function JobDetail() {
  const { id } = useParams()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [proposalText, setProposalText] = useState('')
  const [proposalRate, setProposalRate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchJob()
  }, [id])

  async function fetchJob() {
    setLoading(true)
    try {
      const { data } = await supabase.from('jobs').select('*, profiles(full_name, county, avatar_color)').eq('id', id).single()
      if (data) setJob(data)
      else setJob(SAMPLE_JOBS[id] || null)
    } catch {
      setJob(SAMPLE_JOBS[id] || null)
    }
    setLoading(false)
  }

  async function submitProposal(e) {
    e.preventDefault()
    if (!user) { navigate('/auth'); return }
    if (!proposalText.trim()) { setError('Please write a proposal'); return }
    setSubmitting(true)
    setError('')
    try {
      const { error: err } = await supabase.from('applications').insert({
        job_id: id,
        worker_id: user.id,
        cover_letter: proposalText,
        proposed_rate: parseFloat(proposalRate) || null,
        status: 'pending'
      })
      if (err) throw err
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Failed to submit. Please try again.')
    }
    setSubmitting(false)
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>
  if (!job) return (
    <div className="page" style={{ textAlign: 'center', padding: '80px 20px' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
      <h2>Job not found</h2>
      <p style={{ color: 'var(--text-2)', marginTop: 8, marginBottom: 24 }}>This job may have been removed or filled.</p>
      <Link to="/jobs" className="btn btn-primary">Browse all jobs</Link>
    </div>
  )

  const clientName = job.profiles?.full_name || job.client_name || 'Anonymous Client'
  const clientCounty = job.profiles?.county || job.client_county || 'Kenya'

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <Link to="/jobs" style={{ fontSize: 14, color: 'var(--text-2)', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 24 }}>
        ← Back to jobs
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
        {/* Main */}
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <span className={`pill pill-${job.worker_type}`}>{job.worker_type === 'pro' ? 'Professional' : 'Fundi'}</span>
            {job.category && <span className="tag">{job.category}</span>}
            <span className={`pill ${job.status === 'open' ? 'pill-open' : 'pill-closed'}`}>
              {job.status === 'open' ? '🟢 Open' : '🔴 Closed'}
            </span>
          </div>

          <h1 style={{ fontSize: 26, marginBottom: 16, fontFamily: 'Fraunces, serif' }}>{job.title}</h1>

          <div style={{ display: 'flex', gap: 20, fontSize: 13, color: 'var(--text-2)', marginBottom: 24, flexWrap: 'wrap' }}>
            <span>⏱ Posted {timeAgo(job.created_at)}</span>
            <span>📍 {job.county}</span>
            {job.proposals > 0 && <span>👥 {job.proposals} proposals</span>}
          </div>

          <div style={{ background: 'var(--bg-2)', border: '0.5px solid var(--border)', borderRadius: var(--radius-lg), padding: '20px 24px', marginBottom: 24 }}>
            <h2 style={{ fontSize: 17, marginBottom: 14 }}>Job description</h2>
            <div style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>{job.description}</div>
          </div>

          {/* Proposal form */}
          {job.status === 'open' && (
            <div style={{ border: '0.5px solid var(--border)', borderRadius: var(--radius-lg), padding: '24px' }}>
              <h2 style={{ fontSize: 18, marginBottom: 6 }}>Submit a proposal</h2>
              <p style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: 20 }}>Tell the client why you're the best person for this job</p>

              {!user && (
                <div style={{ background: 'var(--green-light)', border: '0.5px solid #9FE1CB', borderRadius: var(--radius), padding: '14px 18px', marginBottom: 16, fontSize: 14 }}>
                  <Link to="/auth" style={{ color: 'var(--green-dark)', fontWeight: 500 }}>Sign in or create a free account</Link> to submit a proposal
                </div>
              )}

              {submitted ? (
                <div className="alert alert-success" style={{ fontSize: 15 }}>
                  ✅ Proposal submitted! The client will review and get back to you.
                </div>
              ) : (
                <form onSubmit={submitProposal}>
                  {error && <div className="alert alert-error">{error}</div>}
                  <div className="form-group">
                    <label>Your cover letter *</label>
                    <textarea
                      value={proposalText} onChange={e => setProposalText(e.target.value)}
                      placeholder="Introduce yourself and explain why you're a great fit for this job. Be specific about your experience..."
                      rows={6} required disabled={!user}
                      style={{ resize: 'vertical' }}
                    />
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{proposalText.length}/1000 characters</span>
                  </div>
                  <div className="form-group">
                    <label>Your proposed rate (KES)</label>
                    <input
                      type="number" value={proposalRate}
                      onChange={e => setProposalRate(e.target.value)}
                      placeholder={`e.g. ${job.pay_min}`}
                      disabled={!user}
                    />
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Leave blank to discuss with client</span>
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg" disabled={submitting || !user} style={{ width: '100%', justifyContent: 'center' }}>
                    {submitting ? 'Submitting…' : '📬 Submit proposal'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Pay */}
          <div style={{ background: 'var(--green-light)', border: '0.5px solid #9FE1CB', borderRadius: var(--radius-lg), padding: '20px' }}>
            <div style={{ fontSize: 12, color: 'var(--green-dark)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Budget</div>
            <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--green)', fontFamily: 'Fraunces, serif', marginBottom: 4 }}>{formatPay(job)}</div>
            <div style={{ fontSize: 13, color: 'var(--green-dark)' }}>{job.pay_type === 'fixed' ? 'Fixed price' : job.pay_type === 'hourly' ? 'Per hour' : 'Per month'}</div>
          </div>

          {/* Client */}
          <div className="card">
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-3)', marginBottom: 14 }}>Posted by</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div className="avatar avatar-md" style={{ background: '#E6F1FB', color: '#185FA5' }}>
                {clientName.split(' ').map(n=>n[0]).join('').slice(0,2)}
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: 15 }}>{clientName}</div>
                <div style={{ fontSize: 13, color: 'var(--text-2)' }}>📍 {clientCounty}</div>
              </div>
            </div>
            {job.client_jobs_posted && (
              <div style={{ fontSize: 13, color: 'var(--text-2)' }}>📋 {job.client_jobs_posted} jobs posted</div>
            )}
          </div>

          {/* Details */}
          <div className="card">
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-3)', marginBottom: 14 }}>Job details</div>
            {[
              ['📍 Location', job.county],
              ['🏷 Category', job.category],
              ['👤 Worker type', job.worker_type === 'pro' ? 'Professional' : 'Fundi'],
              ['📅 Posted', timeAgo(job.created_at)],
            ].map(([k, v]) => v ? (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '0.5px solid var(--border)', fontSize: 14 }}>
                <span style={{ color: 'var(--text-2)' }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ) : null)}
          </div>

          <Link to="/jobs" className="btn btn-outline" style={{ justifyContent: 'center' }}>← More jobs</Link>
        </div>
      </div>
    </div>
  )
}
