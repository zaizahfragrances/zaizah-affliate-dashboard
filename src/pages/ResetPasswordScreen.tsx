import { useState, type FormEvent } from 'react';
import { authApi } from '../api/auth';
import { Eye, EyeOff, Loader2, ShieldCheck, XCircle, CheckCircle2 } from 'lucide-react';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';
const CREAM = '#F3EEE4';

export default function ResetPasswordScreen({ token, onDone }: { token: string; onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'form' | 'success' | 'invalid'>('form');

  const inputStyle = {
    width: '100%', boxSizing: 'border-box' as const, padding: '10px 40px 10px 12px', borderRadius: 10,
    border: '1px solid #e2ddd4', background: '#fff', color: '#1e293b', fontSize: 14, outline: 'none',
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authApi.resetPassword(token, password);
      setStatus('success');
    } catch {
      setStatus('invalid');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflowY: 'auto', padding: 16,
      background: `radial-gradient(1200px 600px at 15% 10%, #FBF8F1 0%, ${CREAM} 45%, #ECE4D4 100%)`,
    }}>
      <div style={{ width: '100%', maxWidth: 400, borderRadius: 16, background: '#fff', padding: 32, boxShadow: '0 20px 60px -15px rgba(27,42,74,0.35)' }}>
        {status === 'form' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
              <div style={{ display: 'flex', height: 44, width: 44, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: '9999px', backgroundColor: NAVY }}>
                <ShieldCheck size={20} color={GOLD} />
              </div>
              <div>
                <h1 style={{ fontSize: 20, fontWeight: 700, color: NAVY, margin: 0 }}>Set a new password</h1>
                <p style={{ fontSize: 12, color: '#64748b', margin: '2px 0 0' }}>Choose a strong password for your Zaizah account.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label htmlFor="new-password" style={{ fontSize: 13, fontWeight: 500, color: '#475569', display: 'block', marginBottom: 6 }}>New password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="new-password"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(s => !s)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex' }}
                  >
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password" style={{ fontSize: 13, fontWeight: 500, color: '#475569', display: 'block', marginBottom: 6 }}>Confirm password</label>
                <input
                  id="confirm-password"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  style={{ ...inputStyle, paddingRight: 12 }}
                />
              </div>

              {error && (
                <div role="alert" style={{ borderRadius: 10, border: '1px solid #fecaca', background: '#fef2f2', padding: '10px 14px', fontSize: 13, color: '#dc2626' }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  borderRadius: 10, padding: '13px', fontSize: 14, fontWeight: 700, color: '#fff', border: 'none',
                  backgroundColor: NAVY, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : 'Set New Password'}
              </button>
            </form>
          </>
        )}

        {status === 'success' && (
          <div style={{ textAlign: 'center' }}>
            <CheckCircle2 size={40} color="#059669" style={{ margin: '0 auto 16px' }} />
            <h1 style={{ fontSize: 20, fontWeight: 700, color: NAVY, margin: 0 }}>Password updated</h1>
            <p style={{ marginTop: 8, fontSize: 13, color: '#64748b' }}>You can now sign in with your new password.</p>
            <button
              onClick={onDone}
              style={{ marginTop: 24, width: '100%', borderRadius: 10, padding: '13px', fontSize: 14, fontWeight: 700, color: '#fff', border: 'none', backgroundColor: NAVY, cursor: 'pointer' }}
            >
              Back to Sign In
            </button>
          </div>
        )}

        {status === 'invalid' && (
          <div style={{ textAlign: 'center' }}>
            <XCircle size={40} color="#ef4444" style={{ margin: '0 auto 16px' }} />
            <h1 style={{ fontSize: 20, fontWeight: 700, color: NAVY, margin: 0 }}>Link expired or invalid</h1>
            <p style={{ marginTop: 8, fontSize: 13, lineHeight: 1.5, color: '#64748b' }}>
              This link is no longer valid. Links expire after a set time and can only be used once.
            </p>
            <button
              onClick={onDone}
              style={{ marginTop: 24, width: '100%', borderRadius: 10, padding: '13px', fontSize: 14, fontWeight: 700, color: '#fff', border: 'none', backgroundColor: NAVY, cursor: 'pointer' }}
            >
              Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
