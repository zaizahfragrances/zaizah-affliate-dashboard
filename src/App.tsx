import { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useApp } from './context/AppContext';
import { Loader2 } from 'lucide-react';

import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import PinnedBanner from './components/PinnedBanner';
import Toast from './components/Toast';

import Login from './pages/Login';
import Register from './pages/Register';
import AccountStatusScreen from './pages/AccountStatusScreen';
import MagicLoginScreen from './pages/MagicLoginScreen';
import ResetPasswordScreen from './pages/ResetPasswordScreen';
import Overview from './pages/Overview';
import GettingStarted from './pages/GettingStarted';
import ReferralTools from './pages/ReferralTools';
import MarketingMaterials from './pages/MarketingMaterials';
import CareerPath from './pages/CareerPath';
import SubAffiliates from './pages/SubAffiliates';
import SalesOrders from './pages/SalesOrders';
import CommissionsEarnings from './pages/CommissionsEarnings';
import Payouts from './pages/Payouts';
import ZaizahCoins from './pages/ZaizahCoins';
import Notifications from './pages/Notifications';
import AccountSettings from './pages/AccountSettings';
import Support from './pages/Support';
import Campaigns from './pages/promotion/Campaigns';
import BannersLinks from './pages/promotion/BannersLinks';
import AdChannels from './pages/promotion/AdChannels';
import LandingPages from './pages/promotion/LandingPages';
import QuickStats from './pages/reports/QuickStats';
import Trends from './pages/reports/Trends';
import RawClicks from './pages/reports/RawClicks';
import ChannelStats from './pages/reports/ChannelStats';

const GOLD = '#B8892B';

function PageRenderer() {
  const { currentPage } = useApp();

  switch (currentPage) {
    case 'overview': return <Overview />;
    case 'getting-started': return <GettingStarted />;
    case 'referral-tools': return <ReferralTools />;
    case 'marketing': return <MarketingMaterials />;
    case 'career-path': return <CareerPath />;
    case 'sub-affiliates': return <SubAffiliates />;
    case 'sales-orders': return <SalesOrders />;
    case 'commissions': return <CommissionsEarnings />;
    case 'payouts': return <Payouts />;
    case 'coins': return <ZaizahCoins />;
    case 'notifications': return <Notifications />;
    case 'settings': return <AccountSettings />;
    case 'support': return <Support />;
    case 'campaigns': return <Campaigns />;
    case 'banners-links': return <BannersLinks />;
    case 'ad-channels': return <AdChannels />;
    case 'landing-pages': return <LandingPages />;
    case 'quick-stats': return <QuickStats />;
    case 'trends': return <Trends />;
    case 'raw-clicks': return <RawClicks />;
    case 'channel-stats': return <ChannelStats />;
    default: return <Overview />;
  }
}

type AuthPage = 'login' | 'register';

function AuthScreen() {
  const [authPage, setAuthPage] = useState<AuthPage>(() => {
    if (typeof window === 'undefined') return 'login';
    return new URLSearchParams(window.location.search).get('view') === 'register' ? 'register' : 'login';
  });
  if (authPage === 'register') return <Register onLogin={() => setAuthPage('login')} />;
  return <Login onRegister={() => setAuthPage('register')} />;
}

export default function App() {
  const { user, loading } = useAuth();
  const { isDark, toast, currentPage } = useApp();
  const [resetToken, setResetToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    if (window.location.pathname !== '/reset-password') return null;
    return new URLSearchParams(window.location.search).get('token');
  });
  const [magicToken, setMagicToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    if (window.location.pathname === '/reset-password') return null;
    return new URLSearchParams(window.location.search).get('token');
  });

  // Once the authenticated shell is showing, make sure the address bar reflects
  // the resolved page (covers landing on /login or / right after signing in).
  useEffect(() => {
    if (!user) return;
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== `/${currentPage}`) {
      window.history.replaceState({ page: currentPage }, '', `/${currentPage}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (resetToken) {
    return (
      <>
        <ResetPasswordScreen
          token={resetToken}
          onDone={() => {
            window.history.replaceState({}, '', '/login');
            setResetToken(null);
          }}
        />
        {toast && <Toast />}
      </>
    );
  }

  if (magicToken && !user) {
    return (
      <>
        <MagicLoginScreen
          token={magicToken}
          onDone={() => {
            window.history.replaceState({}, '', window.location.pathname);
            setMagicToken(null);
          }}
        />
        {toast && <Toast />}
      </>
    );
  }

  if (loading) {
    return (
      <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isDark ? '#0b1525' : '#F3EEE4' }}>
        <Loader2 size={32} className="animate-spin" style={{ color: GOLD }} />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen />
        {toast && <Toast />}
      </>
    );
  }

  if (user.role === 'AFFILIATE' && user.affiliate?.status !== 'ACTIVE') {
    return (
      <>
        <AccountStatusScreen />
        {toast && <Toast />}
      </>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', background: isDark ? '#0b1525' : '#f0ebe0' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        <TopBar />
        <PinnedBanner />
        <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          <PageRenderer />
        </main>
      </div>
      {toast && <Toast />}
    </div>
  );
}
