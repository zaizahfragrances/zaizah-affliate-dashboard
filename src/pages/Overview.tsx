import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { affiliateApi, reportsApi } from '../api';
import { refSlug } from '../config';
import { TrendingUp, DollarSign, CreditCard, Coins, Star, Copy, ArrowRight, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const TIER_NEXT: Record<string, string | null> = { PRESTIGE_ELITE: 'SILVER', SILVER: 'GOLD', GOLD: null };
const TIER_LABEL: Record<string, string> = { PRESTIGE_ELITE: 'Prestige Elite', SILVER: 'Silver', GOLD: 'Gold' };
const TIER_COLOR: Record<string, string> = { PRESTIGE_ELITE: GOLD, SILVER: '#94a3b8', GOLD: '#eab308' };

export default function Overview() {
  const { user } = useAuth();
  const { isDark, showToast, setPage } = useApp();
  const [stats, setStats] = useState<any>(null);
  const [tiers, setTiers] = useState<any[]>([]);
  const [monthlySales, setMonthlySales] = useState(0);
  const [trend, setTrend] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#ffffff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const textPrimary = isDark ? '#f0f6ff' : NAVY;
  const textMuted = isDark ? '#6a8fbc' : '#7a8899';
  const cardShadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  const affiliate = user?.affiliate;
  const tier = affiliate?.tier ?? 'PRESTIGE_ELITE';
  const nextTier = TIER_NEXT[tier];
  const nextTierConfig = nextTier ? tiers.find(t => t.tier === nextTier) : null;
  const nextTarget = nextTierConfig?.monthlyGoal ?? 0;
  const tierPct = nextTierConfig ? Math.min((monthlySales / nextTarget) * 100, 100) : 100;

  useEffect(() => {
    Promise.all([affiliateApi.getStats(), affiliateApi.getTiers(), affiliateApi.getMonthlySales(), reportsApi.getTrends(30)])
      .then(([s, t, sales, trends]) => { setStats(s); setTiers(t); setMonthlySales(sales.monthlySales ?? 0); setTrend(trends?.data ?? []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function copyLink() {
    navigator.clipboard.writeText(affiliate?.referralLink ?? refSlug(affiliate?.referralCode ?? ''));
    showToast('Referral link copied!');
  }

  const kpis = [
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: <TrendingUp size={20} />, accent: '#3b82f6' },
    { label: 'Lifetime Commission', value: `MT ${(stats?.lifetimeCommission ?? 0).toLocaleString()}`, icon: <DollarSign size={20} />, accent: GOLD },
    { label: 'Available Balance', value: `MT ${(affiliate?.unpaidBalance ?? 0).toLocaleString()}`, icon: <CreditCard size={20} />, accent: '#10b981' },
    { label: 'Coins Balance', value: (affiliate?.coinsBalance ?? 0).toLocaleString(), icon: <Coins size={20} />, accent: '#f59e0b' },
    { label: 'Pending Payout', value: `MT ${(stats?.pendingPayout ?? 0).toLocaleString()}`, icon: <Star size={20} />, accent: '#8b5cf6' },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300, background: bg }}>
        <Loader2 size={32} className="animate-spin" style={{ color: GOLD }} />
      </div>
    );
  }

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: isMobile ? 14 : 0 }}>
        <div>
          <h1 style={{ color: textPrimary, fontSize: 22, fontWeight: 800, margin: 0 }}>
            Welcome back, {affiliate?.name?.split(' ')[0] ?? 'Affiliate'} 👋
          </h1>
          <p style={{ color: textMuted, fontSize: 13, marginTop: 4 }}>
            <span style={{ color: GOLD, fontWeight: 600 }}>{affiliate?.referralCode}</span>
            &nbsp;·&nbsp;
            <span style={{ background: `${TIER_COLOR[tier]}22`, color: TIER_COLOR[tier], padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700 }}>{TIER_LABEL[tier] ?? tier}</span>
            &nbsp;·&nbsp;
            <span style={{ background: '#f59e0b22', color: '#f59e0b', padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600 }}>{affiliate?.status ?? 'PENDING'}</span>
          </p>
        </div>
        <button onClick={copyLink}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '9px 18px', borderRadius: 10, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer', width: isMobile ? '100%' : 'auto' }}>
          <Copy size={15} /> Copy Referral Link
        </button>
      </div>

      {/* ── KPI Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)', gap: 14 }}>
        {kpis.map(k => (
          <div key={k.label} style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '18px 20px', boxShadow: cardShadow }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: `${k.accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14, color: k.accent }}>
              {k.icon}
            </div>
            <p style={{ color: textMuted, fontSize: 12, margin: 0, fontWeight: 500 }}>{k.label}</p>
            <p style={{ color: textPrimary, fontSize: 20, fontWeight: 800, margin: '4px 0 0', letterSpacing: '-0.3px' }}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* ── Chart + Tier ── */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 320px', gap: 16 }}>

        {/* Chart */}
        <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px 24px', boxShadow: cardShadow }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ color: textPrimary, fontSize: 15, fontWeight: 700, margin: 0 }}>Commission Trend</h2>
            <span style={{ fontSize: 12, color: textMuted }}>Last 30 days</span>
          </div>
          {trend.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
              <p style={{ color: textMuted, fontSize: 13, margin: 0 }}>No earnings data for this period</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trend} margin={{ top: 4, right: 4, bottom: 4, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.05)' : '#f0ead8'} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: textMuted }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: textMuted }} axisLine={false} tickLine={false} width={40} />
                <Tooltip
                  contentStyle={{ background: card, border: `1px solid ${border}`, borderRadius: 10, fontSize: 12, color: textPrimary }}
                  labelStyle={{ color: textPrimary, fontWeight: 600 }}
                />
                <Line type="monotone" dataKey="earned" stroke={GOLD} strokeWidth={2.5} dot={false} activeDot={{ r: 6, fill: GOLD }} name="Earned (MT)" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Tier Progress */}
        <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px 22px', boxShadow: cardShadow, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <h2 style={{ color: textPrimary, fontSize: 15, fontWeight: 700, margin: 0 }}>Tier Progress</h2>

          {/* Current tier */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: `${TIER_COLOR[tier]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Star size={22} style={{ color: TIER_COLOR[tier] }} />
            </div>
            <div>
              <div style={{ color: TIER_COLOR[tier], fontSize: 18, fontWeight: 800 }}>{TIER_LABEL[tier] ?? tier}</div>
              {nextTierConfig && <div style={{ color: textMuted, fontSize: 12 }}>Next: {TIER_LABEL[nextTier!] ?? nextTier}</div>}
              {!nextTierConfig && <div style={{ color: '#10b981', fontSize: 12, fontWeight: 600 }}>Max tier reached!</div>}
            </div>
          </div>

          {/* Progress bar */}
          {nextTierConfig && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: textMuted, marginBottom: 8 }}>
                <span>MT {monthlySales.toLocaleString()}</span>
                <span>MT {nextTarget.toLocaleString()}</span>
              </div>
              <div style={{ height: 8, borderRadius: 8, background: isDark ? 'rgba(255,255,255,0.08)' : '#ede8e0', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 8, width: `${tierPct}%`, background: `linear-gradient(90deg, ${GOLD}, #d4a235)`, transition: 'width 0.8s ease' }} />
              </div>
              <p style={{ fontSize: 11, color: textMuted, marginTop: 6 }}>
                MT {(nextTarget - monthlySales).toLocaleString()} more this month to reach {TIER_LABEL[nextTier!] ?? nextTier}
              </p>
            </div>
          )}

          {/* Quick actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
            <button onClick={copyLink}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, border: 'none', background: `${GOLD}16`, color: GOLD, fontSize: 13, fontWeight: 600, cursor: 'pointer', width: '100%' }}>
              <Copy size={14} /> Copy Referral Link
            </button>
            <button onClick={() => setPage('payouts')}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, border: `1px solid ${border}`, background: 'transparent', color: textPrimary, fontSize: 13, fontWeight: 600, cursor: 'pointer', width: '100%' }}>
              <CreditCard size={14} /> Request Payout
              <ArrowRight size={13} style={{ marginLeft: 'auto' }} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Manager card ── */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '18px 22px', boxShadow: cardShadow, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ color: GOLD, fontWeight: 800, fontSize: 16 }}>Z</span>
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ color: textPrimary, fontWeight: 600, fontSize: 14, margin: 0 }}>Your Affiliate Manager</p>
          <p style={{ color: textMuted, fontSize: 12, marginTop: 2 }}>Zaizah Support Team · support@zaizah.com</p>
        </div>
        <button onClick={() => setPage('support')}
          style={{ padding: '9px 20px', borderRadius: 10, border: 'none', background: NAVY, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
          Get Help
        </button>
      </div>

    </div>
  );
}
