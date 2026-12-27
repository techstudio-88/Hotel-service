import React from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import {
  TrendingUp,
  ChefHat,
  SprayCan,
  Star,
  ArrowRight,
  UtensilsCrossed,
  BellRing,
  QrCode,
  Columns2,
  Clock,
  CheckCircle2,
  DoorOpen,
} from 'lucide-react';
import { AppView, RoomStatus } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { formatRawMoney } from '../../utils/currency';
import { formatElapsed } from '../../utils/time';
import { OrderStatusPill, RequestStatusPill, RoomStatusPill } from '../ui/StatusBadge';

const TREND = [
  { day: 'Mon', val: 42000 },
  { day: 'Tue', val: 48500 },
  { day: 'Wed', val: 53200 },
  { day: 'Thu', val: 61800 },
  { day: 'Fri', val: 78400 },
  { day: 'Sat', val: 92600 },
  { day: 'Sun', val: 84500 },
];

export const DashboardOverview: React.FC<{ onNavigate: (v: AppView) => void }> = ({
  onNavigate,
}) => {
  const { state, updateOrderStatus, updateRequestStatus, updateRoomStatus } = useHotel();

  const activeOrders = state.orders.filter((o) => o.status !== 'delivered');
  const activeRequests = state.requests.filter((r) => r.status !== 'completed');
  const liveRevenue =
    84500 +
    state.orders.reduce((s, o) => s + o.totalINR, 0) +
    state.requests.reduce((s, r) => s + r.priceINR, 0);
  const avgRating =
    state.feedbacks.length > 0
      ? (state.feedbacks.reduce((s, f) => s + f.rating, 0) / state.feedbacks.length).toFixed(1)
      : '4.9';

  const quickPanels: {
    id: AppView;
    title: string;
    desc: string;
    icon: React.FC<{ className?: string }>;
    tone: string;
  }[] = [
    {
      id: 'guest',
      title: 'Guest QR Portal',
      desc: 'Menu, towels, soap & spa',
      icon: UtensilsCrossed,
      tone: 'bg-gold-soft text-gold-dark',
    },
    {
      id: 'kitchen',
      title: 'Kitchen KDS',
      desc: `${activeOrders.length} active food orders`,
      icon: ChefHat,
      tone: 'bg-espresso text-gold-light',
    },
    {
      id: 'housekeeping',
      title: 'Housekeeping',
      desc: `${activeRequests.filter((r) => r.department !== 'concierge').length} open room tasks`,
      icon: SprayCan,
      tone: 'bg-sage-soft text-sage',
    },
    {
      id: 'frontdesk',
      title: 'Front Desk',
      desc: 'Valet, spa & reviews',
      icon: BellRing,
      tone: 'bg-sky-50 text-sky-800',
    },
    {
      id: 'split',
      title: 'Live Sync View',
      desc: 'Guest + Staff side-by-side',
      icon: Columns2,
      tone: 'bg-amber-50 text-amber-800',
    },
    {
      id: 'admin',
      title: 'CMS & QR Studio',
      desc: 'Edit menu & print QRs',
      icon: QrCode,
      tone: 'bg-terracotta-soft text-terracotta',
    },
  ];

  const cycleRoom: Record<RoomStatus, RoomStatus> = {
    clean: 'occupied',
    occupied: 'mur',
    mur: 'inspecting',
    inspecting: 'clean',
    dnd: 'clean',
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
      {/* Welcome Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sand bg-white p-5 sm:p-6 shadow-luxury">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-dark">
            {state.hotelName} · Property Operations
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-espresso mt-1 leading-tight">
            Everything Running Smoothly Today
          </h2>
          <p className="text-xs text-muted mt-1">
            Jump directly into any department panel or manage live kitchen, towel, soap & concierge
            requests right from here.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => onNavigate('guest')}
            className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-bold text-ivory shadow-sm hover:bg-charcoal transition-colors"
          >
            <UtensilsCrossed className="h-3.5 w-3.5 text-gold-light" /> Open Guest Menu
          </button>
          <button
            onClick={() => onNavigate('split')}
            className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold-soft px-4 py-2.5 text-xs font-bold text-gold-dark hover:bg-gold hover:text-espresso transition-colors"
          >
            <Columns2 className="h-3.5 w-3.5" /> Live Sync View
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Today's Revenue",
            value: formatRawMoney(liveRevenue, state.currency),
            note: '+28% vs phone ordering',
            icon: TrendingUp,
            accent: 'text-sage',
            bg: 'bg-sage-soft',
          },
          {
            label: 'Active Kitchen Tickets',
            value: String(activeOrders.length),
            note: `${state.orders.filter((o) => o.status === 'new').length} awaiting acceptance`,
            icon: ChefHat,
            accent: 'text-amber-700',
            bg: 'bg-amber-50',
          },
          {
            label: 'Open Guest Requests',
            value: String(activeRequests.length),
            note: 'Towels, soap, cleaning & valet',
            icon: SprayCan,
            accent: 'text-terracotta',
            bg: 'bg-terracotta-soft',
          },
          {
            label: 'Guest Satisfaction',
            value: `${avgRating} / 5.0`,
            note: `${state.feedbacks.length} verified QR ratings`,
            icon: Star,
            accent: 'text-gold-dark',
            bg: 'bg-gold-soft',
          },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-3xl border border-sand bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  {kpi.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.bg} ${kpi.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="font-serif text-3xl sm:text-4xl font-bold text-espresso mt-2">
                {kpi.value}
              </p>
              <p className={`text-[11px] font-semibold mt-1 ${kpi.accent}`}>{kpi.note}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Panel Launch Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {quickPanels.map((p) => {
          const Icon = p.icon;
          return (
            <motion.button
              key={p.id}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate(p.id)}
              className="group flex flex-col items-start rounded-2xl border border-sand bg-white p-4 text-left shadow-sm hover:border-gold transition-all"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${p.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-xs font-bold text-espresso mt-3 flex items-center gap-1">
                {p.title}
                <ArrowRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gold-dark" />
              </p>
              <p className="text-[10px] text-muted mt-0.5 leading-snug">{p.desc}</p>
            </motion.button>
          );
        })}
      </div>

      {/* Live Operations Queues */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Active Dining Orders */}
        <div className="xl:col-span-6 rounded-3xl border border-sand bg-white p-5 shadow-luxury flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">Live Kitchen Queue</h3>
              <p className="text-[11px] text-muted">Latest in-room food orders</p>
            </div>
            <button
              onClick={() => onNavigate('kitchen')}
              className="text-xs font-bold text-gold-dark hover:underline inline-flex items-center gap-1"
            >
              Open KDS <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5 flex-1">
            {activeOrders.slice(0, 4).map((o) => {
              const nextMap = {
                new: 'preparing',
                preparing: 'ready',
                ready: 'delivering',
                delivering: 'delivered',
                delivered: 'delivered',
              } as const;
              return (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-ivory/70 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-espresso px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold-light">
                        <DoorOpen className="h-2.5 w-2.5" /> {o.roomNumber}
                      </span>
                      <span className="font-mono text-[10px] text-muted">{o.id}</span>
                      <OrderStatusPill status={o.status} />
                    </div>
                    <p className="text-xs font-bold text-espresso mt-1 truncate">
                      {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </p>
                    <p className="text-[10px] text-muted inline-flex items-center gap-1 mt-0.5">
                      <Clock className="h-2.5 w-2.5" /> {formatElapsed(o.createdAt)} ·{' '}
                      {formatRawMoney(o.totalINR, state.currency)}
                    </p>
                  </div>
                  <button
                    onClick={() => updateOrderStatus(o.id, nextMap[o.status])}
                    className="rounded-xl bg-espresso px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ivory hover:bg-gold hover:text-espresso transition-colors shrink-0"
                  >
                    Advance →
                  </button>
                </div>
              );
            })}
            {activeOrders.length === 0 && (
              <p className="py-10 text-center text-xs text-muted rounded-2xl border border-dashed border-sand">
                Kitchen is all caught up!
              </p>
            )}
          </div>
        </div>

        {/* Active Housekeeping & Concierge Requests */}
        <div className="xl:col-span-6 rounded-3xl border border-sand bg-white p-5 shadow-luxury flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">
                Towels, Soap & Service Queue
              </h3>
              <p className="text-[11px] text-muted">Housekeeping, cleaning & concierge</p>
            </div>
            <button
              onClick={() => onNavigate('housekeeping')}
              className="text-xs font-bold text-gold-dark hover:underline inline-flex items-center gap-1"
            >
              Open Panel <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5 flex-1">
            {activeRequests.slice(0, 4).map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-ivory/70 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-espresso px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold-light">
                      <DoorOpen className="h-2.5 w-2.5" /> {r.roomNumber}
                    </span>
                    {r.priority === 'urgent' && (
                      <span className="rounded bg-terracotta px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        Urgent
                      </span>
                    )}
                    <RequestStatusPill status={r.status} />
                  </div>
                  <p className="text-xs font-bold text-espresso mt-1 truncate">
                    {r.quantity > 1 ? `${r.quantity}× ` : ''}
                    {r.title}
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">
                    {r.department} · {formatElapsed(r.createdAt)}
                    {r.assignedTo ? ` · ${r.assignedTo}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => updateRequestStatus(r.id, 'completed', r.assignedTo ?? 'Priya Sharma')}
                  className="inline-flex items-center gap-1 rounded-xl bg-sage px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-emerald-800 transition-colors shrink-0"
                >
                  <CheckCircle2 className="h-3 w-3" /> Done
                </button>
              </div>
            ))}
            {activeRequests.length === 0 && (
              <p className="py-10 text-center text-xs text-muted rounded-2xl border border-dashed border-sand">
                No pending service requests.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Room Status Board + Revenue Mini Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-3xl border border-sand bg-white p-5 shadow-luxury">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">Room Status Overview</h3>
              <p className="text-[11px] text-muted">Click any room to cycle status live</p>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              {state.rooms.length} Active Units
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {state.rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => updateRoomStatus(room.id, cycleRoom[room.status])}
                className="rounded-2xl border border-sand bg-ivory/70 p-3 text-left hover:border-gold transition-all"
              >
                <p className="font-mono text-sm font-bold text-espresso">{room.number}</p>
                <p className="text-[10px] text-muted truncate mt-0.5">{room.guestName}</p>
                <div className="mt-2">
                  <RoomStatusPill status={room.status} />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 rounded-3xl border border-sand bg-white p-5 shadow-luxury flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-serif text-xl font-bold text-espresso">7-Day Revenue Trend</h3>
              <p className="text-[11px] text-muted">Dining & paid services</p>
            </div>
            <button
              onClick={() => onNavigate('admin')}
              className="text-xs font-bold text-gold-dark hover:underline"
            >
              Full Report →
            </button>
          </div>
          <div className="h-[190px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREND}>
                <defs>
                  <linearGradient id="dashGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B88A44" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#B88A44" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECE6DC" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6F665C' }} />
                <YAxis tick={{ fontSize: 11, fill: '#6F665C' }} width={46} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #E8E0D4', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="val"
                  name="Revenue"
                  stroke="#B88A44"
                  strokeWidth={2.5}
                  fill="url(#dashGold)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
