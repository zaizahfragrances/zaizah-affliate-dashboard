import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Copy, ExternalLink } from 'lucide-react';
import { refLink, refSlug, STORE_URL } from '../../config';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function BannersLinks() {
  const { isDark, showToast } = useApp();
  const { user } = useAuth();

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  const code = user?.affiliate?.referralCode ?? '';

  const links = [
    { label: 'Homepage', url: refSlug(code) },
    { label: "Women's Collection", url: refLink(code, '/women') },
    { label: "Men's Collection", url: refLink(code, '/men') },
    { label: 'New Arrivals', url: refLink(code, '/new') },
    { label: 'Best Sellers', url: refLink(code, '/best-sellers') },
    { label: 'Gift Sets', url: refLink(code, '/gifts') },
  ];

  const bannerSizes = [
    { name: 'Square', size: '300x250', embed: `<a href="${refSlug(code)}"><img src="${STORE_URL}/banners/300x250.jpg" width="300" height="250" /></a>` },
    { name: 'Leaderboard', size: '728x90', embed: `<a href="${refSlug(code)}"><img src="${STORE_URL}/banners/728x90.jpg" width="728" height="90" /></a>` },
    { name: 'Wide', size: '160x600', embed: `<a href="${refSlug(code)}"><img src="${STORE_URL}/banners/160x600.jpg" width="160" height="600" /></a>` },
  ];

  function copy(val: string, label: string) {
    navigator.clipboard.writeText(val);
    showToast(`${label} copied!`);
  }

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Banners & Links</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Pre-built links and embed codes for your website</p>
      </div>

      {/* Deep links */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Deep Links</h2>
        </div>
        {links.map((l, i) => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: i < links.length - 1 ? `1px solid ${border}` : 'none', gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: text, fontSize: 14, fontWeight: 500, margin: 0 }}>{l.label}</p>
              <p style={{ color: muted, fontSize: 11, marginTop: 2, marginBottom: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.url}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
              <button onClick={() => copy(l.url, l.label + ' link')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: muted, display: 'flex' }}>
                <Copy size={14} />
              </button>
              <a href={l.url} target="_blank" rel="noopener noreferrer" style={{ color: muted, display: 'flex' }}>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* HTML banners */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>HTML Banner Codes</h2>
        </div>
        {bannerSizes.map((b, i) => (
          <div key={b.name} style={{ padding: '16px 20px', borderBottom: i < bannerSizes.length - 1 ? `1px solid ${border}` : 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ color: text, fontSize: 14, fontWeight: 500, margin: 0 }}>{b.name} ({b.size})</p>
              <button onClick={() => copy(b.embed, b.name + ' embed')}
                style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer', color: GOLD, fontSize: 12, fontWeight: 600 }}>
                <Copy size={12} /> Copy HTML
              </button>
            </div>
            <pre style={{ fontSize: 11, padding: '12px 14px', borderRadius: 10, overflowX: 'auto', background: isDark ? '#0d1c38' : '#faf8f4', color: muted, margin: 0 }}>
              {b.embed}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
