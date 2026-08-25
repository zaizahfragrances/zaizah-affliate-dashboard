import { useEffect, useState } from 'react';
import { reportsApi } from '../../api';
import { useApp } from '../../context/AppContext';
import { Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const PERIODS = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
];

export default function Trends() {
  const { isDark } = useApp();
  const [period, setPeriod] = useState(30);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    setLoading(true);
    reportsApi.getTrends(period)
      .then(d => setData(d.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Trends</h1>
        <div style={{ display: 'flex', gap: 6 }}>
          {PERIODS.map(p => (
            <button key={p.days} onClick={() => setPeriod(p.days)}
              style={{ padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: `1.5px solid ${period === p.days ? GOLD : border}`, background: period === p.days ? GOLD : card, color: period === p.days ? '#fff' : muted, transition: 'all 0.15s' }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px', boxShadow: shadow }}>
        <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: '0 0 16px' }}>Clicks & Orders</h2>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : data.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No data for this period</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke={border} />
              <XAxis dataKey="date" tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: card, border: `1px solid ${border}`, borderRadius: 12 }} labelStyle={{ color: text }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="clicks" stroke="#3b82f6" strokeWidth={2} dot={false} name="Clicks" />
              <Line type="monotone" dataKey="orders" stroke={GOLD} strokeWidth={2} dot={false} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px', boxShadow: shadow }}>
        <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: '0 0 16px' }}>Earnings (MT)</h2>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : data.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No data for this period</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke={border} />
              <XAxis dataKey="date" tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: card, border: `1px solid ${border}`, borderRadius: 12 }} labelStyle={{ color: text }} />
              <Line type="monotone" dataKey="earned" stroke="#10b981" strokeWidth={2} dot={false} name="Earned (MT)" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
