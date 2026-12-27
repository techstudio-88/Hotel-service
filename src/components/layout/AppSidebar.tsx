import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Columns2,
  ChefHat,
  SprayCan,
  BellRing,
  BarChart3,
  Globe,
  Volume2,
  VolumeX,
  RotateCcw,
  Menu,
  X,
  DoorOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from 'lucide-react';
import { AppView } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { CURRENCY_OPTIONS } from '../../utils/currency';

interface AppShellProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  children: React.ReactNode;
}

const VIEW_META: Record<AppView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Command Center',
    subtitle: 'Real-time hotel overview, queues & room status',
  },
  guest: {
    title: 'Guest QR Portal',
    subtitle: 'In-room dining, towels, soap, cleaning, spa & folio',
  },
  split: {
    title: 'Live Sync Workspace',
    subtitle: 'Guest portal & live staff operations side-by-side',
  },
  kitchen: {
    title: 'Kitchen Display (KDS)',
    subtitle: 'Live food order queue, prep timers & dispatch',
  },
  housekeeping: {
    title: 'Housekeeping & Tech',
    subtitle: 'Towels, soap, room cleaning, maintenance & room board',
  },
  frontdesk: {
    title: 'Front Desk & Concierge',
    subtitle: 'Valet, spa, transfers, suite directory & guest reviews',
  },
  admin: {
    title: 'Owner Analytics & CMS',
    subtitle: 'Revenue insights, live menu editor & printable QR studio',
  },
  website: {
    title: 'Product Website',
    subtitle: 'Marketing landing page & pricing',
  },
};

