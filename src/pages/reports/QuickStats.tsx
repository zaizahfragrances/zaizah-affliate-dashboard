import { useEffect, useState } from 'react';
import { reportsApi } from '../../api';
import { useApp } from '../../context/AppContext';
import { Loader2, TrendingUp, ShoppingBag, DollarSign, MousePointer } from 'lucide-react';
import ScrollTable from '../../components/ScrollTable';
import { useIsMobile } from '../../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function QuickStats() {
  const { isDark } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    reportsApi.getQuickStats()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data ? [
    { label: 'Total Clicks', value: data.totalClicks?.toLocaleString() ?? '0', icon: <MousePointer size={20} />, color: '#3b82f6' },
    { label: 'Total Orders', value: data.totalOrders?.toLocaleString() ?? '0', icon: <ShoppingBag size={20} />, color: '#8b5cf6' },
    { label: 'Total Sales', value: `MT ${data.totalSales?.toLocaleString() ?? '0'}`, icon: <TrendingUp size={20} />, color: '#10b981' },
    { label: 'Total Earned', value: `MT ${data.totalEarned?.toLocaleString() ?? '0'}`, icon: <DollarSign size={20} />, color: GOLD },
    { label: 'Conversion Rate', value: `${data.conversionRate ?? '0'}%`, icon: <TrendingUp size={20} />, color: '#f59e0b' },
    { label: 'Avg Order Value', value: `MT ${data.avgOrderValue?.toLocaleString() ?? '0'}`, icon: <DollarSign size={20} />, color: '#ef4444' },
  ] : [];

  const periods = [
    { label: 'Today', clicks: data?.today?.clicks ?? 0, orders: data?.today?.orders ?? 0, earned: data?.today?.earned ?? 0 },
    { label: 'This Week', clicks: data?.week?.clicks ?? 0, orders: data?.week?.orders ?? 0, earned: data?.week?.earned ?? 0 },
    { label: 'This Month', clicks: data?.month?.clicks ?? 0, orders: data?.month?.orders ?? 0, earned: data?.month?.earned ?? 0 },
  ];

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Quick Stats</h1>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160 }}>
          <Loader2 size={28} className="animate-spin" style={{ color: GOLD }} />
        </div>
      ) : (
        <>
          {/* All-time stats */}
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: 14 }}>
            {stats.map(s => (
              <div key={s.label} style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '18px 20px', boxShadow: shadow, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color }}>
                  {s.icon}
                </div>
                <p style={{ color: muted, fontSize: 12, margin: 0 }}>{s.label}</p>
                <p style={{ color: text, fontSize: 18, fontWeight: 800, margin: 0 }}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Period breakdown */}
          <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
            <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
              <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Period Breakdown</h2>
            </div>
            <ScrollTable>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4', borderBottom: `1px solid ${border}` }}>
                  {['Period', 'Clicks', 'Orders', 'Earned'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {periods.map(p => (
                  <tr key={p.label} style={{ borderBottom: `1px solid ${border}` }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: text }}>{p.label}</td>
                    <td style={{ padding: '12px 16px', color: muted }}>{p.clicks.toLocaleString()}</td>
                    <td style={{ padding: '12px 16px', color: muted }}>{p.orders.toLocaleString()}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, color: GOLD }}>MT {p.earned.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </ScrollTable>
          </div>
        </>
      )}
    </div>
  );
}
