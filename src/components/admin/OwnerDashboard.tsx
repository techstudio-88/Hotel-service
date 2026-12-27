import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  BarChart3,
  UtensilsCrossed,
  QrCode,
  TrendingUp,
  Star,
  Clock,
  Sparkles,
  Plus,
  Trash2,
  Building2,
} from 'lucide-react';
import { DietaryType, MenuCategory } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { formatRawMoney } from '../../utils/currency';
import { DietaryDot } from '../ui/StatusBadge';
import { QRStudio } from './QRStudio';

const WEEKLY_DATA = [
  { day: 'Mon', dining: 38400, services: 12200 },
  { day: 'Tue', dining: 44100, services: 15800 },
  { day: 'Wed', dining: 49200, services: 18400 },
  { day: 'Thu', dining: 56800, services: 21500 },
  { day: 'Fri', dining: 72400, services: 28900 },
  { day: 'Sat', dining: 88600, services: 34200 },
  { day: 'Sun', dining: 79300, services: 29800 },
];

const PIE_COLORS = ['#B88A44', '#2D6A4F', '#C85A32', '#1A1714'];

export const OwnerDashboard: React.FC = () => {
  const {
    state,
    setHotelName,
    toggleMenuAvailability,
    updateMenuPrice,
    addMenuItem,
    deleteMenuItem,
    toggleServiceAvailability,
  } = useHotel();

  const [tab, setTab] = useState<'analytics' | 'catalog' | 'qr'>('analytics');
  const [newDish, setNewDish] = useState({
    name: '',
    category: 'Indian Mains' as MenuCategory,
    priceINR: 750,
    dietary: 'veg' as DietaryType,
    description: 'House signature dish freshly prepared to order.',
    image: '/images/paneer-tikka.jpg',
  });

  const liveDiningRevenue = state.orders.reduce((s, o) => s + o.totalINR, 0);
  const liveServiceRevenue = state.requests.reduce((s, r) => s + r.priceINR, 0);
  const totalToday = 84500 + liveDiningRevenue + liveServiceRevenue;
  const avgRating =
    state.feedbacks.length > 0
      ? (state.feedbacks.reduce((s, f) => s + f.rating, 0) / state.feedbacks.length).toFixed(1)
      : '4.9';
  const openTickets =
    state.orders.filter((o) => o.status !== 'delivered').length +
    state.requests.filter((r) => r.status !== 'completed').length;

  const deptSplit = [
    { name: 'QR Dining', value: state.orders.length + 18 },
    {
      name: 'Towels & Soap',
      value: state.requests.filter(
        (r) => r.category === 'Towels & Linen' || r.category === 'Soap & Toiletries'
      ).length + 14,
    },
    {
      name: 'Cleaning & Tech',
      value: state.requests.filter(
        (r) => r.category === 'Room Cleaning' || r.category === 'Maintenance'
      ).length + 8,
    },
    {
      name: 'Concierge & Spa',
      value: state.requests.filter((r) => r.department === 'concierge').length + 9,
    },
  ];

  const topDishes = [
    { name: 'Butter Chicken', orders: 42 },
    { name: 'Truffle Pizza', orders: 36 },
    { name: 'Dum Biryani', orders: 31 },
    { name: 'Paneer Tikka', orders: 28 },
    { name: 'Lava Cake', orders: 24 },
  ];

  const handleCreateDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDish.name.trim()) return;
    addMenuItem({
      ...newDish,
      prepTimeMin: 18,
      available: true,
      isChefSpecial: true,
      spiceLevel: 1,
      addons: [{ id: `ad-${Date.now()}`, label: 'Extra Side Dip', priceINR: 90 }],
    });
    setNewDish((prev) => ({ ...prev, name: '' }));
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-ivory p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1440px] space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-espresso text-gold-light">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                General Manager & Owner Suite
              </p>
              <h1 className="font-serif text-3xl font-bold text-espresso leading-tight">
                Revenue, Live CMS & QR Studio
              </h1>
            </div>
          </div>

          <div className="flex gap-1.5 rounded-full border border-sand bg-cream p-1">
            {[
              { id: 'analytics', label: 'Analytics', icon: TrendingUp },
              { id: 'catalog', label: 'Menu & Services CMS', icon: UtensilsCrossed },
              { id: 'qr', label: 'QR Code Studio', icon: QrCode },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    tab === t.id ? 'bg-espresso text-ivory shadow-sm' : 'text-charcoal/75 hover:text-espresso'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* ============ ANALYTICS ============ */}
          {tab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* White-label hotel name customizer strip! Great live pitch moment */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-gold-soft/50 px-4 py-3">
                <div className="flex items-center gap-2.5 text-xs">
                  <Building2 className="h-4 w-4 text-gold-dark" />
                  <span className="font-semibold text-espresso">
                    White-Label Live Demo — Rename property right now for your client:
                  </span>
                </div>
                <input
                  type="text"
                  value={state.hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  className="rounded-full border border-gold/40 bg-white px-4 py-1.5 text-xs font-bold text-espresso focus:outline-none focus:ring-2 focus:ring-gold/30"
                />
              </div>

              {/* KPI Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Today’s Digital Revenue',
                    value: formatRawMoney(totalToday, state.currency),
                    sub: '+28% vs phone orders',
                    icon: TrendingUp,
                    accent: 'text-sage',
                  },
                  {
                    label: 'Avg Service SLA',
                    value: '7.4 min',
                    sub: 'Towels, soap & food dispatch',
                    icon: Clock,
                    accent: 'text-gold-dark',
                  },
                  {
                    label: 'Live Open Tickets',
                    value: String(openTickets),
                    sub: 'Across KDS, HK & Desk',
                    icon: Sparkles,
                    accent: 'text-terracotta',
                  },
                  {
                    label: 'Guest Satisfaction',
                    value: `${avgRating} / 5.0`,
                    sub: `${state.feedbacks.length} verified QR ratings`,
                    icon: Star,
                    accent: 'text-gold-dark',
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="rounded-3xl border border-sand bg-white p-5 shadow-luxury"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                          {kpi.label}
                        </span>
                        <Icon className={`h-4 w-4 ${kpi.accent}`} />
                      </div>
                      <p className="font-serif text-3xl font-bold text-espresso mt-2">
                        {kpi.value}
                      </p>
                      <p className={`text-[11px] font-semibold mt-1 ${kpi.accent}`}>{kpi.sub}</p>
                    </div>
                  );
                })}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 rounded-3xl border border-sand bg-white p-5 shadow-luxury">
                  <h3 className="font-serif text-xl font-bold text-espresso">
                    7-Day Revenue Growth (Dining vs Paid Services)
                  </h3>
                  <p className="text-xs text-muted mb-4">
                    In-room QR upselling lifts average order value by 24–38%
                  </p>
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={WEEKLY_DATA}>
                        <defs>
                          <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#B88A44" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#B88A44" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="sageFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2D6A4F" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#2D6A4F" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ECE6DC" />
                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6F665C' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#6F665C' }} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: 14,
                            border: '1px solid #E8E0D4',
                            fontSize: 12,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="dining"
                          name="QR Dining"
                          stroke="#B88A44"
                          strokeWidth={2.5}
                          fill="url(#goldFill)"
                        />
                        <Area
                          type="monotone"
                          dataKey="services"
                          name="Spa & Services"
                          stroke="#2D6A4F"
                          strokeWidth={2.5}
                          fill="url(#sageFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 rounded-3xl border border-sand bg-white p-5 shadow-luxury flex flex-col">
                  <h3 className="font-serif text-xl font-bold text-espresso">
                    Requests by Department
                  </h3>
                  <p className="text-xs text-muted mb-2">Live share across hotel ops</p>
                  <div className="h-[200px] w-full flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={deptSplit}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={3}
                        >
                          {deptSplit.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {deptSplit.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-1.5 text-[11px]">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                        />
                        <span className="text-charcoal font-medium truncate">{d.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Dishes Bar Chart */}
              <div className="rounded-3xl border border-sand bg-white p-5 shadow-luxury">
                <h3 className="font-serif text-xl font-bold text-espresso mb-4">
                  Bestselling In-Room Dining Dishes
                </h3>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topDishes}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ECE6DC" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6F665C' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#6F665C' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 14,
                          border: '1px solid #E8E0D4',
                          fontSize: 12,
                        }}
                      />
                      <Bar dataKey="orders" name="Orders" fill="#1A1714" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          )}

          {/* ============ LIVE MENU & SERVICES CMS ============ */}
          {tab === 'catalog' && (
            <motion.div
              key="catalog"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Quick Add New Dish */}
              <form
                onSubmit={handleCreateDish}
                className="rounded-3xl border border-gold/40 bg-white p-5 shadow-luxury space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-espresso">
                      Add Live Menu Item
                    </h3>
                    <p className="text-xs text-muted">
                      Instantly appears on every Guest QR Menu — zero reprints ever!
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <input
                    type="text"
                    placeholder="Dish name (e.g. Masala Chai Pot)"
                    value={newDish.name}
                    onChange={(e) => setNewDish((p) => ({ ...p, name: e.target.value }))}
                    className="rounded-xl border border-sand bg-ivory px-3 py-2 text-xs lg:col-span-2"
                    required
                  />
                  <select
                    value={newDish.category}
                    onChange={(e) =>
                      setNewDish((p) => ({ ...p, category: e.target.value as MenuCategory }))
                    }
                    className="rounded-xl border border-sand bg-ivory px-3 py-2 text-xs"
                  >
                    <option>Breakfast</option>
                    <option>Starters</option>
                    <option>Indian Mains</option>
                    <option>Pizza & Pasta</option>
                    <option>Continental</option>
                    <option>Desserts</option>
                    <option>Beverages</option>
                  </select>
                  <input
                    type="number"
                    min={50}
                    value={newDish.priceINR}
                    onChange={(e) =>
                      setNewDish((p) => ({ ...p, priceINR: Number(e.target.value) || 0 }))
                    }
                    className="rounded-xl border border-sand bg-ivory px-3 py-2 text-xs font-mono"
                    placeholder="Price INR"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-espresso py-2 text-xs font-bold uppercase tracking-wider text-gold-light hover:bg-charcoal"
                  >
                    <Plus className="h-3.5 w-3.5" /> Publish Dish
                  </button>
                </div>
              </form>

              {/* Menu Table */}
              <div className="rounded-3xl border border-sand bg-white p-5 shadow-luxury overflow-x-auto">
                <h3 className="font-serif text-xl font-bold text-espresso mb-4">
                  QR Dining Menu Items ({state.menu.length})
                </h3>
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-sand text-[10px] uppercase tracking-wider text-muted">
                      <th className="pb-2.5">Dish</th>
                      <th className="pb-2.5">Category</th>
                      <th className="pb-2.5">Price (INR)</th>
                      <th className="pb-2.5">Availability</th>
                      <th className="pb-2.5 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand/60">
                    {state.menu.map((item) => (
                      <tr key={item.id} className="hover:bg-ivory/60">
                        <td className="py-2.5">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-9 w-9 rounded-lg object-cover"
                            />
                            <DietaryDot type={item.dietary} />
                            <span className="font-bold text-espresso">{item.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 text-muted">{item.category}</td>
                        <td className="py-2.5">
                          <input
                            type="number"
                            value={item.priceINR}
                            onChange={(e) =>
                              updateMenuPrice(item.id, Math.max(0, Number(e.target.value) || 0))
                            }
                            className="w-24 rounded-lg border border-sand bg-ivory px-2 py-1 font-mono font-bold text-espresso"
                          />
                        </td>
                        <td className="py-2.5">
                          <button
                            onClick={() => toggleMenuAvailability(item.id)}
                            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                              item.available
                                ? 'bg-sage-soft text-sage border border-emerald-200'
                                : 'bg-terracotta-soft text-terracotta border border-orange-200'
                            }`}
                          >
                            {item.available ? 'In Stock' : 'Sold Out'}
                          </button>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={() => deleteMenuItem(item.id)}
                            className="text-muted hover:text-terracotta p-1"
                            title="Delete dish"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Services Toggle Grid */}
              <div className="rounded-3xl border border-sand bg-white p-5 shadow-luxury">
                <h3 className="font-serif text-xl font-bold text-espresso mb-1">
                  Housekeeping & Concierge Service Toggles
                </h3>
                <p className="text-xs text-muted mb-4">
                  Enable or pause any towel, soap, cleaning or concierge service instantly
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {state.serviceCatalog.map((svc) => (
                    <div
                      key={svc.id}
                      className="flex items-center justify-between rounded-2xl border border-sand bg-ivory/60 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-bold text-espresso truncate">{svc.title}</p>
                        <p className="text-[10px] text-muted">{svc.category}</p>
                      </div>
                      <button
                        onClick={() => toggleServiceAvailability(svc.id)}
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                          svc.available
                            ? 'bg-sage text-white'
                            : 'bg-sand text-muted'
                        }`}
                      >
                        {svc.available ? 'Active' : 'Paused'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ============ QR STUDIO ============ */}
          {tab === 'qr' && (
            <motion.div
              key="qr"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <QRStudio />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
