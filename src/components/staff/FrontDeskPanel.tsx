import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BellRing,
  Star,
  Clock,
  CheckCircle2,
  DoorOpen,
  Lightbulb,
  Snowflake,
  MessageSquareQuote,
} from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { formatRawMoney } from '../../utils/currency';
import { formatElapsed } from '../../utils/time';
import { RequestStatusPill, RoomStatusPill } from '../ui/StatusBadge';
import { ServiceIcon } from '../ui/ServiceIcon';

export const FrontDeskPanel: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { state, updateRequestStatus, setActiveRoomId } = useHotel();
  const [tab, setTab] = useState<'requests' | 'rooms' | 'feedback'>('requests');

  const conciergeReqs = state.requests.filter((r) => r.department === 'concierge');

  return (
    <div
      className={
        embedded
          ? 'p-4 rounded-[24px] bg-white border border-sand h-full overflow-y-auto'
          : 'min-h-[calc(100vh-4rem)] bg-ivory p-4 sm:p-6 lg:p-8'
      }
    >
      <div className={embedded ? '' : 'mx-auto max-w-[1440px] space-y-6'}>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-espresso text-gold-light">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                Reception & Guest Relations
              </p>
              <h2 className={`font-serif font-bold text-espresso leading-tight ${embedded ? 'text-2xl' : 'text-3xl'}`}>
                Front Desk & Concierge
              </h2>
            </div>
          </div>

          <div className="flex gap-1.5 rounded-full bg-cream p-1 border border-sand">
            {[
              { id: 'requests', label: `Concierge (${conciergeReqs.filter((r) => r.status !== 'completed').length})` },
              { id: 'rooms', label: 'Suites Directory' },
              { id: 'feedback', label: `Reviews (${state.feedbacks.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  tab === t.id ? 'bg-espresso text-ivory' : 'text-charcoal/70 hover:text-espresso'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tab === 'requests' && (
            <motion.div
              key="requests"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`grid gap-4 ${embedded ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'}`}
            >
              {conciergeReqs.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between rounded-2xl border border-sand bg-white p-4 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-dark shrink-0">
                          <ServiceIcon
                            name={
                              state.serviceCatalog.find((s) => s.id === req.serviceId)?.iconName ??
                              'bell'
                            }
                            className="h-5 w-5"
                          />
                        </div>
                        <div>
                          <span className="inline-flex items-center gap-1 rounded bg-espresso px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold-light">
                            <DoorOpen className="h-2.5 w-2.5" /> RM {req.roomNumber}
                          </span>
                          <h4 className="text-sm font-bold text-espresso mt-1 leading-tight">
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
                        {formatElapsed(req.createdAt)} ·{' '}
                        {req.preferredTime ?? `ETA ${req.etaMin}m`}
                      </p>
                      {req.priceINR > 0 && (
                        <p className="font-mono font-bold text-espresso">
                          Billable: {formatRawMoney(req.priceINR, state.currency)}
                        </p>
                      )}
                      {req.notes && (
                        <p className="mt-1.5 rounded-xl bg-cream/80 px-2.5 py-1.5 text-[11px] italic text-charcoal">
                          “{req.notes}”
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-sand flex gap-2">
                    {req.status !== 'completed' ? (
                      <>
                        <select
                          value={req.assignedTo ?? ''}
                          onChange={(e) => {
                            if (e.target.value) {
                              updateRequestStatus(req.id, 'assigned', e.target.value);
                            }
                          }}
                          className="flex-1 rounded-xl border border-sand bg-ivory px-2 py-1.5 text-xs"
                        >
                          <option value="">Assign concierge...</option>
                          {state.staffRoster.concierge.map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() =>
                            updateRequestStatus(
                              req.id,
                              'completed',
                              req.assignedTo ?? state.staffRoster.concierge[0]
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-sage px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Done
                        </button>
                      </>
                    ) : (
                      <p className="w-full text-center text-xs font-semibold text-sage">
                        ✓ Fulfilled by {req.assignedTo ?? 'Concierge'}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {tab === 'rooms' && (
            <motion.div
              key="rooms"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
            >
              {state.rooms.map((room) => {
                const roomBill =
                  state.orders
                    .filter((o) => o.roomId === room.id && o.paymentMethod === 'room_folio')
                    .reduce((s, o) => s + o.totalINR, 0) +
                  state.requests
                    .filter((r) => r.roomId === room.id)
                    .reduce((s, r) => s + r.priceINR, 0);

                return (
                  <div
                    key={room.id}
                    className="rounded-2xl border border-sand bg-white p-4 shadow-sm hover:border-gold transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-mono text-lg font-bold text-espresso">
                          Room {room.number}
                        </p>
                        <p className="text-[11px] text-muted">{room.name}</p>
                      </div>
                      <RoomStatusPill status={room.status} />
                    </div>
                    <div className="mt-3 space-y-1 text-xs border-y border-sand/60 py-2.5">
                      <p className="font-semibold text-espresso">{room.guestName}</p>
                      <p className="text-[11px] text-muted">
                        Stay: {room.checkIn} → {room.checkOut} · {room.adults} Guest(s)
                      </p>
                      <div className="flex items-center gap-3 pt-1 text-[11px] text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Snowflake className="h-3 w-3 text-sky-500" /> {room.smart.acTemp}°C
                        </span>
                        <span className="inline-flex items-center gap-1 capitalize">
                          <Lightbulb className="h-3 w-3 text-gold-dark" /> {room.smart.lightScene}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-muted uppercase tracking-wider">Folio</p>
                        <p className="font-mono text-xs font-bold text-espresso">
                          {formatRawMoney(roomBill, state.currency)}
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveRoomId(room.id)}
                        className="rounded-full bg-cream px-3 py-1 text-[10px] font-bold text-espresso hover:bg-espresso hover:text-ivory transition-colors"
                      >
                        Focus Guest View
                      </button>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {tab === 'feedback' && (
            <motion.div
              key="feedback"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {state.feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className="rounded-2xl border border-sand bg-white p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= fb.rating ? 'fill-gold text-gold' : 'text-sand'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[10px] font-bold text-gold-dark">
                      {fb.department}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-charcoal flex items-start gap-2">
                    <MessageSquareQuote className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                    <span>{fb.comment}</span>
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-sand/60 text-[11px] text-muted">
                    <span className="font-semibold text-espresso">
                      {fb.guestName} · Rm {fb.roomNumber}
                    </span>
                    <span>{formatElapsed(fb.createdAt)}</span>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
