import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const CATEGORIES = [
  { icon: '🔧', label: 'Plumbing', count: '1,240', type: 'fundi' },
  { icon: '💻', label: 'Software dev', count: '2,140', type: 'pro' },
  { icon: '⚡', label: 'Electrical', count: '980', type: 'fundi' },
  { icon: '🎨', label: 'Design', count: '860', type: 'pro' },
  { icon: '🏠', label: 'Cleaning', count: '1,600', type: 'fundi' },
  { icon: '✍️', label: 'Writing', count: '720', type: 'pro' },
  { icon: '🧱', label: 'Masonry', count: '890', type: 'fundi' },
  { icon: '🛵', label: 'Delivery', count: '2,300', type: 'fundi' },
  { icon: '📊', label: 'Data & analytics', count: '430', type: 'pro' },
  { icon: '✂️', label: 'Salon & beauty', count: '1,100', type: 'fundi' },
  { icon: '📱', label: 'Mobile apps', count: '380', type: 'pro' },
  { icon: '🌿', label: 'Gardening', count: '540', type: 'fundi' },
]

const POPULAR_TAGS = ['Plumber', 'Web developer', 'House cleaner', 'Graphic designer', 'Electrician', 'Content writer', 'Mason', 'Tutor']

const SAMPLE_JOBS = [
  { id: 1, title: 'Electrician needed — rewire 3-bedroom house in Kilimani', pay: 'KES 12,000', location: 'Nairobi', time: '1h ago', proposals: 5, type: 'fundi', tags: ['Electrical', 'Rewiring'] },
  { id: 2, title: 'M-Pesa STK push integration for e-commerce store', pay: 'KES 25,000–40,000', location: 'Remote', time: '3h ago', proposals: 11, type: 'pro', tags: ['PHP', 'Daraja API'] },
  { id: 3, title: 'House help needed — Westlands, 5 days a week', pay: 'KES 15,000/mo', location: 'Nairobi', time: '6h ago', proposals: 23, type: 'fundi', tags: ['House help', 'Cooking'] },
  { id: 4, title: 'Brand identity design — Nairobi fintech startup', pay: 'KES 35,000', location: 'Remote', time: '1d ago', proposals: 14, type: 'pro', tags: ['Logo design', 'Figma'] },
]

