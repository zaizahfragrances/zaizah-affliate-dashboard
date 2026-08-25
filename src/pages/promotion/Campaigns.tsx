import { useEffect, useState } from 'react';
import { campaignsApi } from '../../api';
import { useApp } from '../../context/AppContext';
import { Megaphone, Loader2 } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const STATUS_COLORS: Record<string, string> = {
  DRAFT: '#6b7280', ACTIVE: '#10b981', PAUSED: '#f59e0b', ENDED: '#ef4444',
};

export default function Campaigns() {
  const { isDark } = useApp();
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    campaignsApi.getActive()
      .then(d => setCampaigns(d.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Campaigns</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Active promotions and special offers</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160 }}>
          <Loader2 size={28} className="animate-spin" style={{ color: GOLD }} />
        </div>
      ) : campaigns.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, gap: 8, background: card, borderRadius: 16, border: `1px solid ${border}`, boxShadow: shadow }}>
          <Megaphone size={32} color={muted} />
          <p style={{ color: muted, fontSize: 13, margin: 0 }}>No active campaigns</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {campaigns.map((c: any) => (
            <div key={c.id} style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px', boxShadow: shadow, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>{c.name}</h2>
                  <p style={{ color: muted, fontSize: 13, marginTop: 4, marginBottom: 0 }}>{c.description}</p>
                </div>
                <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${STATUS_COLORS[c.status] ?? '#888'}20`, color: STATUS_COLORS[c.status] ?? '#888', flexShrink: 0 }}>
                  {c.status}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
                <div style={{ borderRadius: 12, padding: '12px 16px', background: isDark ? '#0d1c38' : '#faf8f4' }}>
                  <p style={{ color: muted, fontSize: 11, margin: 0, fontWeight: 600 }}>Commission Boost</p>
                  <p style={{ color: GOLD, fontSize: 18, fontWeight: 800, margin: '4px 0 0' }}>
                    {c.bonusRate ? `+${(c.bonusRate * 100).toFixed(0)}%` : 'Standard'}
                  </p>
                </div>
                <div style={{ borderRadius: 12, padding: '12px 16px', background: isDark ? '#0d1c38' : '#faf8f4' }}>
                  <p style={{ color: muted, fontSize: 11, margin: 0, fontWeight: 600 }}>Ends</p>
                  <p style={{ color: text, fontSize: 14, fontWeight: 600, margin: '4px 0 0' }}>
                    {c.endDate ? new Date(c.endDate).toLocaleDateString() : 'Ongoing'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
