import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { ExternalLink, Copy, Lock } from 'lucide-react';
import { refLink, refSlug } from '../../config';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function LandingPages() {
  const { isDark, showToast } = useApp();
  const { user } = useAuth();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  const code = user?.affiliate?.referralCode ?? '';
  const tier = user?.affiliate?.tier ?? 'PRESTIGE_ELITE';
  const hasSilver = ['SILVER', 'GOLD'].includes(tier);
  const hasGold = tier === 'GOLD';

  const pages = [
    { name: 'Main Store', desc: 'Full product catalogue', url: refSlug(code), available: true },
    { name: 'Summer Collection 2025', desc: 'Seasonal campaign page', url: refLink(code, '/summer-2025'), available: true },
    { name: 'Custom Landing Page', desc: 'Your personalized Zaizah page (Silver+)', url: refLink(code, `/a/${code}`).replace('?ref=', ''), available: hasSilver, locked: !hasSilver, lockMsg: 'Reach Silver tier to unlock' },
    { name: 'VIP Gift Page', desc: 'Luxury gift set collection (Gold)', url: refLink(code, '/vip'), available: hasGold, locked: !hasGold, lockMsg: 'Reach Gold tier to unlock' },
  ];

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Landing Pages</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Pre-built pages you can share directly</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {pages.map(p => (
          <div key={p.name} style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px', boxShadow: shadow, opacity: p.locked ? 0.6 : 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <p style={{ color: text, fontSize: 14, fontWeight: 600, margin: 0 }}>{p.name}</p>
                  {p.locked && <Lock size={13} color={muted} />}
                </div>
                <p style={{ color: muted, fontSize: 12, marginTop: 4, marginBottom: 0 }}>
                  {p.locked ? (p as any).lockMsg : p.desc}
                </p>
              </div>
              {!p.locked && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <button onClick={() => { navigator.clipboard.writeText(p.url); showToast('Link copied!'); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: muted, display: 'flex' }}>
                    <Copy size={15} />
                  </button>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" style={{ color: muted, display: 'flex' }}>
                    <ExternalLink size={15} />
                  </a>
                </div>
              )}
            </div>
            {!p.locked && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, border: `1px solid ${border}`, background: isDark ? '#0d1c38' : '#faf8f4' }}>
                <span style={{ flex: 1, color: GOLD, fontSize: 12, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.url}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
