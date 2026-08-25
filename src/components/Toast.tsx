import { useApp } from '../context/AppContext';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useIsMobile } from '../hooks/useIsMobile';

export default function Toast() {
  const { toast, dismissToast } = useApp();
  const isMobile = useIsMobile();
  if (!toast) return null;

  const icons = { success: <CheckCircle size={16} />, error: <XCircle size={16} />, info: <Info size={16} /> };
  const colors = { success: '#16a34a', error: '#dc2626', info: '#B8892B' };
  const type = toast.type ?? 'success';

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: isMobile ? 16 : 24, left: isMobile ? 16 : 'auto', zIndex: 9999,
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '12px 16px', borderRadius: 12,
      background: '#1B2A4A', border: `1px solid ${colors[type]}33`,
      color: '#fff', maxWidth: isMobile ? 'none' : 380, boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    }}>
      <span style={{ color: colors[type], display: 'flex', flexShrink: 0 }}>{icons[type]}</span>
      <p style={{ fontSize: 13, flex: 1, margin: 0, lineHeight: 1.4 }}>{toast.message}</p>
      <button onClick={dismissToast}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', display: 'flex', flexShrink: 0 }}>
        <X size={14} />
      </button>
    </div>
  );
}
