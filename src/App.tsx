import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppView } from './types';
import { HotelProvider } from './context/HotelContext';
import { TopNav } from './components/layout/TopNav';
import { ToastContainer } from './components/ui/ToastContainer';
import { LandingPage } from './components/marketing/LandingPage';
import { SplitDemoView } from './components/showcase/SplitDemoView';
import { GuestPortal } from './components/guest/GuestPortal';
import { KitchenKDS } from './components/staff/KitchenKDS';
import { HousekeepingPanel } from './components/staff/HousekeepingPanel';
import { FrontDeskPanel } from './components/staff/FrontDeskPanel';
import { OwnerDashboard } from './components/admin/OwnerDashboard';

const PATH_TO_VIEW: Record<string, AppView> = {
  '/': 'showcase',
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
};

const VIEW_TO_PATH: Record<AppView, string> = {
  showcase: '/',
  split: '/split',
  guest: '/guest',
  kitchen: '/kitchen',
  housekeeping: '/housekeeping',
  frontdesk: '/frontdesk',
  admin: '/admin',
};

const VALID_VIEWS: AppView[] = [
  'showcase',
  'split',
  'guest',
  'kitchen',
  'housekeeping',
  'frontdesk',
  'admin',
];

function resolveViewFromLocation(): AppView {
  if (typeof window === 'undefined') return 'showcase';
  const params = new URLSearchParams(window.location.search);
  const v = params.get('view') as AppView | null;
  if (v && VALID_VIEWS.includes(v)) return v;

  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (PATH_TO_VIEW[cleanPath]) return PATH_TO_VIEW[cleanPath];

  if (params.get('room')) return 'guest';
  return 'showcase';
}

const AppShell: React.FC = () => {
  const [view, setView] = useState<AppView>(resolveViewFromLocation);

  const navigate = useCallback((nextView: AppView) => {
    setView(nextView);
    if (typeof window !== 'undefined') {
      const targetPath = VIEW_TO_PATH[nextView];
      const search = nextView === 'guest' ? window.location.search : '';
      const nextUrl = `${targetPath}${search}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.pushState({ view: nextView }, '', nextUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setView(resolveViewFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Landing Page gets its own clean SaaS marketing header & footer
  if (view === 'showcase') {
    return (
      <div className="min-h-screen bg-ivory text-espresso">
        <LandingPage onNavigate={navigate} />
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-espresso">
      <TopNav activeView={view} onChangeView={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={view === 'guest' ? 'bg-cream/60 min-h-[calc(100vh-4rem)]' : ''}
          >
            {view === 'split' && <SplitDemoView />}
            {view === 'guest' && <GuestPortal />}
            {view === 'kitchen' && <KitchenKDS />}
            {view === 'housekeeping' && <HousekeepingPanel />}
            {view === 'frontdesk' && <FrontDeskPanel />}
            {view === 'admin' && <OwnerDashboard />}
          </motion.div>
        </AnimatePresence>
      </main>

      <ToastContainer />
    </div>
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
