import { useApp } from '../context/AppContext';
import {
  LayoutDashboard, BookOpen, Link2, ShoppingBag, DollarSign,
  CreditCard, Coins, Image, Star, Users, Bell, Settings, HelpCircle,
  Megaphone, BarChart2, ChevronDown, ChevronRight, Zap, TrendingUp, MousePointer
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useIsMobile } from '../hooks/useIsMobile';

const NAVY = '#1B2A4A';
const GOLD = '#B8892B';

interface NavItem { id: string; label: string; icon: React.ReactNode; children?: NavItem[]; }

const NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
  { id: 'getting-started', label: 'Getting Started', icon: <BookOpen size={17} /> },
  { id: 'referral-tools', label: 'Referral Tools', icon: <Link2 size={17} /> },
  { id: 'sales-orders', label: 'Sales & Orders', icon: <ShoppingBag size={17} /> },
  { id: 'commissions', label: 'Commissions', icon: <DollarSign size={17} /> },
  { id: 'payouts', label: 'Payouts', icon: <CreditCard size={17} /> },
  { id: 'coins', label: 'Zaizah Coins', icon: <Coins size={17} /> },
  { id: 'marketing', label: 'Marketing', icon: <Image size={17} /> },
  {
    id: 'promotion', label: 'Promotion', icon: <Megaphone size={17} />,
    children: [
      { id: 'campaigns', label: 'Campaigns', icon: <Zap size={15} /> },
      { id: 'banners-links', label: 'Banners & Links', icon: <Link2 size={15} /> },
      { id: 'ad-channels', label: 'Ad Channels', icon: <MousePointer size={15} /> },
      { id: 'landing-pages', label: 'Landing Pages', icon: <Image size={15} /> },
    ]
  },
  {
    id: 'reports', label: 'Reports', icon: <BarChart2 size={17} />,
    children: [
      { id: 'quick-stats', label: 'Quick Stats', icon: <Zap size={15} /> },
      { id: 'trends', label: 'Trends', icon: <TrendingUp size={15} /> },
      { id: 'raw-clicks', label: 'Raw Clicks', icon: <MousePointer size={15} /> },
      { id: 'channel-stats', label: 'Channel Stats', icon: <BarChart2 size={15} /> },
    ]
  },
  { id: 'career-path', label: 'Career Path', icon: <Star size={17} /> },
  { id: 'sub-affiliates', label: 'Sub-Affiliates', icon: <Users size={17} /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell size={17} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={17} /> },
  { id: 'support', label: 'Support', icon: <HelpCircle size={17} /> },
];

export default function Sidebar() {
  const { currentPage, setPage, sidebarOpen, setSidebarOpen } = useApp();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const isMobile = useIsMobile();

  useEffect(() => {
    NAV.forEach(item => {
      if (item.children?.some(c => c.id === currentPage)) {
        setExpanded(e => ({ ...e, [item.id]: true }));
      }
    });
  }, [currentPage]);

  function handleNav(id: string) {
    setPage(id as any);
    if (isMobile) setSidebarOpen(false);
  }

  // Desktop: sidebar is always in-flow, just widens/narrows (icon-rail collapse).
  // Mobile: sidebar is a fixed overlay drawer that slides in/out — it never
  // takes up in-flow width, so page content always has the full viewport.
  const W = isMobile ? 240 : (sidebarOpen ? 220 : 56);

  return (
    <>
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 40 }}
        />
      )}
      <div style={{
        width: W, minWidth: W, maxWidth: W,
        height: '100vh', flexShrink: 0,
        background: NAVY,
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
        transition: isMobile ? 'transform 220ms ease' : 'width 220ms ease, min-width 220ms ease',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        ...(isMobile ? {
          position: 'fixed', top: 0, left: 0, zIndex: 50,
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
        } : {}),
      }}>
        {/* Logo */}
        <div style={{
          height: 56, display: 'flex', alignItems: 'center',
          padding: (sidebarOpen || isMobile) ? '0 16px' : '0 12px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          flexShrink: 0, gap: 10, overflow: 'hidden',
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: GOLD, display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0,
          }}>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: 15 }}>Z</span>
          </div>
          {(sidebarOpen || isMobile) && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, lineHeight: 1.2, whiteSpace: 'nowrap' }}>Zaizah</div>
              <div style={{ color: `${GOLD}88`, fontSize: 10, whiteSpace: 'nowrap' }}>Zaizah Prestige Club</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '10px 8px' }}>
        {NAV.map(item => {
          const isActive = currentPage === item.id || item.children?.some(c => c.id === currentPage);
          const isExpanded = expanded[item.id];

          if (item.children) {
            return (
              <div key={item.id}>
                <button
                  onClick={() => setExpanded(e => ({ ...e, [item.id]: !e[item.id] }))}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center',
                    gap: 10, padding: '8px 10px', borderRadius: 10,
                    background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
                    border: 'none', cursor: 'pointer', marginBottom: 2,
                    color: isActive ? '#fff' : 'rgba(255,255,255,0.55)',
                    transition: 'all 0.15s', textAlign: 'left',
                  }}
                  onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
                  onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                >
                  <span style={{ flexShrink: 0, color: isActive ? GOLD : 'rgba(255,255,255,0.45)', display: 'flex' }}>{item.icon}</span>
                  {(sidebarOpen || isMobile) && (
                    <>
                      <span style={{ flex: 1, fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
                      <span style={{ color: 'rgba(255,255,255,0.3)', display: 'flex', flexShrink: 0 }}>
                        {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                      </span>
                    </>
                  )}
                </button>

                {(sidebarOpen || isMobile) && isExpanded && (
                  <div style={{ paddingLeft: 18, marginBottom: 4 }}>
                    {item.children.map(child => {
                      const childActive = currentPage === child.id;
                      return (
                        <button key={child.id} onClick={() => handleNav(child.id)}
                          style={{
                            width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                            padding: '7px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                            background: childActive ? `${GOLD}18` : 'transparent',
                            color: childActive ? GOLD : 'rgba(255,255,255,0.45)',
                            fontSize: 12, fontWeight: childActive ? 600 : 400,
                            marginBottom: 1, transition: 'all 0.15s', textAlign: 'left',
                          }}
                          onMouseEnter={e => { if (!childActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
                          onMouseLeave={e => { if (!childActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                        >
                          <span style={{ display: 'flex', flexShrink: 0 }}>{child.icon}</span>
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{child.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const active = currentPage === item.id;
          return (
            <button key={item.id} onClick={() => handleNav(item.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center',
                gap: 10, padding: '8px 10px', borderRadius: 10, border: 'none',
                cursor: 'pointer', marginBottom: 2, textAlign: 'left',
                background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: active ? '#fff' : 'rgba(255,255,255,0.55)',
                transition: 'all 0.15s',
                borderLeft: active ? `2px solid ${GOLD}` : '2px solid transparent',
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
            >
              <span style={{ flexShrink: 0, color: active ? GOLD : 'rgba(255,255,255,0.45)', display: 'flex' }}>{item.icon}</span>
              {(sidebarOpen || isMobile) && (
                <span style={{ fontSize: 13, fontWeight: active ? 600 : 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
        </nav>
      </div>
    </>
  );
}
