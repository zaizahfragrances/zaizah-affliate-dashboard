import { useAuth } from '../context/AuthContext';
import { Clock, XCircle, ShieldAlert, PauseCircle, LogOut } from 'lucide-react';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';
const BG = '#F3EEE4';

const COPY: Record<string, { icon: typeof Clock; title: string; body: string; accent: string }> = {
  PENDING: {
    icon: Clock,
    title: 'Your application is under review',
    body: 'Thanks for applying to become a Zaizah affiliate. Our team is reviewing your details and will notify you by email as soon as a decision is made — this usually takes 1-2 business days.',
    accent: GOLD,
  },
  REJECTED: {
    icon: XCircle,
    title: 'Your application was not approved',
    body: 'Unfortunately your affiliate application was not approved at this time.',
    accent: '#dc2626',
  },
  SUSPENDED: {
    icon: ShieldAlert,
    title: 'Your account is suspended',
    body: 'Your affiliate account has been suspended. If you believe this is a mistake, please contact support.',
    accent: '#dc2626',
  },
  INACTIVE: {
    icon: PauseCircle,
    title: 'Your account is inactive',
    body: 'Your affiliate account is currently inactive. Please contact support to reactivate it.',
    accent: '#7a8899',
  },
};

export default function AccountStatusScreen() {
  const { user, logout } = useAuth();
  const status = user?.affiliate?.status ?? 'PENDING';
  const reason = user?.affiliate?.application?.notes;
  const entry = COPY[status] ?? COPY.PENDING;
  const Icon = entry.icon;

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: BG, padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 20, boxShadow: '0 20px 60px -15px rgba(27,42,74,0.25)', padding: '40px 36px', textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', margin: '0 auto 24px',
          background: `${entry.accent}15`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={30} color={entry.accent} />
        </div>

        <h1 style={{ color: NAVY, fontSize: 22, fontWeight: 800, margin: 0 }}>{entry.title}</h1>
        <p style={{ color: '#7a8899', fontSize: 14, lineHeight: 1.6, marginTop: 12, marginBottom: 0 }}>{entry.body}</p>

        {status === 'REJECTED' && reason && (
          <div style={{ marginTop: 20, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '14px 16px', textAlign: 'left' }}>
            <p style={{ color: '#991b1b', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Reason</p>
            <p style={{ color: '#dc2626', fontSize: 13, margin: '6px 0 0', lineHeight: 1.5 }}>{reason}</p>
          </div>
        )}

        <div style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid #e8e2d6', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ color: '#7a8899', fontSize: 12, margin: 0 }}>
            Questions? Reach us at <span style={{ color: GOLD, fontWeight: 600 }}>affiliates@zaizah.com</span>
          </p>
          <button onClick={logout}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '12px', borderRadius: 12, border: `1.5px solid #e8e2d6`, background: 'transparent',
              color: NAVY, fontWeight: 600, fontSize: 13, cursor: 'pointer',
            }}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
