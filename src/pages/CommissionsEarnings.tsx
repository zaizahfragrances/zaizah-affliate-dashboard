import { useEffect, useState } from 'react';
import { commissionsApi, affiliateApi } from '../api';
import { useApp } from '../context/AppContext';
import { Loader2, DollarSign } from 'lucide-react';
import ScrollTable from '../components/ScrollTable';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#f59e0b', APPROVED_UNPAID: '#3b82f6', PAID: '#10b981', DECLINED: '#ef4444', CLAWED_BACK: '#6b7280',
};
const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending', APPROVED_UNPAID: 'Approved', PAID: 'Paid', DECLINED: 'Declined', CLAWED_BACK: 'Clawed Back',
};
const TIER_LABELS: Record<string, string> = {
  PRESTIGE_ELITE: 'Prestige Elite', SILVER: 'Silver', GOLD: 'Gold',
};
const TIER_COLORS: Record<string, string> = {
  PRESTIGE_ELITE: GOLD, SILVER: '#94a3b8', GOLD: '#eab308',
};

interface TierConfig {
  tier: string;
  rate: number;
  minSales: number;
}

export default function CommissionsEarnings() {
  const { isDark } = useApp();
  const [data, setData] = useState<any>(null);
  const [tiers, setTiers] = useState<TierConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    affiliateApi.getTiers().then(setTiers).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    commissionsApi.getMy(statusFilter || undefined).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [statusFilter]);

  const filters = ['', 'PENDING', 'APPROVED_UNPAID', 'PAID', 'DECLINED', 'CLAWED_BACK'];

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Commissions & Earnings</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Track your commission history and tier rates</p>
      </div>

      {/* Tier table */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Commission Tiers</h2>
        </div>
        <ScrollTable>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4' }}>
              {['Tier', 'Rate', 'Min Sales'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '11px 20px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tiers.map(t => {
              const color = TIER_COLORS[t.tier] ?? GOLD;
              return (
                <tr key={t.tier} style={{ borderTop: `1px solid ${border}` }}>
                  <td style={{ padding: '12px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                      <span style={{ color, fontWeight: 700, fontSize: 13 }}>{TIER_LABELS[t.tier] ?? t.tier}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 20px', fontWeight: 800, fontSize: 15, color: text }}>{(t.rate * 100).toFixed(0)}%</td>
                  <td style={{ padding: '12px 20px', color: muted, fontSize: 13 }}>MT {t.minSales.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </ScrollTable>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {filters.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            style={{
              padding: '7px 16px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
              border: `1.5px solid ${statusFilter === s ? GOLD : border}`,
              background: statusFilter === s ? GOLD : card,
              color: statusFilter === s ? '#fff' : muted,
              transition: 'all 0.15s',
            }}>
            {s === '' ? 'All' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160 }}>
            <Loader2 size={28} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : !data?.data?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, gap: 8 }}>
            <DollarSign size={32} color={muted} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No commissions yet</p>
          </div>
        ) : (
          <ScrollTable>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4', borderBottom: `1px solid ${border}` }}>
                {['Order', 'Amount', 'Rate', 'Status', 'Date'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.data.map((c: any) => (
                <tr key={c.id} style={{ borderBottom: `1px solid ${border}` }}>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 12, color: GOLD }}>{c.order?.orderNumber}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: text }}>MT {c.amount?.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', color: muted }}>{(c.rate * 100).toFixed(0)}%</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${STATUS_COLORS[c.status] ?? '#888'}20`, color: STATUS_COLORS[c.status] ?? '#888' }}>
                      {STATUS_LABELS[c.status] ?? c.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </ScrollTable>
        )}
      </div>
    </div>
  );
}
