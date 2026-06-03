import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const COUNTIES = ['Nairobi','Mombasa','Kisumu','Nakuru','Eldoret','Thika','Machakos','Nyeri','Meru','Kisii','Kakamega','Garissa','Malindi','Lamu','Kitale']

export default function Auth() {
  const [params] = useSearchParams()
  const [isSignup, setIsSignup] = useState(params.get('signup') === '1')
  const { signIn, signUp, user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    email: '', password: '', fullName: '',
    role: '', county: 'Nairobi', phone: '', workerType: 'pro'
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => { if (user) navigate('/dashboard') }, [user])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (isSignup) {
        if (!form.fullName.trim()) throw new Error('Please enter your full name')
        if (form.password.length < 6) throw new Error('Password must be at least 6 characters')
        await signUp({
          email: form.email, password: form.password,
          fullName: form.fullName, role: form.role,
          county: form.county, phone: form.phone,
          worker_type: form.workerType
        })
        navigate('/dashboard')
      } else {
        await signIn({ email: form.email, password: form.password })
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.message || 'Something went wrong')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)', display: 'flex',
      background: 'linear-gradient(160deg, #F7FDF9 0%, #EDF7F3 60%, #F5F7FF 100%)'
    }}>
      {/* Left panel */}
      <div style={{
        flex: '0 0 420px', background: 'var(--green)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '60px 48px', color: '#fff'
      }} className="auth-panel">
        <div style={{ fontSize: 32, fontFamily: 'Fraunces, serif', fontWeight: 600, marginBottom: 16 }}>
          Kenya<span style={{ opacity: 0.7 }}>Works</span>
        </div>
        <h2 style={{ fontSize: 26, fontFamily: 'Fraunces, serif', marginBottom: 16, lineHeight: 1.3 }}>
          Work for every Kenyan, every kind of job
        </h2>
        <p style={{ opacity: 0.85, lineHeight: 1.8, marginBottom: 36, fontSize: 15 }}>
          Whether you're a developer, a fundi, a cleaner or a designer — KenyaWorks connects you with opportunities across all 47 counties.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { icon: '🔧', text: 'For fundis and casual workers' },
            { icon: '💻', text: 'For skilled professionals' },
            { icon: '📱', text: 'Pay via M-Pesa or bank transfer' },
            { icon: '🇰🇪', text: 'All 47 counties covered' },
          ].map(item => (
            <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}>
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              <span style={{ opacity: 0.9 }}>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <h1 style={{ fontSize: 26, marginBottom: 6 }}>
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p style={{ color: 'var(--text-2)', marginBottom: 28, fontSize: 15 }}>
            {isSignup ? 'Join thousands of Kenyans finding and posting work' : 'Sign in to your KenyaWorks account'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {isSignup && (
              <>
                <div className="form-group">
                  <label>Full name *</label>
                  <input value={form.fullName} onChange={e => set('fullName', e.target.value)}
                    placeholder="e.g. Wanjiku Mwangi" required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>County</label>
                    <select value={form.county} onChange={e => set('county', e.target.value)}>
                      {COUNTIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+254 7xx xxx xxx" />
                  </div>
                </div>
                <div className="form-group">
                  <label>I am a…</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {[['pro','Professional 💼'],['fundi','Fundi / casual worker 🔧']].map(([val, label]) => (
                      <button key={val} type="button" onClick={() => set('workerType', val)}
                        style={{
                          flex: 1, padding: '10px 8px', borderRadius: 10, border: '0.5px solid',
                          borderColor: form.workerType === val ? 'var(--green)' : 'var(--border-2)',
                          background: form.workerType === val ? 'var(--green-light)' : 'var(--bg)',
                          color: form.workerType === val ? 'var(--green-dark)' : 'var(--text-2)',
                          fontSize: 13, fontWeight: form.workerType === val ? 600 : 400, cursor: 'pointer'
                        }}>{label}</button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label>Role / job title</label>
                  <input value={form.role} onChange={e => set('role', e.target.value)}
                    placeholder="e.g. Plumber, UI Designer, House cleaner" />
                </div>
              </>
            )}

            <div className="form-group">
              <label>Email *</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                placeholder="you@example.com" required />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
                placeholder={isSignup ? 'At least 6 characters' : 'Your password'} required />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
              {loading ? 'Please wait…' : isSignup ? '🚀 Create account' : '→ Sign in'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-2)' }}>
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <button onClick={() => { setIsSignup(!isSignup); setError('') }}
              style={{ background: 'none', border: 'none', color: 'var(--green)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>
              {isSignup ? 'Sign in' : 'Sign up free'}
            </button>
          </div>

          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <Link to="/" style={{ fontSize: 13, color: 'var(--text-3)' }}>← Back to homepage</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
