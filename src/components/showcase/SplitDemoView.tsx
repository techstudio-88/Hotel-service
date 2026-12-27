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
    <div className="p-4 sm:p-6 max-w-[1680px] mx-auto space-y-4">
      {/* Info Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-espresso text-gold-light shrink-0">
            <ArrowLeftRight className="h-4 w-4" />
          </span>
          <p className="text-xs text-charcoal">
            <strong className="text-espresso">Dual Live Workspace:</strong> Place an order or
            request <strong>Towels / Soap</strong> on the left Guest Portal and watch it chime &
            sync instantaneously on the right Staff Panel!
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-[11px] font-bold text-sage border border-emerald-200">
          <Sparkles className="h-3 w-3" /> Room {activeRoom.number} · {activeRoom.guestName}
        </span>
      </div>

      {/* Full-Width Side-by-Side Panels (NO fake phone frame!) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* LEFT: Clean Full-Panel Guest Portal */}
        <div className="xl:col-span-6 h-[calc(100vh-12rem)] min-h-[640px] flex flex-col">
          <GuestPortal compact />
        </div>

        {/* RIGHT: Switchable Staff Panel */}
        <div className="xl:col-span-6 h-[calc(100vh-12rem)] min-h-[640px] flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-dark">
              Live Staff Console
            </span>
            <div className="flex gap-1 rounded-full border border-sand bg-white p-1 shadow-sm">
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
                    className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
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
  );
};
