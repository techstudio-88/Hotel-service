import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard } from 'lucide-react';
import { AppView } from './types';
import { HotelProvider } from './context/HotelContext';
import { AppShellLayout } from './components/layout/AppSidebar';
import { ToastContainer } from './components/ui/ToastContainer';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { LandingPage } from './components/marketing/LandingPage';
import { SplitDemoView } from './components/showcase/SplitDemoView';
import { GuestPortal } from './components/guest/GuestPortal';
import { KitchenKDS } from './components/staff/KitchenKDS';
import { HousekeepingPanel } from './components/staff/HousekeepingPanel';
import { FrontDeskPanel } from './components/staff/FrontDeskPanel';
import { OwnerDashboard } from './components/admin/OwnerDashboard';

const PATH_TO_VIEW: Record<string, AppView> = {
  '/': 'dashboard',
  '/dashboard': 'dashboard',
  '/demo': 'split',
  '/split': 'split',
  '/guest': 'guest',
  '/menu': 'guest',
  '/kitchen': 'kitchen',
  '/kds': 'kitchen',
  '/housekeeping': 'housekeeping',
  '/frontdesk': 'frontdesk',
  '/concierge': 'frontdesk',
  '/admin': 'admin',
  '/owner': 'admin',
  '/qr': 'admin',
  '/website': 'website',
  '/landing': 'website',
};

const VIEW_TO_PATH: Record<AppView, string> = {
  dashboard: '/',
  split: '/split',
  guest: '/guest',
  kitchen: '/kitchen',
  housekeeping: '/housekeeping',
  frontdesk: '/frontdesk',
  admin: '/admin',
  website: '/website',
};

const VALID_VIEWS: AppView[] = [
  'dashboard',
  'split',
  'guest',
  'kitchen',
  'housekeeping',
  'frontdesk',
  'admin',
  'website',
];

function resolveViewFromLocation(): AppView {
  if (typeof window === 'undefined') return 'dashboard';
  const params = new URLSearchParams(window.location.search);
  const v = params.get('view') as AppView | null;
  if (v && VALID_VIEWS.includes(v)) return v;

  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (PATH_TO_VIEW[cleanPath]) return PATH_TO_VIEW[cleanPath];

  if (params.get('room')) return 'guest';
  return 'dashboard';
}

function isDirectQrScan(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return Boolean(params.get('room'));
}

const AppShell: React.FC = () => {
  const [view, setView] = useState<AppView>(resolveViewFromLocation);
  const [standaloneGuest, setStandaloneGuest] = useState<boolean>(
    () => resolveViewFromLocation() === 'guest' && isDirectQrScan()
  );

  const navigate = useCallback((nextView: AppView) => {
    setStandaloneGuest(false);
    setView(nextView);
    if (typeof window !== 'undefined') {
      const targetPath = VIEW_TO_PATH[nextView];
      if (window.location.pathname !== targetPath || window.location.search) {
        window.history.pushState({ view: nextView }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = resolveViewFromLocation();
      setView(next);
      setStandaloneGuest(next === 'guest' && isDirectQrScan());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Optional Product Marketing Website
  if (view === 'website') {
    return (
      <div className="min-h-screen bg-ivory text-espresso">
        <LandingPage onNavigate={navigate} />
        <ToastContainer />
      </div>
    );
  }

  // Real physical QR code scan: clean full-screen Guest Portal without staff sidebar
  if (view === 'guest' && standaloneGuest) {
    return (
      <div className="min-h-screen bg-ivory text-espresso relative">
        <GuestPortal />
        <button
          onClick={() => navigate('dashboard')}
          className="fixed bottom-20 md:bottom-5 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-sand bg-espresso/90 px-3.5 py-2 text-[11px] font-bold text-gold-light shadow-elevated backdrop-blur-md hover:bg-espresso transition-colors"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          Open Staff OS
        </button>
        <ToastContainer />
      </div>
    );
  }

  return (
    <>
      <AppShellLayout activeView={view} onChangeView={navigate}>
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {view === 'dashboard' && <DashboardOverview onNavigate={navigate} />}
            {view === 'split' && <SplitDemoView />}
            {view === 'guest' && <GuestPortal />}
            {view === 'kitchen' && <KitchenKDS />}
            {view === 'housekeeping' && <HousekeepingPanel />}
            {view === 'frontdesk' && <FrontDeskPanel />}
            {view === 'admin' && <OwnerDashboard />}
          </motion.div>
        </AnimatePresence>
      </AppShellLayout>
      <ToastContainer />
    </>
  );
};

export function App() {
  return (
    <HotelProvider>
      <AppShell />
    </HotelProvider>
  );
}

export default App;
