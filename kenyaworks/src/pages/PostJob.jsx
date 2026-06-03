import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = ['Software dev','Design','Writing','Data & analytics','Marketing','Mobile apps','Plumbing','Electrical','Cleaning','Masonry','Delivery','Salon & beauty','Gardening','House help','Tutoring','Driving','Security','Other']
const COUNTIES = ['Remote','Nairobi','Mombasa','Kisumu','Nakuru','Eldoret','Thika','Machakos','Nyeri','Meru','Kisii','Kakamega','Garissa','Malindi','Lamu','Kitale','Kericho','Bungoma','Homa Bay','Migori']

const STEPS = ['Job details', 'Pay & location', 'Review & post']

export default function PostJob() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const [form, setForm] = useState({
    title: '', description: '', category: '', worker_type: '',
    county: 'Nairobi', pay_type: 'fixed', pay_min: '', pay_max: '',
    skills_required: '', urgency: 'normal'
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  function validateStep() {
    if (step === 0) {
      if (!form.title.trim()) return 'Please enter a job title'
      if (!form.description.trim()) return 'Please describe the job'
      if (!form.category) return 'Please select a category'
      if (!form.worker_type) return 'Please select a worker type'
    }
    if (step === 1) {
      if (!form.pay_min) return 'Please enter a budget'
      if (!form.county) return 'Please select a location'
    }
    return null
  }

  function next() {
    const err = validateStep()
    if (err) { setError(err); return }
    setError('')
    setStep(s => s + 1)
  }

  async function submit() {
    setLoading(true)
    setError('')
    try {
      const skillsArr = form.skills_required.split(',').map(s => s.trim()).filter(Boolean)
      const { error: err } = await supabase.from('jobs').insert({
        title: form.title,
        description: form.description,
        category: form.category,
        worker_type: form.worker_type,
        county: form.county,
        pay_type: form.pay_type,
        pay_min: parseFloat(form.pay_min) || 0,
        pay_max: parseFloat(form.pay_max) || parseFloat(form.pay_min) || 0,
        skills_required: skillsArr,
        urgency: form.urgency,
        client_id: user.id,
        status: 'open',
        proposals: 0
      })
      if (err) throw err
      setDone(true)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  if (done) return (
    <div className="page" style={{ maxWidth: 560, textAlign: 'center', paddingTop: 80 }}>
      <div style={{ fontSize: 64, marginBottom: 20 }}>🎉</div>
      <h1 style={{ fontSize: 28, marginBottom: 12 }}>Job posted!</h1>
      <p style={{ fontSize: 16, color: 'var(--text-2)', marginBottom: 32, lineHeight: 1.7 }}>
        Your job is now live. Workers across Kenya can see it and send proposals.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <Link to="/dashboard" className="btn btn-primary btn-lg">View dashboard</Link>
        <Link to="/jobs" className="btn btn-outline btn-lg">Browse jobs</Link>
      </div>
    </div>
  )

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <Link to="/" style={{ fontSize: 14, color: 'var(--text-2)', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 28 }}>← Home</Link>

      <h1 style={{ fontSize: 28, marginBottom: 6 }}>Post a job</h1>
      <p style={{ color: 'var(--text-2)', fontSize: 15, marginBottom: 32 }}>It's free. Workers will apply and you choose the best fit.</p>

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 36 }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', display: 'flex',
                alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600,
                background: i < step ? 'var(--green)' : i === step ? 'var(--green)' : 'var(--bg-3)',
                color: i <= step ? '#fff' : 'var(--text-3)',
                transition: 'all 0.2s'
              }}>{i < step ? '✓' : i + 1}</div>
              <span style={{ fontSize: 13, fontWeight: i === step ? 600 : 400, color: i === step ? 'var(--text)' : 'var(--text-3)' }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 1, background: i < step ? 'var(--green)' : 'var(--border)', margin: '0 12px' }} />
            )}
          </div>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ border: '0.5px solid var(--border)', borderRadius: 14, padding: '28px' }}>
        {/* Step 0 */}
        {step === 0 && (
          <div>
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>Tell us about the job</h2>
            <div className="form-group">
              <label>Job title *</label>
              <input value={form.title} onChange={e => set('title', e.target.value)}
                placeholder="e.g. Plumber needed for bathroom renovation" maxLength={100} />
              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{form.title.length}/100</span>
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)}
                placeholder="Describe exactly what you need, requirements, timeline, etc." rows={5}
                style={{ resize: 'vertical' }} maxLength={2000} />
              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{form.description.length}/2000</span>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => set('category', e.target.value)}>
                  <option value="">Select category…</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Worker type *</label>
                <div style={{ display: 'flex', gap: 10, marginTop: 2 }}>
                  {[['pro','Professional 💼'],['fundi','Fundi 🔧']].map(([val, label]) => (
                    <button key={val} type="button" onClick={() => set('worker_type', val)}
                      style={{
                        flex: 1, padding: '10px', borderRadius: 10, border: '0.5px solid',
                        borderColor: form.worker_type === val ? 'var(--green)' : 'var(--border-2)',
                        background: form.worker_type === val ? 'var(--green-light)' : 'var(--bg)',
                        color: form.worker_type === val ? 'var(--green-dark)' : 'var(--text-2)',
                        fontSize: 13, fontWeight: form.worker_type === val ? 600 : 400, cursor: 'pointer'
                      }}>{label}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="form-group">
              <label>Skills required (optional)</label>
              <input value={form.skills_required} onChange={e => set('skills_required', e.target.value)}
                placeholder="e.g. Plumbing, Tiling, M-Pesa API (comma separated)" />
            </div>
          </div>
        )}

        {/* Step 1 */}
        {step === 1 && (
          <div>
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>Budget & location</h2>
            <div className="form-group">
              <label>Payment type *</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[['fixed','Fixed price'],['hourly','Per hour'],['monthly','Per month']].map(([val, label]) => (
                  <button key={val} type="button" onClick={() => set('pay_type', val)}
                    style={{
                      flex: 1, padding: '10px 8px', borderRadius: 10, border: '0.5px solid',
                      borderColor: form.pay_type === val ? 'var(--green)' : 'var(--border-2)',
                      background: form.pay_type === val ? 'var(--green-light)' : 'var(--bg)',
                      color: form.pay_type === val ? 'var(--green-dark)' : 'var(--text-2)',
                      fontSize: 13, fontWeight: form.pay_type === val ? 600 : 400, cursor: 'pointer'
                    }}>{label}</button>
                ))}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{form.pay_type === 'fixed' ? 'Budget (KES) *' : 'Min rate (KES) *'}</label>
                <input type="number" value={form.pay_min} onChange={e => set('pay_min', e.target.value)} placeholder="e.g. 5000" min={0} />
              </div>
              {form.pay_type !== 'monthly' && (
                <div className="form-group">
                  <label>Max budget (KES)</label>
                  <input type="number" value={form.pay_max} onChange={e => set('pay_max', e.target.value)} placeholder="Leave blank if fixed" min={0} />
                </div>
              )}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Location *</label>
                <select value={form.county} onChange={e => set('county', e.target.value)}>
                  {COUNTIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Urgency</label>
                <select value={form.urgency} onChange={e => set('urgency', e.target.value)}>
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent — needed ASAP</option>
                  <option value="flexible">Flexible timeline</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 2 — Review */}
        {step === 2 && (
          <div>
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>Review your job post</h2>
            <div style={{ background: 'var(--bg-2)', borderRadius: 10, padding: '20px', marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <span className={`pill pill-${form.worker_type}`}>{form.worker_type === 'pro' ? 'Professional' : 'Fundi'}</span>
                <span className="tag">{form.category}</span>
                {form.urgency === 'urgent' && <span style={{ background: '#FCEBEB', color: '#A32D2D', fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 500 }}>🔴 Urgent</span>}
              </div>
              <h3 style={{ fontSize: 18, marginBottom: 10 }}>{form.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.7, whiteSpace: 'pre-line', marginBottom: 14 }}>{form.description}</p>
              {form.skills_required && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                  {form.skills_required.split(',').map(s => s.trim()).filter(Boolean).map(s => (
                    <span key={s} className="tag">{s}</span>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: 20, fontSize: 14, flexWrap: 'wrap' }}>
                <span>📍 {form.county}</span>
                <span style={{ color: 'var(--green)', fontWeight: 600 }}>
                  KES {parseFloat(form.pay_min).toLocaleString()}{form.pay_max && form.pay_max !== form.pay_min ? ` – ${parseFloat(form.pay_max).toLocaleString()}` : ''}
                  {form.pay_type === 'hourly' ? '/hr' : form.pay_type === 'monthly' ? '/mo' : ''}
                </span>
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>
              ✅ Your job will be visible to all workers on KenyaWorks. You can close or delete it anytime from your dashboard.
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
        {step > 0 ? (
          <button onClick={() => setStep(s => s - 1)} className="btn btn-outline">← Back</button>
        ) : <div />}
        {step < 2 ? (
          <button onClick={next} className="btn btn-primary btn-lg">Continue →</button>
        ) : (
          <button onClick={submit} disabled={loading} className="btn btn-primary btn-lg">
            {loading ? 'Posting…' : '🚀 Post job'}
          </button>
        )}
      </div>
    </div>
  )
}
