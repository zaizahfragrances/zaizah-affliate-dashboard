import { useEffect, useState } from 'react';
import { reportsApi } from '../../api';
import { useApp } from '../../context/AppContext';
import { Loader2, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import ScrollTable from '../../components/ScrollTable';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function ChannelStats() {
  const { isDark } = useApp();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    reportsApi.getChannelStats()
      .then(d => setData(d.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Channel Stats</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Performance breakdown by traffic source</p>
      </div>

      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px', boxShadow: shadow }}>
        <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: '0 0 16px' }}>Clicks by Channel</h2>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : data.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, gap: 8 }}>
            <BarChart2 size={32} color={muted} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No channel data yet</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke={border} />
              <XAxis dataKey="channel" tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: card, border: `1px solid ${border}`, borderRadius: 12 }} labelStyle={{ color: text }} />
              <Bar dataKey="clicks" fill={GOLD} radius={[4, 4, 0, 0]} name="Clicks" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Channel table */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Channel Breakdown</h2>
        </div>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : data.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No data</p>
          </div>
        ) : (
          <ScrollTable>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4', borderBottom: `1px solid ${border}` }}>
                {['Channel', 'Clicks', 'Orders', 'Conversion', 'Earned'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((c: any) => (
                <tr key={c.channel} style={{ borderBottom: `1px solid ${border}` }}>
                  <td style={{ padding: '12px 16px', fontWeight: 500, color: text }}>{c.channel}</td>
                  <td style={{ padding: '12px 16px', color: muted }}>{c.clicks?.toLocaleString() ?? 0}</td>
                  <td style={{ padding: '12px 16px', color: muted }}>{c.orders?.toLocaleString() ?? 0}</td>
                  <td style={{ padding: '12px 16px', color: muted }}>{c.conversion ?? 0}%</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: GOLD }}>MT {c.earned?.toLocaleString() ?? 0}</td>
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
