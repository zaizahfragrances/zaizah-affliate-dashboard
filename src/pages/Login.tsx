import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/auth';
import { publicApi } from '../api';
import { Eye, EyeOff, Loader2, ArrowRight, Check, Mail, KeyRound, CheckCircle2 } from 'lucide-react';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';
const BG = '#F3EEE4';

export default function Login({ onRegister }: { onRegister: () => void }) {
  const { login } = useAuth();
  const [mode, setMode] = useState<'password' | 'magic'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [magicSent, setMagicSent] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => {
    // Default to "open" so a slow/failed check never blocks a legitimate
    // applicant — only disable the CTA once the backend explicitly confirms closed.
    publicApi.getRegistrationStatus()
      .then(({ open }) => setRegistrationOpen(open))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.message?.message ?? err.response?.data?.message ?? 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLinkRequest(e: FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError('');
    try {
      await authApi.requestMagicLink(email);
      setMagicSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function switchMode(next: 'password' | 'magic') {
    setMode(next);
    setError('');
    setMagicSent(false);
  }

  function focusBorder(e: React.FocusEvent<HTMLInputElement>) {
    e.currentTarget.style.borderColor = GOLD;
    e.currentTarget.style.boxShadow = `0 0 0 3px ${GOLD}20`;
  }
  function blurBorder(e: React.FocusEvent<HTMLInputElement>) {
    e.currentTarget.style.borderColor = '#dde3ec';
    e.currentTarget.style.boxShadow = 'none';
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: BG }}>

      {/* ── Left panel ── */}
      {!isMobile && (
      <div style={{
        width: '45%',
        minWidth: 380,
        background: NAVY,
        display: 'flex',
        flexDirection: 'column',
        padding: '48px',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        {/* Decorative blobs */}
        <div style={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: `${GOLD}18`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: -40, right: -60, width: 220, height: 220, borderRadius: '50%', background: `${GOLD}08`, pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative', zIndex: 1 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>Z</span>
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 18, lineHeight: 1.2 }}>Zaizah</div>
            <div style={{ color: `${GOLD}99`, fontSize: 12 }}>Zaizah Prestige Club</div>
          </div>
        </div>

        {/* Main copy — pushed to middle/bottom */}
        <div style={{ marginTop: 'auto', marginBottom: 40, position: 'relative', zIndex: 1 }}>
          <h1 style={{ color: '#fff', fontSize: 38, fontWeight: 800, lineHeight: 1.2, margin: 0 }}>
            Earn with every<br />
            <span style={{ color: GOLD }}>fragrance sold.</span>
          </h1>
          <p style={{ color: '#8aa4be', fontSize: 14, marginTop: 16, lineHeight: 1.7, marginBottom: 36 }}>
            Mozambique's premier fragrance affiliate program.<br />Earn up to 20% commission on every sale.
          </p>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 36 }}>
            {[{ v: '20%', l: 'Max Commission' }, { v: '5%', l: 'Recruiter Bonus' }, { v: '3 Tiers', l: 'Earn Levels' }].map(s => (
              <div key={s.l} style={{ flex: 1, background: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: '14px 12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ color: GOLD, fontSize: 20, fontWeight: 800 }}>{s.v}</div>
                <div style={{ color: '#4a6a8a', fontSize: 11, marginTop: 2 }}>{s.l}</div>
              </div>
            ))}
          </div>

          {/* Tier ladder */}
          <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '18px 20px' }}>
            <div style={{ color: '#8aa4be', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
              Commission Tiers
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { name: 'Prestige Elite', rate: '10%', note: 'Starting tier' },
                { name: 'Silver', rate: '15%', note: 'MT 40,000+ monthly' },
                { name: 'Gold', rate: '20%', note: 'MT 70,000+ monthly' },
              ].map(t => (
                <div key={t.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#e2ecf5', fontSize: 13, fontWeight: 600 }}>{t.name}</span>
                  <span style={{ color: GOLD, fontSize: 13, fontWeight: 700 }}>{t.rate}</span>
                  <span style={{ color: '#4a6a8a', fontSize: 11 }}>{t.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ color: '#2d4a6a', fontSize: 11, position: 'relative', zIndex: 1 }}>
          © {new Date().getFullYear()} Zaizah Fragrances · All rights reserved
        </div>
      </div>
      )}

      {/* ── Right panel ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? '32px 20px' : '48px 40px', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Heading */}
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ color: NAVY, fontSize: 30, fontWeight: 800, margin: 0 }}>Welcome back</h2>
            <p style={{ color: '#8a9ab0', fontSize: 14, marginTop: 6, marginBottom: 0 }}>Sign in to your affiliate dashboard</p>
          </div>

          {/* Mode toggle */}
          <div style={{ display: 'flex', gap: 6, background: '#f0ebe0', borderRadius: 12, padding: 4, marginBottom: 24 }}>
            <button type="button" onClick={() => switchMode('password')}
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, background: mode === 'password' ? '#fff' : 'transparent', color: mode === 'password' ? NAVY : '#8a9ab0', boxShadow: mode === 'password' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>
              <KeyRound size={14} /> Password
            </button>
            <button type="button" onClick={() => switchMode('magic')}
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, background: mode === 'magic' ? '#fff' : 'transparent', color: mode === 'magic' ? NAVY : '#8a9ab0', boxShadow: mode === 'magic' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>
              <Mail size={14} /> Magic Link
            </button>
          </div>

          {mode === 'password' ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Email Address</label>
                <input
                  type="email" value={email} required
                  onChange={e => setEmail(e.target.value)}
                  onFocus={focusBorder} onBlur={blurBorder}
                  placeholder="you@example.com"
                  style={{ width: '100%', padding: '14px 16px', borderRadius: 12, border: '1.5px solid #dde3ec', background: '#fff', fontSize: 14, color: NAVY, outline: 'none', transition: 'all 0.2s', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Password</label>
                  <span
                    onClick={() => switchMode('magic')}
                    style={{ fontSize: 12, color: GOLD, cursor: 'pointer', fontWeight: 600 }}
                  >
                    Forgot password?
                  </span>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw ? 'text' : 'password'} value={password} required
                    onChange={e => setPassword(e.target.value)}
                    onFocus={focusBorder} onBlur={blurBorder}
                    placeholder="Enter your password"
                    style={{ width: '100%', padding: '14px 48px 14px 16px', borderRadius: 12, border: '1.5px solid #dde3ec', background: '#fff', fontSize: 14, color: NAVY, outline: 'none', transition: 'all 0.2s', boxSizing: 'border-box' }}
                  />
                  <button type="button" onClick={() => setShowPw(s => !s)}
                    style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex' }}>
                    {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '12px 16px', color: '#dc2626', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span>⚠</span> {error}
                </div>
              )}

              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '15px', borderRadius: 12, border: 'none', background: `linear-gradient(135deg, ${NAVY} 0%, #2a3f6a 100%)`, color: '#fff', fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: `0 4px 20px ${NAVY}44`, transition: 'all 0.2s' }}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : <><span>Sign In</span> <ArrowRight size={16} /></>}
              </button>
            </form>
          ) : magicSent ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <CheckCircle2 size={44} style={{ color: '#22c55e', margin: '0 auto 16px' }} />
              <h3 style={{ color: NAVY, fontSize: 16, fontWeight: 700, margin: 0 }}>Check your inbox</h3>
              <p style={{ color: '#8a9ab0', fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
                If <strong style={{ color: NAVY }}>{email}</strong> is a registered affiliate account, we've sent a sign-in link. It expires in 15 minutes.
              </p>
              <button type="button" onClick={() => setMagicSent(false)}
                style={{ marginTop: 16, background: 'none', border: 'none', cursor: 'pointer', color: GOLD, fontSize: 13, fontWeight: 600 }}>
                Use a different email
              </button>
            </div>
          ) : (
            <form onSubmit={handleMagicLinkRequest} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Email Address</label>
                <input
                  type="email" value={email} required
                  onChange={e => setEmail(e.target.value)}
                  onFocus={focusBorder} onBlur={blurBorder}
                  placeholder="you@example.com"
                  style={{ width: '100%', padding: '14px 16px', borderRadius: 12, border: '1.5px solid #dde3ec', background: '#fff', fontSize: 14, color: NAVY, outline: 'none', transition: 'all 0.2s', boxSizing: 'border-box' }}
                />
                <p style={{ color: '#8a9ab0', fontSize: 12, marginTop: 8, marginBottom: 0 }}>We'll email you a one-time link to sign in — no password needed.</p>
              </div>

              {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '12px 16px', color: '#dc2626', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span>⚠</span> {error}
                </div>
              )}

              <button type="submit" disabled={loading || !email}
                style={{ width: '100%', padding: '15px', borderRadius: 12, border: 'none', background: `linear-gradient(135deg, ${NAVY} 0%, #2a3f6a 100%)`, color: '#fff', fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading || !email ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: `0 4px 20px ${NAVY}44`, transition: 'all 0.2s' }}>
                {loading ? <Loader2 size={18} className="animate-spin" /> : <><span>Send Magic Link</span> <ArrowRight size={16} /></>}
              </button>
            </form>
          )}

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '28px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#e2ddd4' }} />
            <span style={{ fontSize: 12, color: '#b0a898', fontWeight: 500 }}>New to Zaizah?</span>
            <div style={{ flex: 1, height: 1, background: '#e2ddd4' }} />
          </div>

          {/* Register CTA */}
          {registrationOpen ? (
            <button onClick={onRegister}
              style={{ width: '100%', padding: '14px', borderRadius: 12, border: `2px solid ${GOLD}`, background: 'transparent', color: GOLD, fontSize: 14, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}>
              Apply to become an affiliate →
            </button>
          ) : (
            <div style={{ width: '100%', padding: '14px', borderRadius: 12, border: '2px solid #e2ddd4', background: '#f3f0ea', color: '#9a9284', fontSize: 14, fontWeight: 600, textAlign: 'center' }}>
              Applications are closed at this time
            </div>
          )}

          {/* Trust */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginTop: 24 }}>
            {['Secure Login', 'MT Payouts', '24/7 Support'].map(b => (
              <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Check size={12} color="#22c55e" />
                <span style={{ fontSize: 12, color: '#9aabb8' }}>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
