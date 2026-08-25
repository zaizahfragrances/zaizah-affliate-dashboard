import { useEffect, useState } from 'react';
import { reportsApi } from '../../api';
import { useApp } from '../../context/AppContext';
import { Loader2, MousePointer } from 'lucide-react';
import ScrollTable from '../../components/ScrollTable';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function RawClicks() {
  const { isDark } = useApp();
  const [clicks, setClicks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    setLoading(true);
    reportsApi.getRawClicks(page)
      .then(d => { setClicks(d.data ?? []); setTotal(d.total ?? 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Raw Clicks</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Individual click events from your referral links</p>
      </div>

      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160 }}>
            <Loader2 size={28} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : clicks.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, gap: 8 }}>
            <MousePointer size={32} color={muted} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No clicks yet</p>
            <p style={{ color: muted, fontSize: 12, margin: 0 }}>Share your referral link to get clicks</p>
          </div>
        ) : (
          <ScrollTable>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: isDark ? '#0d1c38' : '#faf8f4', borderBottom: `1px solid ${border}` }}>
                {['IP', 'Country', 'Device', 'Source', 'Landing Page', 'Date'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clicks.map((c: any, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${border}` }}>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 12, color: muted }}>{c.ip ?? '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: text }}>{c.country ?? '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{c.device ?? '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{c.source ?? '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.landingPage ?? '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: muted }}>{new Date(c.createdAt).toLocaleString()}</td>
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
          <button onClick={() => setPage(p => p + 1)} disabled={clicks.length < 20}
            style={{ padding: '7px 16px', borderRadius: 8, border: `1px solid ${border}`, background: card, color: text, fontSize: 13, cursor: 'pointer', opacity: clicks.length < 20 ? 0.4 : 1 }}>Next</button>
        </div>
      )}
    </div>
  );
}
