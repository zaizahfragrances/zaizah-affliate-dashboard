import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { marketingApi } from '../api';
import { Download, Image, FileText, Loader2, FolderOpen } from 'lucide-react';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

interface MarketingMaterial {
  id: string;
  title: string;
  type: string;
  url: string;
  thumbnailUrl?: string;
}

export default function MarketingMaterials() {
  const { isDark } = useApp();
  const [materials, setMaterials] = useState<MarketingMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  useEffect(() => {
    marketingApi.getMaterials()
      .then(setMaterials)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function download(m: MarketingMaterial) {
    window.open(m.url, '_blank', 'noopener,noreferrer');
  }

  const imageMaterials = materials.filter(m => m.type.toLowerCase() === 'image' || m.type.toLowerCase() === 'banner');
  const docMaterials = materials.filter(m => m.type.toLowerCase() === 'document' || m.type.toLowerCase() === 'pdf');
  const otherMaterials = materials.filter(m => !imageMaterials.includes(m) && !docMaterials.includes(m));

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Marketing Materials</h1>
        <p style={{ color: muted, fontSize: 13, marginTop: 4 }}>Download assets to promote Zaizah</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 160 }}>
          <Loader2 size={28} className="animate-spin" style={{ color: GOLD }} />
        </div>
      ) : materials.length === 0 ? (
        <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, boxShadow: shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, gap: 8 }}>
          <FolderOpen size={32} color={muted} />
          <p style={{ color: muted, fontSize: 13, margin: 0 }}>No marketing materials yet</p>
        </div>
      ) : (
        <>
          {imageMaterials.length > 0 && (
            <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
              <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Image size={16} color={GOLD} />
                <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Banner Images</h2>
              </div>
              {imageMaterials.map((m, i) => (
                <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: i < imageMaterials.length - 1 ? `1px solid ${border}` : 'none' }}>
                  <div>
                    <p style={{ color: text, fontSize: 14, fontWeight: 500, margin: 0 }}>{m.title}</p>
                    <p style={{ color: muted, fontSize: 12, marginTop: 2, marginBottom: 0 }}>{m.type}</p>
                  </div>
                  <button onClick={() => download(m)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: `1px solid ${border}`, background: 'transparent', color: muted, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    <Download size={13} /> Download
                  </button>
                </div>
              ))}
            </div>
          )}

          {docMaterials.length > 0 && (
            <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
              <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={16} color={GOLD} />
                <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Documents</h2>
              </div>
              {docMaterials.map((m, i) => (
                <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: i < docMaterials.length - 1 ? `1px solid ${border}` : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${GOLD}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={18} color={GOLD} />
                    </div>
                    <p style={{ color: text, fontSize: 14, fontWeight: 500, margin: 0 }}>{m.title}</p>
                  </div>
                  <button onClick={() => download(m)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: `1px solid ${border}`, background: 'transparent', color: muted, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    <Download size={13} /> PDF
                  </button>
                </div>
              ))}
            </div>
          )}

          {otherMaterials.length > 0 && (
            <div style={{ background: card, borderRadius: 16, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: shadow }}>
              <div style={{ padding: '14px 20px', borderBottom: `1px solid ${border}` }}>
                <h2 style={{ color: text, fontSize: 15, fontWeight: 700, margin: 0 }}>Other Assets</h2>
              </div>
              {otherMaterials.map((m, i) => (
                <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: i < otherMaterials.length - 1 ? `1px solid ${border}` : 'none' }}>
                  <div>
                    <p style={{ color: text, fontSize: 14, fontWeight: 500, margin: 0 }}>{m.title}</p>
                    <p style={{ color: muted, fontSize: 12, marginTop: 2, marginBottom: 0 }}>{m.type}</p>
                  </div>
                  <button onClick={() => download(m)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: `1px solid ${border}`, background: 'transparent', color: muted, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    <Download size={13} /> Download
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
