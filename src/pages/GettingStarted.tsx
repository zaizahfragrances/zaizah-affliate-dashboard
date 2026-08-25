import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, Circle, Copy, Loader2 } from 'lucide-react';
import { refSlug } from '../config';
import { ordersApi, payoutsApi } from '../api';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function GettingStarted() {
  const { isDark, showToast, navigate } = useApp();
  const { user } = useAuth();
  const [hasOrder, setHasOrder] = useState(false);
  const [hasPayout, setHasPayout] = useState(false);
  const [loading, setLoading] = useState(true);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  const code = user?.affiliate?.referralCode ?? '';
  const link = refSlug(code);

  useEffect(() => {
    Promise.all([
      ordersApi.getMyOrders(1, 1).then(r => setHasOrder((r.total ?? 0) > 0)),
      payoutsApi.getMy(1).then(r => setHasPayout((r.total ?? 0) > 0)),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function copyLink() {
    navigator.clipboard.writeText(link);
    showToast('Referral link copied!');
  }

  const hasProfile = Boolean(user?.affiliate?.phone);

  const steps = [
    { title: 'Create your account', desc: 'You\'re already here! Account created successfully.', done: true },
    { title: 'Complete your profile', desc: 'Add your phone number so we can reach you about payouts.', done: hasProfile, action: !hasProfile ? () => navigate('settings') : undefined },
    { title: 'Get your referral link', desc: 'Share your unique referral link with your audience.', done: Boolean(code), action: () => copyLink() },
    { title: 'Make your first sale', desc: 'Drive traffic and earn commissions on every order.', done: hasOrder },
    { title: 'Request your first payout', desc: 'Once you have an approved balance, request a payout.', done: hasPayout, action: !hasPayout ? () => navigate('payouts') : undefined },
  ];

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>

      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Getting Started</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Follow these steps to start earning with Zaizah</p>
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
            <Loader2 size={22} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : steps.map((step, i) => (
          <div key={i}
            onClick={step.action}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 14, background: card, borderRadius: 14,
              border: `1px solid ${border}`, padding: '16px 20px', boxShadow: shadow,
              cursor: step.action ? 'pointer' : 'default',
            }}>
            <div style={{ flexShrink: 0, marginTop: 2 }}>
              {step.done
                ? <CheckCircle2 size={22} color="#10b981" />
                : <Circle size={22} color={muted} />}
            </div>
            <div>
              <p style={{ color: step.done ? muted : text, fontWeight: 600, fontSize: 14, margin: 0, textDecoration: step.done ? 'line-through' : 'none' }}>{step.title}</p>
              <p style={{ color: muted, fontSize: 13, marginTop: 4, marginBottom: 0 }}>{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Referral card */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px 22px', boxShadow: shadow }}>
        <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: '0 0 14px' }}>Your Referral Link</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: isDark ? '#0d1c38' : '#faf8f4', borderRadius: 10, border: `1px solid ${border}`, padding: '10px 14px', marginBottom: 14 }}>
          <span style={{ flex: 1, color: GOLD, fontSize: 13, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link}</span>
          <button onClick={copyLink} style={{ background: 'none', border: 'none', cursor: 'pointer', color: muted, display: 'flex', flexShrink: 0 }}><Copy size={15} /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button onClick={copyLink} style={{ padding: '10px', borderRadius: 10, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
            Copy Link
          </button>
          <button onClick={() => navigate('referral-tools')} style={{ padding: '10px', borderRadius: 10, border: `1px solid ${border}`, background: 'transparent', color: text, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
            More Tools
          </button>
        </div>
      </div>

      {/* Tips */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px 22px', boxShadow: shadow }}>
        <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: '0 0 14px' }}>Tips to Earn More</h2>
        {[
          'Share on social media — Instagram, TikTok, Facebook',
          'Create content reviews of Zaizah fragrances',
          'Reach Silver tier for a higher commission rate',
          'Referrals earn you a 5% recruiter bonus on their sales',
        ].map((tip, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: GOLD, marginTop: 6, flexShrink: 0 }} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>{tip}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
