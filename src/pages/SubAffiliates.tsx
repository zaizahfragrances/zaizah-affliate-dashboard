import { useEffect, useState, FormEvent } from 'react';
import { affiliateApi } from '../api';
import { useApp } from '../context/AppContext';
import { Users, Loader2, UserPlus, X } from 'lucide-react';
import ScrollTable from '../components/ScrollTable';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const TIER_COLORS: Record<string, string> = {
  PRESTIGE_ELITE: '#B8892B', SILVER: '#9ca3af', GOLD: '#eab308',
};
const TIER_LABELS: Record<string, string> = {
  PRESTIGE_ELITE: 'Prestige Elite', SILVER: 'Silver', GOLD: 'Gold',
};

export default function SubAffiliates() {
  const { isDark, showToast } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const isMobile = useIsMobile();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  const load = () => {
    setLoading(true);
    affiliateApi.getSubAffiliates()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const subs: any[] = Array.isArray(data) ? data : (data?.data ?? []);
  const activeCount = subs.filter((s: any) => s.status === 'ACTIVE').length;

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Sub-Affiliates</h1>
          <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>People who signed up using your referral link, or that you've added directly</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: GOLD, color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
        >
          <UserPlus size={16} /> Add Sub-Affiliate
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14 }}>
        <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px', boxShadow: shadow }}>
          <p style={{ color: muted, fontSize: 12, margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Sub-Affiliates</p>
          <p style={{ color: text, fontSize: 28, fontWeight: 800, margin: '8px 0 0' }}>{subs.length}</p>
        </div>
        <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px', boxShadow: shadow }}>
          <p style={{ color: muted, fontSize: 12, margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active</p>
          <p style={{ color: GOLD, fontSize: 28, fontWeight: 800, margin: '8px 0 0' }}>{activeCount}</p>
        </div>
      </div>

      {/* List */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Your Network</h2>
        </div>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : subs.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, gap: 8 }}>
            <Users size={32} color={muted} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No sub-affiliates yet</p>
            <p style={{ color: muted, fontSize: 12, margin: 0 }}>Share your referral link to grow your network</p>
          </div>
        ) : (
          <ScrollTable>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4', borderBottom: `1px solid ${border}` }}>
                {['Name', 'Tier', 'Orders', 'Joined'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {subs.map((s: any) => (
                <tr key={s.id} style={{ borderBottom: `1px solid ${border}` }}>
                  <td style={{ padding: '12px 16px', fontWeight: 500, color: text }}>{s.name}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${TIER_COLORS[s.tier] ?? '#888'}20`, color: TIER_COLORS[s.tier] ?? '#888' }}>
                      {TIER_LABELS[s.tier] ?? s.tier}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', color: text }}>{s._count?.orders ?? 0}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{new Date(s.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </ScrollTable>
        )}
      </div>

      {modalOpen && (
        <InviteModal
          isDark={isDark}
          onClose={() => setModalOpen(false)}
          onInvited={() => { setModalOpen(false); load(); }}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function InviteModal({ isDark, onClose, onInvited, showToast }: {
  isDark: boolean;
  onClose: () => void;
  onInvited: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.1)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const inputBg = isDark ? '#0b1525' : '#faf8f4';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await affiliateApi.inviteSubAffiliate({ name, email, phone: phone || undefined });
      showToast(`Invite sent to ${email}`, 'success');
      onInvited();
    } catch (err: any) {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg ?? 'Failed to add sub-affiliate. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 16 }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, width: '100%', maxWidth: 420, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ color: text, fontSize: 17, fontWeight: 800, margin: 0 }}>Add Sub-Affiliate</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: muted, padding: 4 }}>
            <X size={18} />
          </button>
        </div>
        <p style={{ color: muted, fontSize: 12.5, margin: 0, lineHeight: 1.5 }}>
          They'll get an email to set their own password and start earning under your network.
        </p>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: muted, display: 'block', marginBottom: 4 }}>Full Name</label>
            <input required value={name} onChange={e => setName(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: `1px solid ${border}`, background: inputBg, color: text, fontSize: 14 }} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: muted, display: 'block', marginBottom: 4 }}>Email Address</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: `1px solid ${border}`, background: inputBg, color: text, fontSize: 14 }} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: muted, display: 'block', marginBottom: 4 }}>Phone (optional)</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+258 84 000 0000"
              style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: `1px solid ${border}`, background: inputBg, color: text, fontSize: 14 }} />
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '10px 12px', color: '#dc2626', fontSize: 12.5 }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting}
            style={{ width: '100%', padding: '12px', borderRadius: 10, border: 'none', background: GOLD, color: '#fff', fontSize: 14, fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {submitting ? <Loader2 size={16} className="animate-spin" /> : 'Send Invite'}
          </button>
        </form>
      </div>
    </div>
  );
}