export const AppShellLayout: React.FC<AppShellProps> = ({
  activeView,
  onChangeView,
  children,
}) => {
  const { state, activeRoom, setActiveRoomId, setCurrency, toggleSound, resetDemo } = useHotel();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawer, setMobileDrawer] = useState(false);

  const kitchenCount = state.orders.filter(
    (o) => o.status === 'new' || o.status === 'preparing'
  ).length;
  const hkCount = state.requests.filter(
    (r) =>
      (r.department === 'housekeeping' || r.department === 'maintenance') &&
      r.status !== 'completed'
  ).length;
  const conciergeCount = state.requests.filter(
    (r) => r.department === 'concierge' && r.status !== 'completed'
  ).length;

  const groups: {
    label: string;
    items: {
      id: AppView;
      label: string;
      icon: React.FC<{ className?: string }>;
      badge?: number;
      badgeCls?: string;
    }[];
  }[] = [
    {
      label: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'guest', label: 'Guest Portal', icon: UtensilsCrossed },
        { id: 'split', label: 'Live Sync View', icon: Columns2 },
      ],
    },
    {
      label: 'Operations',
      items: [
        {
          id: 'kitchen',
          label: 'Kitchen KDS',
          icon: ChefHat,
          badge: kitchenCount,
          badgeCls: 'bg-amber-500 text-white',
        },
        {
          id: 'housekeeping',
          label: 'Housekeeping',
          icon: SprayCan,
          badge: hkCount,
          badgeCls: 'bg-terracotta text-white',
        },
        {
          id: 'frontdesk',
          label: 'Front Desk',
          icon: BellRing,
          badge: conciergeCount,
          badgeCls: 'bg-sky-600 text-white',
        },
      ],
    },
    {
      label: 'Management',
      items: [
        { id: 'admin', label: 'Owner & QR Studio', icon: BarChart3 },
        { id: 'website', label: 'Product Site', icon: Globe },
      ],
    },
  ];

  const meta = VIEW_META[activeView];

  const handleSelect = (id: AppView) => {
    onChangeView(id);
    setMobileDrawer(false);
  };

  const renderSidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-espresso text-ivory">
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-white/10 px-4 shrink-0 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 min-w-0 text-left group"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold text-espresso font-serif text-xl font-bold shadow-sm transition-transform group-hover:scale-105">
              A
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-espresso" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="font-serif text-lg font-bold leading-none text-white truncate">
                  {state.hotelName}
                </p>
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-gold-light mt-1">
                  Aurelia OS
                </p>
              </div>
            )}
          </button>
          {isMobile && (
            <button
              onClick={() => setMobileDrawer(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 no-scrollbar">
          {groups.map((group) => (
            <div key={group.label}>
              {!isCollapsed && (
                <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      title={isCollapsed ? item.label : undefined}
                      className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                        isCollapsed ? 'justify-center' : 'justify-between'
                      } ${
                        active ? 'text-espresso' : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={isMobile ? 'sidebarActiveMobile' : 'sidebarActiveDesktop'}
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-xl bg-gold shadow-sm"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-3 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`relative z-10 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                            active ? 'bg-espresso text-gold-light' : item.badgeCls
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {isCollapsed && item.badge !== undefined && item.badge > 0 && (
                        <span className="absolute right-1.5 top-1.5 z-10 h-2 w-2 rounded-full bg-terracotta ring-2 ring-espresso" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Active Room Summary + Collapse Button */}
        <div className="border-t border-white/10 p-3 space-y-2 shrink-0">
          {!isCollapsed && (
            <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
              <div className="flex items-center justify-between text-[10px] text-white/55 uppercase tracking-wider">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-gold-light" /> Active Room
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-xs font-bold text-white mt-1 truncate">
                Room {activeRoom.number} · {activeRoom.guestName}
              </p>
              <p className="text-[10px] text-white/55 truncate">{activeRoom.type}</p>
            </div>
          )}

          {!isMobile && (
            <button
              onClick={() => setCollapsed((v) => !v)}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold text-white/60 hover:bg-white/10 hover:text-white transition-colors ${
                isCollapsed ? 'justify-center' : ''
              }`}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <>
                  <PanelLeftClose className="h-4 w-4" />
                  <span>Collapse Menu</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full flex bg-ivory text-espresso">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-300 z-40 border-r border-white/10 ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileDrawer && (
          <div className="fixed inset-0 z-[100] lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawer(false)}
              className="fixed inset-0 bg-espresso/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="relative z-10 w-[264px] max-w-[82vw] h-full shadow-elevated"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Contextual Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-sand/80 bg-white/90 px-4 sm:px-6 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawer(true)}
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-sand bg-ivory text-espresso shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl sm:text-2xl font-bold text-espresso leading-none truncate">
                  {meta.title}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-sage-soft border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-sage shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-sage animate-pulse" />
                  Synced
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-muted truncate mt-0.5">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Active Room Selector */}
            <div className="flex items-center gap-1.5 rounded-xl border border-sand bg-ivory px-2.5 py-1.5">
              <DoorOpen className="h-3.5 w-3.5 text-gold-dark shrink-0" />
              <select
                value={activeRoom.id}
                onChange={(e) => setActiveRoomId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-espresso focus:outline-none cursor-pointer max-w-[140px] sm:max-w-none"
                aria-label="Select active room"
              >
                {state.rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    Rm {r.number} · {r.guestName.split(' ')[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* Currency */}
            <select
              value={state.currency}
              onChange={(e) => setCurrency(e.target.value as typeof state.currency)}
              className="hidden sm:block rounded-xl border border-sand bg-ivory px-2.5 py-1.5 text-xs font-semibold text-espresso focus:outline-none cursor-pointer"
              aria-label="Currency"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>

            {/* Sound */}
            <button
              onClick={toggleSound}
              title={state.soundEnabled ? 'Chime bell ON' : 'Chime bell muted'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                state.soundEnabled
                  ? 'border-gold/40 bg-gold-soft text-gold-dark'
                  : 'border-sand bg-ivory text-muted'
              }`}
            >
              {state.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            {/* Reset */}
            <button
              onClick={resetDemo}
              title="Reset demo data"
              className="hidden sm:flex h-9 items-center gap-1.5 rounded-xl border border-sand bg-ivory px-3 text-[11px] font-semibold text-muted hover:text-espresso hover:border-espresso/30 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>
          </div>
        </header>

        {/* Active Panel Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
};
