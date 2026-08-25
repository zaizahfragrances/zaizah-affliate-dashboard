import { useEffect, useState } from 'react';
import { notificationsApi } from '../api';
import { useApp } from '../context/AppContext';
import { Bell, Loader2, CheckCheck, ArrowRight } from 'lucide-react';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';
const TYPE_COLORS: Record<string, string> = {
  INFO: '#3b82f6', SUCCESS: '#10b981', WARNING: '#f59e0b', ERROR: '#ef4444',
};

export default function Notifications() {
  const { isDark, showToast, setPage } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const bg = isDark ? '#0b1525' : '#f0ebe0';
  const card = isDark ? '#0f2041' : '#fff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#e8e2d6';
  const text = isDark ? '#f0f6ff' : NAVY;
  const muted = isDark ? '#6a8fbc' : '#7a8899';
  const shadow = isDark ? 'none' : '0 1px 4px rgba(0,0,0,0.06)';

  function load() {
    setLoading(true);
    notificationsApi.getMy().then(setData).catch(() => {}).finally(() => setLoading(false));
  }
  useEffect(() => { load(); }, []);

  async function markAll() {
    try {
      await notificationsApi.markAllRead();
      showToast('All marked as read');
      load();
    } catch {
      showToast('Failed to mark notifications as read', 'error');
    }
  }

  async function handleClick(n: any) {
    if (!n.isRead) {
      try {
        await notificationsApi.markRead(n.id);
        load();
      } catch {
        showToast('Failed to mark notification as read', 'error');
      }
    }
    if (n.link) setPage(n.link);
  }

  return (
    <div style={{ background: bg, minHeight: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ color: text, fontSize: 22, fontWeight: 800, margin: 0 }}>Notifications</h1>
          {data?.unreadCount > 0 && <p style={{ color: GOLD, fontSize: 13, marginTop: 4 }}>{data.unreadCount} unread</p>}
        </div>
        {data?.unreadCount > 0 && (
          <button onClick={markAll}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 18px', borderRadius: 10, border: `1px solid ${border}`, background: card, color: text, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
            <Loader2 size={24} className="animate-spin" style={{ color: GOLD }} />
          </div>
        ) : !data?.data?.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, gap: 10, background: card, borderRadius: 16, border: `1px solid ${border}` }}>
            <Bell size={32} color={muted} />
            <p style={{ color: muted, fontSize: 13, margin: 0 }}>No notifications</p>
          </div>
        ) : (
          data.data.map((n: any) => {
            const accent = TYPE_COLORS[n.type] ?? GOLD;
            const clickable = !n.isRead || Boolean(n.link);
            return (
              <div key={n.id} onClick={() => clickable && handleClick(n)}
                style={{
                  display: 'flex', gap: 14, padding: '16px 18px', borderRadius: 14,
                  border: `1px solid ${n.isRead ? border : `${accent}40`}`,
                  background: n.isRead ? card : `${accent}08`,
                  cursor: clickable ? 'pointer' : 'default', boxShadow: shadow,
                }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bell size={16} color={accent} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                    <p style={{ color: text, fontWeight: 600, fontSize: 14, margin: 0 }}>{n.title}</p>
                    {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: GOLD, flexShrink: 0, marginTop: 4 }} />}
                  </div>
                  <p style={{ color: muted, fontSize: 13, marginTop: 4, marginBottom: 0 }}>{n.message}</p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                    <p style={{ color: muted, fontSize: 11, margin: 0 }}>{new Date(n.createdAt).toLocaleString()}</p>
                    {n.link && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: accent, fontSize: 11, fontWeight: 600 }}>
                        View details <ArrowRight size={11} />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
