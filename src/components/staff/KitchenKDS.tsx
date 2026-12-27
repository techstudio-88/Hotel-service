import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat, Clock, Flame, CheckCircle2, ArrowRight, Utensils, DoorOpen } from 'lucide-react';
import { OrderStatus } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { formatRawMoney } from '../../utils/currency';
import { formatMinutesClock } from '../../utils/time';
import { DietaryDot, OrderStatusPill } from '../ui/StatusBadge';

const NEXT_STAGE: Record<OrderStatus, { next: OrderStatus; label: string } | null> = {
  new: { next: 'preparing', label: 'Accept & Start Cooking' },
  preparing: { next: 'ready', label: 'Mark Plated & Ready' },
  ready: { next: 'delivering', label: 'Dispatch to Room' },
  delivering: { next: 'delivered', label: 'Confirm Delivered' },
  delivered: null,
};

export const KitchenKDS: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { state, updateOrderStatus } = useHotel();
  const [filter, setFilter] = useState<'active' | OrderStatus>('active');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const counts = {
    new: state.orders.filter((o) => o.status === 'new').length,
    preparing: state.orders.filter((o) => o.status === 'preparing').length,
    ready: state.orders.filter((o) => o.status === 'ready').length,
    delivering: state.orders.filter((o) => o.status === 'delivering').length,
    delivered: state.orders.filter((o) => o.status === 'delivered').length,
  };

  const filtered = state.orders.filter((o) =>
    filter === 'active' ? o.status !== 'delivered' : o.status === filter
  );

  return (
    <div
      className={`bg-[#151311] text-ivory ${
        embedded ? 'rounded-[24px] p-4 border border-white/10 h-full overflow-y-auto' : 'min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8'
      }`}
    >
      <div className={embedded ? '' : 'mx-auto max-w-[1440px]'}>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold/20 text-gold-light border border-gold/30">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-light">
                Live Kitchen Display System
              </p>
              <h2 className={`font-serif font-bold text-white leading-tight ${embedded ? 'text-2xl' : 'text-3xl'}`}>
                Culinary Operations (KDS)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 px-3 py-1 text-amber-300 font-semibold">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
              {counts.new} New
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 px-3 py-1 text-sky-300 font-semibold">
              {counts.preparing} Cooking
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-emerald-300 font-semibold">
              {counts.ready} Ready
            </span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar mb-5">
          {(
            [
              { id: 'active', label: `Active (${state.orders.length - counts.delivered})` },
              { id: 'new', label: `New (${counts.new})` },
              { id: 'preparing', label: `Cooking (${counts.preparing})` },
              { id: 'ready', label: `Ready (${counts.ready})` },
              { id: 'delivering', label: `On Way (${counts.delivering})` },
              { id: 'delivered', label: `Done (${counts.delivered})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                filter === t.id
                  ? 'bg-gold text-espresso'
                  : 'bg-white/5 text-white/70 hover:bg-white/10 border border-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Ticket Grid */}
        <div
          className={`grid gap-4 ${
            embedded ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
          }`}
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((order) => {
              const elapsedMin = Math.floor((now - order.createdAt) / 60000);
              const isLate = order.status !== 'delivered' && elapsedMin >= order.estimatedMin;
              const next = NEXT_STAGE[order.status];

              return (
                <motion.div
                  layout
                  key={order.id}
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className={`flex flex-col justify-between rounded-2xl border p-4 shadow-lg transition-colors ${
                    order.status === 'new'
                      ? 'bg-[#211B14] border-amber-400/50 ring-1 ring-amber-400/20'
                      : order.status === 'ready'
                        ? 'bg-[#191D23] border-violet-400/40'
                        : 'bg-[#1D1A17] border-white/10'
                  }`}
                >
                  <div>
                    {/* Ticket Header */}
                    <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-gold text-espresso px-2 py-0.5 text-xs font-mono font-bold">
                            <DoorOpen className="h-3 w-3" /> RM {order.roomNumber}
                          </span>
                          <span className="font-mono text-[11px] text-white/60">{order.id}</span>
                        </div>
                        <p className="text-xs font-semibold text-white/90 mt-1.5">
                          {order.guestName} · <span className="text-gold-light">{order.deliveryTiming}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <OrderStatusPill status={order.status} dark />
                        <p
                          className={`mt-1.5 inline-flex items-center gap-1 font-mono text-xs font-bold ${
                            isLate ? 'text-orange-400 animate-pulse' : 'text-white/70'
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {formatMinutesClock(order.createdAt, now)}
                        </p>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="py-3 space-y-2.5">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/10 font-mono text-xs font-bold text-gold-light shrink-0">
                            {item.quantity}×
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <DietaryDot type={item.dietary} />
                              <p className="text-xs font-bold text-white leading-snug">
                                {item.name}
                              </p>
                            </div>
                            <p className="text-[11px] text-white/55 mt-0.5">
                              {item.portion}
                              {item.spice ? ` · ${item.spice}` : ''}
                              {item.addons.length > 0 ? ` · +${item.addons.join(', ')}` : ''}
                            </p>
                            {item.notes && (
                              <p className="mt-1 inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-200">
                                <Flame className="h-2.5 w-2.5" /> {item.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-white/60">
                      <span className="uppercase tracking-wider font-semibold">
                        {order.paymentMethod === 'room_folio'
                          ? 'Charge to Room'
                          : order.paymentMethod.toUpperCase()}
                      </span>
                      <span className="font-mono font-bold text-white">
                        {formatRawMoney(order.totalINR, state.currency)}
                      </span>
                    </div>

                    {next ? (
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => updateOrderStatus(order.id, next.next)}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                          order.status === 'new'
                            ? 'bg-gold text-espresso hover:bg-gold-light'
                            : order.status === 'preparing'
                              ? 'bg-sky-500 text-white hover:bg-sky-400'
                              : order.status === 'ready'
                                ? 'bg-violet-500 text-white hover:bg-violet-400'
                                : 'bg-emerald-500 text-white hover:bg-emerald-400'
                        }`}
                      >
                        {next.label}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </motion.button>
                    ) : (
                      <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 py-2 text-xs font-bold text-emerald-300 border border-emerald-400/20">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed & Signed
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 py-16 text-center">
            <Utensils className="h-8 w-8 text-white/30 mb-3" />
            <p className="font-serif text-2xl font-bold text-white/80">All caught up, Chef!</p>
            <p className="text-xs text-white/50 mt-1">
              Place a test order from the Guest QR Menu to watch it chime live here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
