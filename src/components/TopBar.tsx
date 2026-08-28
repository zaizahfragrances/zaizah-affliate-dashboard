import { Menu, Sun, Moon, Globe, LogOut, ChevronDown, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import NotificationBell from './NotificationBell';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

const TIER_COLORS: Record<string, string> = {
  PRESTIGE_ELITE: '#B8892B', SILVER: '#94a3b8', GOLD: '#eab308',
};
const TIER_LABELS: Record<string, string> = {
  PRESTIGE_ELITE: 'Prestige Elite', SILVER: 'Silver', GOLD: 'Gold',
};

export default function TopBar() {
  const { sidebarOpen, setSidebarOpen, isDark, toggleTheme, language, setLanguage, setPage } = useApp();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const affiliate = user?.affiliate;
  const tier = affiliate?.tier ?? 'PRESTIGE_ELITE';
  const tierColor = TIER_COLORS[tier] ?? GOLD;
  const initials = (affiliate?.name ?? user?.name ?? 'A').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();

  const bg = isDark ? '#0d1b34' : '#ffffff';
  const border = isDark ? 'rgba(255,255,255,0.07)' : '#ede8e0';
  const textColor = isDark ? '#fff' : NAVY;
  const mutedColor = isDark ? '#7a9cc4' : '#94a3b8';

  return (
    <div style={{
      height: 56, display: 'flex', alignItems: 'center', gap: 12,
      padding: '0 20px', borderBottom: `1px solid ${border}`,
      background: bg, flexShrink: 0, position: 'relative', zIndex: 10,
    }}>

      {/* Hamburger */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: mutedColor, display: 'flex', padding: 6, borderRadius: 8, flexShrink: 0 }}>
        <Menu size={20} />
      </button>

      {/* Page title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
        <span style={{ fontWeight: 600, fontSize: 14, color: textColor }}>Zaizah Prestige Club</span>
        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6, background: `${GOLD}22`, color: GOLD, letterSpacing: '0.05em' }}>BETA</span>
      </div>

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>

        {/* Theme toggle */}
        <button onClick={toggleTheme}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: mutedColor, display: 'flex', padding: '7px', borderRadius: 9 }}>
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Language */}
        <button onClick={() => setLanguage(language === 'EN' ? 'PT' : 'EN')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: mutedColor, display: 'flex', alignItems: 'center', gap: 4, padding: '6px 8px', borderRadius: 9, fontSize: 12, fontWeight: 600 }}>
          <Globe size={15} /> {language}
        </button>

        {/* Notifications */}
        <NotificationBell bg={bg} />

        {/* Divider */}
        <div style={{ width: 1, height: 24, background: border, margin: '0 6px' }} />

        {/* User menu */}
        <div style={{ position: 'relative' }}>
          <button onClick={() => setMenuOpen(o => !o)}
            style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '5px 8px', borderRadius: 10, background: 'none', border: 'none', cursor: 'pointer' }}>
            {/* Avatar */}
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: NAVY, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `2px solid ${tierColor}44` }}>
              <span style={{ color: GOLD, fontSize: 12, fontWeight: 700 }}>{initials}</span>
            </div>
            {/* Name + tier */}
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: textColor, lineHeight: 1.3, whiteSpace: 'nowrap' }}>
                {affiliate?.name ?? user?.name ?? 'Affiliate'}
              </div>
              <div style={{ fontSize: 11, color: tierColor, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                {TIER_LABELS[tier] ?? tier} · {affiliate?.referralCode}
              </div>
            </div>
            <ChevronDown size={14} style={{ color: mutedColor, flexShrink: 0 }} />
          </button>

          {/* Dropdown */}
          {menuOpen && (
            <>
              <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setMenuOpen(false)} />
              <div style={{
                position: 'absolute', right: 0, top: 'calc(100% + 6px)',
                width: 180, borderRadius: 14, border: `1px solid ${border}`,
                background: isDark ? '#0f2041' : '#fff',
                boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
                overflow: 'hidden', zIndex: 50,
              }}>
                <button onClick={() => { setPage('settings'); setMenuOpen(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: textColor, textAlign: 'left' }}>
                  <Settings size={15} style={{ color: mutedColor }} /> Account Settings
                </button>
                <div style={{ height: 1, background: border }} />
                <button onClick={() => { logout(); setMenuOpen(false); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#ef4444', textAlign: 'left' }}>
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
