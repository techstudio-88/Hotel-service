import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SprayCan,
  AlertCircle,
  Clock,
  CheckCircle2,
  UserCheck,
  DoorOpen,
  ArrowRight,
  Wrench,
} from 'lucide-react';
import { RoomStatus } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { formatElapsed } from '../../utils/time';
import { RequestStatusPill, RoomStatusPill } from '../ui/StatusBadge';
import { ServiceIcon } from '../ui/ServiceIcon';

export const HousekeepingPanel: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { state, updateRequestStatus, updateRoomStatus } = useHotel();
  const [filter, setFilter] = useState<'active' | 'pending' | 'completed'>('active');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(id);
  }, []);

  const hkRequests = state.requests.filter(
    (r) => r.department === 'housekeeping' || r.department === 'maintenance'
  );

  const filtered = hkRequests.filter((r) => {
    if (filter === 'active') return r.status !== 'completed';
    if (filter === 'pending') return r.status === 'pending';
    return r.status === 'completed';
  });

  const urgentCount = hkRequests.filter(
    (r) => r.priority === 'urgent' && r.status !== 'completed'
  ).length;
  const murCount = state.rooms.filter((r) => r.status === 'mur').length;

  return (
    <div className={embedded ? 'p-4 rounded-[24px] bg-white border border-sand h-full overflow-y-auto' : 'min-h-[calc(100vh-4rem)] bg-ivory p-4 sm:p-6 lg:p-8'}>
      <div className={embedded ? '' : 'mx-auto max-w-[1440px] space-y-6'}>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-dark border border-gold/30">
              <SprayCan className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                Housekeeping & Maintenance Dispatch
              </p>
              <h2 className={`font-serif font-bold text-espresso leading-tight ${embedded ? 'text-2xl' : 'text-3xl'}`}>
                Towels, Soap, Cleaning & Tech
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {urgentCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-terracotta-soft border border-orange-200 px-3 py-1 font-bold text-terracotta">
                <AlertCircle className="h-3.5 w-3.5 animate-pulse" /> {urgentCount} Urgent
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 font-bold text-amber-800">
              {murCount} Make Up Room
            </span>
          </div>
        </div>

        {/* Live Room Status Board (Compact in embedded mode) */}
        {!embedded && (
          <div className="rounded-3xl border border-sand bg-white p-5 shadow-luxury">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-espresso">
                  Live Room Status Board
                </h3>
                <p className="text-xs text-muted">
                  Syncs live with each guest’s DND / Make Up Room switch
                </p>
              </div>
              <span className="text-[11px] text-muted">Click any room to cycle status</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {state.rooms.map((room) => {
                const cycle: Record<RoomStatus, RoomStatus> = {
                  clean: 'occupied',
                  occupied: 'mur',
                  mur: 'inspecting',
                  inspecting: 'clean',
                  dnd: 'clean',
                };
                const bg =
                  room.status === 'dnd'
                    ? 'border-orange-300 bg-terracotta-soft/70'
                    : room.status === 'mur'
                      ? 'border-amber-300 bg-amber-50'
                      : room.status === 'clean'
                        ? 'border-emerald-200 bg-sage-soft/60'
                        : 'border-sand bg-ivory';

                return (
                  <motion.button
                    key={room.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => updateRoomStatus(room.id, cycle[room.status])}
                    className={`rounded-2xl border p-3 text-left transition-all hover:shadow-md ${bg}`}
                  >
                    <p className="font-mono text-sm font-bold text-espresso">{room.number}</p>
                    <p className="text-[10px] text-muted truncate mt-0.5">{room.type}</p>
                    <div className="mt-2">
                      <RoomStatusPill status={room.status} />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter Pills */}
        <div className="flex gap-2 mb-4">
          {(
            [
              { id: 'active', label: `Open Requests (${hkRequests.filter((r) => r.status !== 'completed').length})` },
              { id: 'pending', label: `Unassigned (${hkRequests.filter((r) => r.status === 'pending').length})` },
              { id: 'completed', label: `Completed (${hkRequests.filter((r) => r.status === 'completed').length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                filter === t.id
                  ? 'bg-espresso text-ivory'
                  : 'bg-cream text-charcoal/75 hover:bg-sand'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Requests Grid */}
        <div
          className={`grid gap-4 ${
            embedded ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
          }`}
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((req) => {
              const roster =
                req.department === 'maintenance'
                  ? state.staffRoster.maintenance
                  : state.staffRoster.housekeeping;
              const isUrgent = req.priority === 'urgent' && req.status !== 'completed';

              return (
                <motion.div
                  layout
                  key={req.id}
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  className={`flex flex-col justify-between rounded-2xl border p-4 shadow-sm bg-white ${
                    isUrgent
                      ? 'border-terracotta/60 ring-1 ring-terracotta/20'
                      : 'border-sand'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${
                            req.department === 'maintenance'
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-gold-soft text-gold-dark'
                          }`}
                        >
                          {req.department === 'maintenance' ? (
                            <Wrench className="h-5 w-5" />
                          ) : (
                            <ServiceIcon name={state.serviceCatalog.find((s) => s.id === req.serviceId)?.iconName ?? 'sparkles'} className="h-5 w-5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded bg-espresso px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold-light">
                              <DoorOpen className="h-2.5 w-2.5" /> {req.roomNumber}
                            </span>
                            {isUrgent && (
                              <span className="rounded bg-terracotta px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                Urgent
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-bold text-espresso mt-1 leading-snug">
                            {req.quantity > 1 ? `${req.quantity}× ` : ''}
                            {req.title}
                          </h4>
                        </div>
                      </div>
                      <RequestStatusPill status={req.status} />
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-muted">
                      <p>
                        Guest: <span className="font-semibold text-espresso">{req.guestName}</span>
                      </p>
                      <p className="inline-flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-gold-dark" />
                        {formatElapsed(req.createdAt, now)} · SLA ~{req.etaMin}m
                        {req.preferredTime ? ` · ${req.preferredTime}` : ''}
                      </p>
                      {req.notes && (
                        <p className="mt-1.5 rounded-xl bg-cream/80 px-2.5 py-1.5 text-[11px] italic text-charcoal">
                          “{req.notes}”
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-sand space-y-2.5">
                    {req.status !== 'completed' ? (
                      <>
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-3.5 w-3.5 text-muted shrink-0" />
                          <select
                            value={req.assignedTo ?? ''}
                            onChange={(e) => {
                              if (e.target.value) {
                                updateRequestStatus(req.id, 'assigned', e.target.value);
                              }
                            }}
                            className="flex-1 rounded-xl border border-sand bg-ivory px-2.5 py-1.5 text-xs font-medium text-espresso focus:border-gold focus:outline-none"
                          >
                            <option value="">Assign attendant...</option>
                            {roster.map((name) => (
                              <option key={name} value={name}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          {req.status !== 'in_progress' && (
                            <button
                              onClick={() =>
                                updateRequestStatus(
                                  req.id,
                                  'in_progress',
                                  req.assignedTo ?? roster[0]
                                )
                              }
                              className="inline-flex items-center justify-center gap-1 rounded-xl border border-espresso bg-white py-2 text-[11px] font-bold text-espresso hover:bg-cream transition-colors"
                            >
                              Dispatch <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                          <button
                            onClick={() =>
                              updateRequestStatus(
                                req.id,
                                'completed',
                                req.assignedTo ?? roster[0]
                              )
                            }
                            className={`inline-flex items-center justify-center gap-1 rounded-xl bg-sage py-2 text-[11px] font-bold text-white hover:bg-emerald-800 transition-colors ${
                              req.status === 'in_progress' ? 'col-span-2' : ''
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Mark Done
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="text-center text-xs font-semibold text-sage">
                        ✓ Completed by {req.assignedTo ?? 'Team'}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="rounded-3xl border border-dashed border-sand bg-white/60 py-14 text-center">
            <p className="font-serif text-2xl font-bold text-espresso">No pending requests</p>
            <p className="text-xs text-muted mt-1">
              Request fresh towels or artisan soap from the Guest Portal to watch it appear here live.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
