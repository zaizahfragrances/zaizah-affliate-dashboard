import { useEffect, useState } from 'react';
import { Bell, ArrowRight, CheckCheck } from 'lucide-react';
import { notificationsApi } from '../api';
import { useApp } from '../context/AppContext';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';
const TYPE_COLORS: Record<string, string> = {
  INFO: '#3b82f6', SUCCESS: '#10b981', WARNING: '#f59e0b', ERROR: '#ef4444',
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function NotificationBell({ bg }: { bg: string }) {
  const { isDark, setPage } = useApp();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingAll, setMarkingAll] = useState(false);
  const isMobile = useIsMobile();

  const border = isDark ? 'rgba(255,255,255,0.07)' : '#ede8e0';
  const textColor = isDark ? '#fff' : NAVY;
  const mutedColor = isDark ? '#7a9cc4' : '#94a3b8';
  const cardBg = isDark ? '#0f2041' : '#fff';

  function load() {
    notificationsApi.getMy(1).then(d => {
      setItems((d.data ?? []).slice(0, 5));
      setUnreadCount(d.unreadCount ?? 0);
    }).catch(() => {});
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  async function handleItemClick(n: any) {
    if (!n.isRead) {
      await notificationsApi.markRead(n.id).catch(() => {});
      load();
    }
    setOpen(false);
    if (n.link) setPage(n.link);
    else setPage('notifications');
  }

  async function handleMarkAllRead(e: React.MouseEvent) {
    e.stopPropagation();
    setMarkingAll(true);
    try {
      await notificationsApi.markAllRead();
      load();
    } catch {
      // ignore — tray stays as-is, next poll will reconcile
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: mutedColor, display: 'flex', padding: '7px', borderRadius: 9, position: 'relative' }}>
        <Bell size={17} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: 4, right: 4, minWidth: 14, height: 14, padding: '0 3px', borderRadius: 7,
            background: GOLD, border: `1.5px solid ${bg}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, fontWeight: 700, color: '#fff',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setOpen(false)} />
          <div style={{
            position: isMobile ? 'fixed' : 'absolute',
            right: isMobile ? 12 : 0, left: isMobile ? 12 : 'auto', top: isMobile ? 60 : 'calc(100% + 6px)',
            width: isMobile ? 'auto' : 340, borderRadius: 14, border: `1px solid ${border}`,
            background: cardBg, boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
            overflow: 'hidden', zIndex: 50,
          }}>
            <div style={{ padding: '12px 16px', borderBottom: `1px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: textColor }}>Notifications</span>
                {unreadCount > 0 && <span style={{ fontSize: 11, color: GOLD, fontWeight: 600, whiteSpace: 'nowrap' }}>{unreadCount} unread</span>}
              </div>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} disabled={markingAll}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none',
                    cursor: markingAll ? 'default' : 'pointer', color: GOLD, fontSize: 11, fontWeight: 700,
                    padding: '4px 6px', borderRadius: 6, flexShrink: 0, opacity: markingAll ? 0.5 : 1,
                  }}>
                  <CheckCheck size={12} /> Mark all read
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                <Bell size={24} color={mutedColor} style={{ marginBottom: 8 }} />
                <p style={{ color: mutedColor, fontSize: 12, margin: 0 }}>No notifications yet</p>
              </div>
            ) : (
              <div style={{ maxHeight: 340, overflowY: 'auto' }}>
                {items.map(n => {
                  const accent = TYPE_COLORS[n.type] ?? GOLD;
                  return (
                    <div key={n.id} onClick={() => handleItemClick(n)}
                      style={{
                        display: 'flex', gap: 10, padding: '12px 16px', cursor: 'pointer',
                        borderBottom: `1px solid ${border}`,
                        background: n.isRead ? 'transparent' : `${accent}0c`,
                      }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: n.isRead ? 'transparent' : accent, marginTop: 6, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ color: textColor, fontSize: 13, fontWeight: n.isRead ? 500 : 700, margin: 0 }}>{n.title}</p>
                        <p style={{ color: mutedColor, fontSize: 12, margin: '3px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as any }}>{n.message}</p>
                        <p style={{ color: mutedColor, fontSize: 10, margin: '4px 0 0' }}>{timeAgo(n.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button onClick={() => { setOpen(false); setPage('notifications'); }}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                padding: '11px', background: 'none', border: 'none', borderTop: `1px solid ${border}`,
                cursor: 'pointer', fontSize: 12, fontWeight: 600, color: GOLD,
              }}>
              View all notifications <ArrowRight size={12} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
