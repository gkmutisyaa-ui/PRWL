import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const initials = profile?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'
  const avatarBg = ['#E1F5EE', '#E6F1FB', '#FAEEDA', '#FBEAF0'][initials.charCodeAt(0) % 4]
  const avatarColor = ['#0F6E56', '#185FA5', '#854F0B', '#993556'][initials.charCodeAt(0) % 4]

  const isActive = (path) => location.pathname === path

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)',
      borderBottom: '0.5px solid var(--border)', padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: '60px'
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 30, height: 30, background: 'var(--green)', borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 700, color: '#fff', fontFamily: 'Fraunces, serif'
        }}>K</div>
        <span style={{ fontFamily: 'Fraunces, serif', fontSize: 17, fontWeight: 600 }}>
          Kenya<span style={{ color: 'var(--green)' }}>Works</span>
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {[
          { to: '/jobs', label: 'Find work' },
          { to: '/workers', label: 'Find talent' },
        ].map(({ to, label }) => (
          <Link key={to} to={to} style={{
            padding: '6px 14px', borderRadius: 8, fontSize: 14,
            color: isActive(to) ? 'var(--green)' : 'var(--text-2)',
            background: isActive(to) ? 'var(--green-light)' : 'transparent',
            fontWeight: isActive(to) ? 500 : 400,
            transition: 'all 0.15s'
          }}>{label}</Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {user ? (
          <>
            <Link to="/post-job" className="btn btn-outline btn-sm">Post a job</Link>
            <div style={{ position: 'relative' }}>
              <button onClick={() => setMenuOpen(!menuOpen)} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'none', border: '0.5px solid var(--border-2)',
                borderRadius: 40, padding: '5px 12px 5px 6px', cursor: 'pointer'
              }}>
                <div className="avatar avatar-sm" style={{ background: avatarBg, color: avatarColor }}>{initials}</div>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{profile?.full_name?.split(' ')[0] || 'Me'}</span>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
              {menuOpen && (
                <div onClick={() => setMenuOpen(false)} style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                  background: '#fff', border: '0.5px solid var(--border)',
                  borderRadius: var(--radius-lg), padding: '6px', minWidth: 180,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 200
                }}>
                  {[
                    { to: '/dashboard', label: '📊 Dashboard' },
                    { to: `/workers/${user.id}`, label: '👤 My profile' },
                  ].map(({ to, label }) => (
                    <Link key={to} to={to} style={{
                      display: 'block', padding: '9px 12px', fontSize: 14,
                      borderRadius: 8, color: 'var(--text)',
                    }}
                    onMouseEnter={e => e.target.style.background = 'var(--bg-2)'}
                    onMouseLeave={e => e.target.style.background = 'transparent'}
                    >{label}</Link>
                  ))}
                  <hr style={{ border: 'none', borderTop: '0.5px solid var(--border)', margin: '6px 0' }} />
                  <button onClick={() => { signOut(); navigate('/') }} style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '9px 12px', fontSize: 14, borderRadius: 8,
                    background: 'none', border: 'none', color: '#A32D2D', cursor: 'pointer'
                  }}
                  onMouseEnter={e => e.target.style.background = '#FCEBEB'}
                  onMouseLeave={e => e.target.style.background = 'transparent'}
                  >Sign out</button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/auth" className="btn btn-outline btn-sm">Log in</Link>
            <Link to="/auth?signup=1" className="btn btn-primary btn-sm">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  )
}
