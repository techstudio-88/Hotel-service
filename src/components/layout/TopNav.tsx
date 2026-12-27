import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Columns2,
  Smartphone,
  ChefHat,
  SprayCan,
  BellRing,
  BarChart3,
  Volume2,
  VolumeX,
  RotateCcw,
  Menu,
  X,
  DoorOpen,
} from 'lucide-react';
import { AppView } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { CURRENCY_OPTIONS } from '../../utils/currency';

interface TopNavProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ activeView, onChangeView }) => {
  const { state, activeRoom, setActiveRoomId, setCurrency, toggleSound, resetDemo } = useHotel();
  const [mobileOpen, setMobileOpen] = useState(false);

  const newKitchenCount = state.orders.filter(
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

  const navItems: {
    id: AppView;
    label: string;
    short: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
    badgeTone?: string;
  }[] = [
    { id: 'showcase', label: 'Website', short: 'Home', icon: Sparkles },
    { id: 'split', label: 'Live Split Demo', short: 'Split Demo', icon: Columns2 },
    { id: 'guest', label: 'Guest QR', short: 'Guest', icon: Smartphone },
    {
      id: 'kitchen',
      label: 'Kitchen KDS',
      short: 'Kitchen',
      icon: ChefHat,
      badge: newKitchenCount,
      badgeTone: 'bg-amber-500 text-white',
    },
    {
      id: 'housekeeping',
      label: 'Housekeeping',
      short: 'HK',
      icon: SprayCan,
      badge: hkCount,
      badgeTone: 'bg-terracotta text-white',
    },
    {
      id: 'frontdesk',
      label: 'Front Desk',
      short: 'Desk',
      icon: BellRing,
      badge: conciergeCount,
      badgeTone: 'bg-sky-600 text-white',
    },
    { id: 'admin', label: 'Owner & QR', short: 'Admin', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-sand/80 bg-ivory/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 lg:px-6">
        {/* Brand */}
        <button
          onClick={() => onChangeView('showcase')}
          className="flex items-center gap-2.5 shrink-0 group text-left"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-espresso text-gold-light shadow-sm transition-transform group-hover:scale-105">
            <span className="font-serif text-xl font-bold leading-none">A</span>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-gold border-2 border-ivory" />
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="font-serif text-lg font-bold tracking-tight text-espresso leading-none">
              {state.hotelName}
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-dark mt-0.5">
              Aurelia OS · Live Demo
            </p>
          </div>
        </button>

        {/* Center Switcher Pill (Desktop) */}
        <nav className="hidden xl:flex items-center gap-1 rounded-full border border-sand bg-cream/80 p-1 shadow-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active ? 'text-ivory' : 'text-charcoal/75 hover:text-espresso'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-espresso shadow-sm"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`relative z-10 ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                      active ? 'bg-gold text-espresso' : item.badgeTone
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Compact nav for md-lg */}
        <nav className="hidden md:flex xl:hidden items-center gap-1 rounded-full border border-sand bg-cream/80 p-1 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                className={`relative flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  active ? 'bg-espresso text-ivory' : 'text-charcoal/75 hover:text-espresso'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.short}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`inline-flex h-3.5 min-w-[14px] items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                      active ? 'bg-gold text-espresso' : item.badgeTone
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Active Room Selector */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-sand bg-white px-2.5 py-1 shadow-sm">
            <DoorOpen className="h-3.5 w-3.5 text-gold-dark shrink-0" />
            <select
              value={activeRoom.id}
              onChange={(e) => setActiveRoomId(e.target.value)}
              className="bg-transparent text-xs font-semibold text-espresso focus:outline-none cursor-pointer pr-1"
              aria-label="Select active demo room"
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
            className="hidden sm:block rounded-full border border-sand bg-white px-2.5 py-1 text-xs font-semibold text-espresso shadow-sm focus:outline-none cursor-pointer"
            aria-label="Currency"
          >
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>

          {/* Audio Chime Toggle */}
          <button
            onClick={toggleSound}
            title={state.soundEnabled ? 'Bell chime ON' : 'Bell chime muted'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
              state.soundEnabled
                ? 'border-gold/40 bg-gold-soft text-gold-dark'
                : 'border-sand bg-white text-muted'
            }`}
          >
            {state.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {/* Reset Demo */}
          <button
            onClick={resetDemo}
            title="Reset demo data"
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-white text-muted hover:text-espresso hover:border-espresso/30 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-sand bg-espresso text-ivory"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden border-t border-sand bg-ivory"
          >
            <div className="grid grid-cols-2 gap-2 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onChangeView(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                      active
                        ? 'bg-espresso text-ivory border-espresso'
                        : 'bg-white text-espresso border-sand'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${item.badgeTone}`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2 px-3 pb-3">
              <select
                value={activeRoom.id}
                onChange={(e) => setActiveRoomId(e.target.value)}
                className="flex-1 rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold"
              >
                {state.rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    Room {r.number} — {r.guestName}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  resetDemo();
                  setMobileOpen(false);
                }}
                className="rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold text-muted"
              >
                Reset
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
