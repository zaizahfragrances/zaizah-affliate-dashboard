import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Copy, Link2, Hash, Download, QrCode as QrCodeIcon } from 'lucide-react';
import { refSlug } from '../config';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

export default function ReferralTools() {
  const { isDark, showToast } = useApp();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [qrDataUrl, setQrDataUrl] = useState('');

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';
  const inputBg = isDark ? '#0d1c38' : '#faf8f4';

  const code = user?.affiliate?.referralCode ?? '';
  const link = refSlug(code);
  const affiliateFirstName = user?.affiliate?.name?.split(' ')[0] ?? 'your';

  function copy(val: string, label: string) {
    navigator.clipboard.writeText(val);
    showToast(`${label} copied!`);
  }

  useEffect(() => {
    if (!link) return;
    QRCode.toDataURL(link, {
      width: 320,
      margin: 1,
      color: { dark: NAVY, light: '#FFFFFF' },
    }).then(setQrDataUrl).catch(() => {});
  }, [link]);

  function downloadQr() {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `zaizah-referral-${code || 'qr'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('QR code downloaded!');
  }

  const tools = [
    { icon: <Link2 size={18} color={GOLD} />, label: 'Referral Link', value: link, btn: 'Copy Link' },
    { icon: <Hash size={18} color={GOLD} />, label: 'Referral Code', value: code, btn: 'Copy Code' },
  ];

  const templates = [
    { platform: 'WhatsApp', color: '#25d366', text: `Discover Zaizah fragrances! Use my link to shop now: ${link}` },
    { platform: 'Instagram', color: '#e1306c', text: `Just discovered Zaizah fragrances and I'm obsessed! Shop via my link: ${link}` },
    { platform: 'Facebook', color: '#1877f2', text: `I've been loving Zaizah perfumes! Shop using my referral link and discover luxury fragrances: ${link}` },
    { platform: 'Twitter/X', color: '#000', text: `Just tried Zaizah fragrances and wow! Check them out: ${link}` },
  ];

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Referral Tools</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Everything you need to promote Zaizah</p>
      </div>

      {/* Link & Code */}
      {tools.map(t => (
        <div key={t.label} style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px 22px', boxShadow: shadow }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            {t.icon}
            <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>{t.label}</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: inputBg, borderRadius: 10, border: `1px solid ${border}`, padding: '10px 14px', marginBottom: 12 }}>
            <span style={{ flex: 1, color: GOLD, fontSize: 13, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.value}</span>
            <button onClick={() => copy(t.value, t.label)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: muted, display: 'flex', flexShrink: 0 }}><Copy size={15} /></button>
          </div>
          <button onClick={() => copy(t.value, t.label)}
            style={{ width: '100%', padding: '11px', borderRadius: 10, border: 'none', background: GOLD, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
            {t.btn}
          </button>
        </div>
      ))}

      {/* QR Code */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, padding: '20px 22px', boxShadow: shadow, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, alignSelf: isMobile ? 'center' : 'flex-start' }}>
          <QrCodeIcon size={18} color={GOLD} />
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>QR Code</h2>
        </div>
        <div style={{
          width: 180, height: 180, borderRadius: 16, border: `2px solid ${GOLD}`,
          background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
        }}>
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Referral QR code" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            <QrCodeIcon size={48} color={GOLD} style={{ opacity: 0.4 }} />
          )}
        </div>
        <p style={{ color: muted, fontSize: 12, marginTop: 12, marginBottom: 0, textAlign: 'center' }}>
          Scan to shop with {affiliateFirstName}'s code
        </p>
        <button onClick={downloadQr} disabled={!qrDataUrl}
          style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14, padding: '9px 18px', borderRadius: 10, border: `1px solid ${GOLD}`, background: 'transparent', color: GOLD, fontWeight: 700, fontSize: 13, cursor: qrDataUrl ? 'pointer' : 'not-allowed', opacity: qrDataUrl ? 1 : 0.5 }}>
          <Download size={14} /> Download QR
        </button>
      </div>

      {/* Message Templates */}
      <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
          <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Message Templates</h2>
        </div>
        {templates.map((t, i) => (
          <div key={t.platform} style={{ padding: '14px 20px', borderBottom: i < templates.length - 1 ? `1px solid ${border}` : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: t.color, color: '#fff' }}>{t.platform}</span>
              <button onClick={() => copy(t.text, `${t.platform} message`)}
                style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', cursor: 'pointer', color: GOLD, fontSize: 12, fontWeight: 600 }}>
                <Copy size={12} /> Copy
              </button>
            </div>
            <p style={{ color: muted, fontSize: 12, margin: 0, lineHeight: 1.6 }}>{t.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
