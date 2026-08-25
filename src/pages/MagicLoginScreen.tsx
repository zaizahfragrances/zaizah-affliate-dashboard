import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Loader2, XCircle } from 'lucide-react';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';
const BG = '#F3EEE4';

export default function MagicLoginScreen({ token, onDone }: { token: string; onDone: () => void }) {
  const { loginWithMagicToken } = useAuth();
  const { isDark } = useApp();
  const [status, setStatus] = useState<'verifying' | 'error'>('verifying');

  useEffect(() => {
    loginWithMagicToken(token)
      .then(() => onDone())
      .catch(() => setStatus('error'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const bg = isDark ? '#0b1525' : BG;
  const card = isDark ? '#0f2041' : '#fff';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, padding: 20 }}>
      <div style={{ background: card, borderRadius: 20, padding: '40px 32px', maxWidth: 380, width: '100%', textAlign: 'center', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
        {status === 'verifying' ? (
          <>
            <Loader2 size={40} className="animate-spin" style={{ color: GOLD, margin: '0 auto 20px' }} />
            <h1 style={{ color: text, fontSize: 18, fontWeight: 700, margin: 0 }}>Signing you in…</h1>
            <p style={{ color: muted, fontSize: 13, marginTop: 8 }}>Verifying your sign-in link</p>
          </>
        ) : (
          <>
            <XCircle size={40} style={{ color: '#ef4444', margin: '0 auto 20px' }} />
            <h1 style={{ color: text, fontSize: 18, fontWeight: 700, margin: 0 }}>Link expired or invalid</h1>
            <p style={{ color: muted, fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
              This sign-in link is no longer valid. Links expire after 15 minutes and can only be used once.
            </p>
            <button onClick={onDone}
              style={{ marginTop: 20, padding: '11px 24px', borderRadius: 10, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
              Back to Sign In
            </button>
          </>
        )}
      </div>
    </div>
  );
}
