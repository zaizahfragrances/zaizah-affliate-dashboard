import { useEffect, useState } from 'react';
import { ordersApi, affiliateApi } from '../api';
import { useApp } from '../context/AppContext';
import { Package, Loader2 } from 'lucide-react';
import ScrollTable from '../components/ScrollTable';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const ORDER_COLORS: Record<string, string> = {
  CONFIRMED: '#3b82f6', SHIPPED: '#8b5cf6', DELIVERED: '#10b981',
  PENDING: '#f59e0b', RETURNED: '#ef4444', CANCELLED: '#6b7280',
};
const COMM_COLORS: Record<string, string> = {
  PENDING: '#f59e0b', APPROVED_UNPAID: '#3b82f6', PAID: '#10b981',
  DECLINED: '#ef4444', CLAWED_BACK: '#6b7280',
};

export default function SalesOrders() {
  const { isDark } = useApp();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<{ totalOrders: number; lifetimeCommission: number } | null>(null);
  const isMobile = useIsMobile();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    setLoading(true);
    ordersApi.getMyOrders(page).then(d => { setOrders(d.data); setTotal(d.total); }).catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    affiliateApi.getStats().then(setStats).catch(() => {});
  }, []);

  const filtered = orders.filter(o =>
    o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer?.toLowerCase().includes(search.toLowerCase())
  );
  // "This page" totals — used only for the page-scoped value card below,
  // never presented as a lifetime figure (that comes from affiliateApi.getStats()).
  const pageValue = filtered.reduce((s, o) => s + (o.orderValue ?? 0), 0);

  const badge = (label: string, color: string) => (
    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${color}20`, color }}>{label}</span>
  );

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Sales & Orders</h1>
          <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>All orders from your referral links</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: card, border: `1px solid ${border}`, borderRadius: 10, padding: '8px 14px' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={muted} strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search orders…"
            style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 13, color: text, width: 180 }} />
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 14 }}>
        {[
          { label: 'Total Orders (Lifetime)', value: stats ? stats.totalOrders.toLocaleString() : '—' },
          { label: 'This Page — Order Value', value: `MT ${pageValue.toLocaleString()}` },
          { label: 'Commission Earned (Lifetime)', value: stats ? `MT ${stats.lifetimeCommission.toLocaleString()}` : '—' },
        ].map(s => (
          <div key={s.label} style={{ background: card, borderRadius: 14, border: `1px solid ${border}`, padding: '16px 20px', boxShadow: shadow }}>
            <p style={{ color: muted, fontSize: 12, margin: 0 }}>{s.label}</p>
            <p style={{ color: text, fontSize: 20, fontWeight: 800, margin: '4px 0 0' }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160 }}>
            <Loader2 size={28} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, gap: 8 }}>
            <Package size={32} color={muted} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No orders yet</p>
          </div>
        ) : (
          <ScrollTable>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4', borderBottom: `1px solid ${border}` }}>
                {['Order #', 'Customer', 'Value', 'Commission', 'Order Status', 'Comm. Status', 'Date'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.id} style={{ borderBottom: `1px solid ${border}` }}>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 12, color: GOLD }}>{o.orderNumber}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 500, color: text }}>{o.customer}</td>
                  <td style={{ padding: '12px 16px', color: text }}>MT {o.orderValue?.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: GOLD }}>MT {o.commissions?.[0]?.amount?.toLocaleString() ?? 0}</td>
                  <td style={{ padding: '12px 16px' }}>{badge(o.orderStatus, ORDER_COLORS[o.orderStatus] ?? '#888')}</td>
                  <td style={{ padding: '12px 16px' }}>{badge(o.commissions?.[0]?.status ?? 'N/A', COMM_COLORS[o.commissions?.[0]?.status] ?? '#888')}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </ScrollTable>
        )}
      </div>

      {total > 20 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            style={{ padding: '7px 16px', borderRadius: 8, border: `1px solid ${border}`, background: card, color: text, fontSize: 13, cursor: 'pointer', opacity: page === 1 ? 0.4 : 1 }}>Prev</button>
          <span style={{ color: muted, fontSize: 13 }}>Page {page}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={orders.length < 20}
            style={{ padding: '7px 16px', borderRadius: 8, border: `1px solid ${border}`, background: card, color: text, fontSize: 13, cursor: 'pointer', opacity: orders.length < 20 ? 0.4 : 1 }}>Next</button>
        </div>
      )}
    </div>
  );
}
