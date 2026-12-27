import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChefHat, SprayCan, BellRing, Sparkles, ArrowLeftRight } from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { GuestPortal } from '../guest/GuestPortal';
import { KitchenKDS } from '../staff/KitchenKDS';
import { HousekeepingPanel } from '../staff/HousekeepingPanel';
import { FrontDeskPanel } from '../staff/FrontDeskPanel';

export const SplitDemoView: React.FC = () => {
  const { state, activeRoom } = useHotel();
  const [rightPanel, setRightPanel] = useState<'kitchen' | 'housekeeping' | 'frontdesk'>('kitchen');

  const kCount = state.orders.filter((o) => o.status !== 'delivered').length;
  const hCount = state.requests.filter(
    (r) =>
      (r.department === 'housekeeping' || r.department === 'maintenance') &&
      r.status !== 'completed'
  ).length;
  const fCount = state.requests.filter(
    (r) => r.department === 'concierge' && r.status !== 'completed'
  ).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] luxury-mesh px-4 py-5 lg:px-6">
      <div className="mx-auto max-w-[1540px] space-y-4">
        {/* Instructional Sales Demo Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-white/85 px-4 py-2.5 backdrop-blur-md shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso text-gold-light shrink-0">
              <ArrowLeftRight className="h-4 w-4" />
            </span>
            <p className="text-xs text-charcoal">
              <strong className="text-espresso">Real-Time Dual Sync Demo:</strong> Order food or tap{' '}
              <strong>Towels / Soap</strong> on the Guest Phone (left) and watch it chime & appear
              instantly in the Hotel Staff Panel (right)!
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-[11px] font-bold text-sage border border-emerald-200">
            <Sparkles className="h-3 w-3" /> Active Room {activeRoom.number} · {activeRoom.guestName}
          </span>
        </div>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: iPhone Frame Guest Portal */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col items-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-dark mb-3">
              Guest Smartphone · Scanned Room QR
            </p>
            <div className="relative w-full max-w-[380px] h-[740px] rounded-[46px] bg-ivory phone-bezel overflow-hidden">
              {/* Dynamic Island Notch */}
              <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-40 h-5 w-24 rounded-full bg-espresso shadow-md" />
              <div className="h-full pt-4">
                <GuestPortal compact />
              </div>
            </div>
          </div>

          {/* RIGHT: Live Operations Desk */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col h-[780px]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                Live Hotel Staff Console
              </p>
              <div className="flex gap-1.5 rounded-full border border-sand bg-white p-1 shadow-sm">
                {[
                  { id: 'kitchen', label: 'Kitchen KDS', count: kCount, icon: ChefHat },
                  { id: 'housekeeping', label: 'Housekeeping', count: hCount, icon: SprayCan },
                  { id: 'frontdesk', label: 'Front Desk', count: fCount, icon: BellRing },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = rightPanel === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setRightPanel(tab.id as typeof rightPanel)}
                      className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        active ? 'text-ivory' : 'text-charcoal/75 hover:text-espresso'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="splitRightTab"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-espresso"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{tab.label}</span>
                      {tab.count > 0 && (
                        <span
                          className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            active ? 'bg-gold text-espresso' : 'bg-cream text-espresso'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 min-h-0">
              {rightPanel === 'kitchen' && <KitchenKDS embedded />}
              {rightPanel === 'housekeeping' && <HousekeepingPanel embedded />}
              {rightPanel === 'frontdesk' && <FrontDeskPanel embedded />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
