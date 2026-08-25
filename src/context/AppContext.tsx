import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';

type PageId =
  | 'overview' | 'getting-started' | 'referral-tools'
  | 'sales-orders' | 'commissions' | 'payouts' | 'coins'
  | 'marketing' | 'career-path' | 'sub-affiliates'
  | 'notifications' | 'settings' | 'support'
  | 'campaigns' | 'banners-links' | 'ad-channels' | 'landing-pages'
  | 'quick-stats' | 'trends' | 'raw-clicks' | 'channel-stats';

const PAGE_IDS: PageId[] = [
  'overview', 'getting-started', 'referral-tools',
  'sales-orders', 'commissions', 'payouts', 'coins',
  'marketing', 'career-path', 'sub-affiliates',
  'notifications', 'settings', 'support',
  'campaigns', 'banners-links', 'ad-channels', 'landing-pages',
  'quick-stats', 'trends', 'raw-clicks', 'channel-stats',
];

const DEFAULT_PAGE: PageId = 'overview';

function pageFromPath(pathname: string): PageId {
  const slug = pathname.replace(/^\//, '');
  return (PAGE_IDS as string[]).includes(slug) ? (slug as PageId) : DEFAULT_PAGE;
}

interface Toast { message: string; type?: 'success' | 'error' | 'info'; }

interface AppCtx {
  currentPage: PageId;
  setPage: (p: PageId) => void;
  navigate: (p: PageId) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  isDark: boolean;
  toggleTheme: () => void;
  toggleDark: () => void;
  toast: Toast | null;
  showToast: (msg: string, type?: Toast['type']) => void;
  dismissToast: () => void;
  language: 'EN' | 'PT';
  setLanguage: (l: 'EN' | 'PT') => void;
}

const Ctx = createContext<AppCtx>(null!);
export const useApp = () => useContext(Ctx);

// Paths the app owns outside the authenticated shell (magic-link exchange,
// referral capture, etc.) — the URL-sync logic below must never try to
// interpret these as a PageId or stomp on them with a page path.
const NON_PAGE_PATHS = new Set(['/magic-login']);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    typeof window !== 'undefined' && !NON_PAGE_PATHS.has(window.location.pathname)
      ? pageFromPath(window.location.pathname)
      : DEFAULT_PAGE
  );
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [isDark, setIsDark] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [language, setLanguage] = useState<'EN' | 'PT'>('EN');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function setPage(p: PageId) {
    // Callers that pass through unvalidated data (e.g. a notification's `link`
    // field from the backend) could hand this an id that isn't a real page —
    // fall back to the default rather than pushing a broken URL/blank page.
    const isValid = (PAGE_IDS as string[]).includes(p);
    if (!isValid) console.warn(`[navigation] Unknown page id "${p}", falling back to "${DEFAULT_PAGE}"`);
    const target = isValid ? p : DEFAULT_PAGE;
    setCurrentPage(target);
    if (typeof window !== 'undefined' && window.location.pathname !== `/${target}`) {
      window.history.pushState({ page: target }, '', `/${target}`);
    }
  }

  // Browser back/forward — keep in-memory page state in sync with the URL.
  useEffect(() => {
    function onPopState() {
      if (NON_PAGE_PATHS.has(window.location.pathname)) return;
      setCurrentPage(pageFromPath(window.location.pathname));
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function toggleTheme() { setIsDark(d => !d); }

  function showToast(message: string, type: Toast['type'] = 'success') {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }

  function dismissToast() {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(null);
  }

  return (
    <Ctx.Provider value={{ currentPage, setPage, navigate: setPage, sidebarOpen, setSidebarOpen, isDark, toggleTheme, toggleDark: toggleTheme, toast, showToast, dismissToast, language, setLanguage }}>
      {children}
    </Ctx.Provider>
  );
}