export default function Home() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/jobs?q=${encodeURIComponent(search)}`)
    else navigate('/jobs')
  }

  return (
    <div>
      {/* Hero */}
      <section style={{
        background: 'linear-gradient(160deg, #F7FDF9 0%, #EDF7F3 50%, #F5F7FF 100%)',
        padding: '72px 24px 64px', textAlign: 'center',
        borderBottom: '0.5px solid var(--border)'
      }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--green-light)', color: 'var(--green-dark)',
            padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500,
            marginBottom: 20
          }}>
            🇰🇪 Built for Kenya, by Kenyans
          </div>
          <h1 style={{ fontSize: 42, marginBottom: 16, color: 'var(--text)' }}>
            Work for <span style={{ color: 'var(--green)' }}>every Kenyan</span>,<br />every kind of job
          </h1>
          <p style={{ fontSize: 16, color: 'var(--text-2)', marginBottom: 8, lineHeight: 1.7 }}>
            Hire a developer, a fundi, a cleaner, or a designer — all in one place.
          </p>
          <p style={{ fontSize: 14, color: 'var(--text-3)', marginBottom: 32 }}>
            From <strong style={{ color: 'var(--text-2)' }}>Nairobi CBD</strong> to <strong style={{ color: 'var(--text-2)' }}>Kisumu</strong> to <strong style={{ color: 'var(--text-2)' }}>Mombasa</strong> — all 47 counties covered
          </p>

          <form onSubmit={handleSearch} style={{
            display: 'flex', background: '#fff', border: '0.5px solid var(--border-2)',
            borderRadius: 12, overflow: 'hidden', maxWidth: 540, margin: '0 auto 20px',
            boxShadow: '0 2px 16px rgba(0,0,0,0.06)'
          }}>
            <span style={{ padding: '0 14px', display: 'flex', alignItems: 'center', color: 'var(--text-3)', fontSize: 18 }}>🔍</span>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search skills e.g. plumber, React developer…"
              style={{ flex: 1, border: 'none', padding: '14px 0', fontSize: 14, background: 'transparent' }}
            />
            <button type="submit" className="btn btn-primary" style={{ margin: 6, borderRadius: 8 }}>Search</button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--text-2)', display: 'flex', alignItems: 'center' }}>Popular:</span>
            {POPULAR_TAGS.map(tag => (
              <button key={tag} onClick={() => navigate(`/jobs?q=${tag}`)}
                style={{
                  background: '#fff', border: '0.5px solid var(--border-2)',
                  padding: '5px 14px', borderRadius: 20, cursor: 'pointer',
                  color: 'var(--text-2)', fontSize: 13, transition: 'all 0.15s'
                }}
                onMouseEnter={e => { e.target.style.borderColor = 'var(--green)'; e.target.style.color = 'var(--green)' }}
                onMouseLeave={e => { e.target.style.borderColor = 'var(--border-2)'; e.target.style.color = 'var(--text-2)' }}
              >{tag}</button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        borderBottom: '0.5px solid var(--border)', textAlign: 'center'
      }}>
        {[
          { num: '24,000+', label: 'Workers listed' },
          { num: '8,600+', label: 'Jobs posted' },
          { num: '47 counties', label: 'Nationwide coverage' },
          { num: 'KES 3B+', label: 'Paid out to workers' },
        ].map((s, i) => (
          <div key={i} style={{
            padding: '24px 16px',
            borderRight: i < 3 ? '0.5px solid var(--border)' : 'none'
          }}>
            <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--green)', fontFamily: 'Fraunces, serif' }}>{s.num}</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section style={{ padding: '48px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--green)', marginBottom: 6 }}>Browse categories</div>
            <h2 style={{ fontSize: 26 }}>Any skill, any level</h2>
            <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>Professional services and hands-on work, side by side</p>
          </div>
          <Link to="/jobs" style={{ fontSize: 14, color: 'var(--green)', fontWeight: 500 }}>See all →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
          {CATEGORIES.map(cat => (
            <Link key={cat.label} to={`/jobs?cat=${encodeURIComponent(cat.label)}`}>
              <div className="card" style={{ textAlign: 'center', padding: '20px 12px', position: 'relative' }}>
                <div style={{ fontSize: 24, marginBottom: 10 }}>{cat.icon}</div>
                <span className={`pill pill-${cat.type}`} style={{ marginBottom: 8, display: 'inline-block' }}>
                  {cat.type === 'pro' ? 'Pro' : 'Fundi'}
                </span>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 3 }}>{cat.label}</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{cat.count} workers</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ background: 'var(--bg-2)', padding: '48px 24px', borderTop: '0.5px solid var(--border)', borderBottom: '0.5px solid var(--border)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--green)', marginBottom: 8 }}>How it works</div>
            <h2 style={{ fontSize: 26 }}>Simple from start to finish</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, textAlign: 'center' }}>
            {[
              { n: '1', icon: '📝', title: 'Post your job', desc: 'Describe what you need. Free and takes 5 minutes.' },
              { n: '2', icon: '📬', title: 'Get proposals', desc: 'Workers apply with rates and portfolios. You choose.' },
              { n: '3', icon: '💬', title: 'Work together', desc: 'Chat, share files, set milestones — all in one place.' },
              { n: '4', icon: '💚', title: 'Pay via M-Pesa', desc: 'Release payment securely when you\'re satisfied.' },
            ].map(step => (
              <div key={step.n}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: 'var(--green-light)', color: 'var(--green)',
                  fontSize: 16, fontWeight: 600, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px',
                  fontFamily: 'Fraunces, serif'
                }}>{step.n}</div>
                <div style={{ fontSize: 22, marginBottom: 10 }}>{step.icon}</div>
                <h3 style={{ fontSize: 15, marginBottom: 6 }}>{step.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Jobs */}
      <section style={{ padding: '48px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--green)', marginBottom: 6 }}>Latest jobs</div>
            <h2 style={{ fontSize: 26 }}>Recently posted</h2>
            <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>New jobs every day — for all skill levels</p>
          </div>
          <Link to="/jobs" style={{ fontSize: 14, color: 'var(--green)', fontWeight: 500 }}>See all jobs →</Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {SAMPLE_JOBS.map(job => (
            <Link key={job.id} to={`/jobs/${job.id}`}>
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span className={`pill pill-${job.type}`}>{job.type === 'pro' ? 'Professional' : 'Fundi'}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{job.time}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>📍 {job.location}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>👥 {job.proposals} proposals</span>
                  </div>
                  <h3 style={{ fontSize: 15, fontFamily: 'Plus Jakarta Sans', fontWeight: 500, marginBottom: 10 }}>{job.title}</h3>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {job.tags.map(t => <span key={t} className="tag">{t}</span>)}
                  </div>
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--green)', marginLeft: 24, whiteSpace: 'nowrap', fontFamily: 'Fraunces, serif' }}>{job.pay}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '0 24px 56px' }}>
        <div style={{
          maxWidth: 1100, margin: '0 auto',
          background: 'var(--green)', borderRadius: 18,
          padding: '48px 40px', textAlign: 'center'
        }}>
          <h2 style={{ fontSize: 28, color: '#fff', marginBottom: 10 }}>For every Kenyan worker and every client</h2>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)', marginBottom: 28, lineHeight: 1.7 }}>
            Whether you're a fundi, a professional, or somewhere in between —<br />KenyaWorks is your place to find work and get paid.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/post-job" style={{ background: '#fff', color: 'var(--green)', padding: '12px 28px', borderRadius: 10, fontSize: 15, fontWeight: 600 }}>Post a job — it's free</Link>
            <Link to="/auth?signup=1" style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.5)', padding: '12px 28px', borderRadius: 10, fontSize: 15 }}>Create your profile</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
