import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  UtensilsCrossed,
  Sparkles,
  Compass,
  ClipboardList,
  Wifi,
  Check,
  Search,
  Plus,
  ShoppingBag,
  Clock,
  Star,
  Lightbulb,
  Snowflake,
  Blinds,
  BellOff,
  SprayCan,
  Phone,
  Receipt,
  ChevronRight,
  Flame,
  DoorOpen,
} from 'lucide-react';
import { GuestTab, MenuCategory, MenuItem, ServiceCatalogItem, ServiceCategory } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { formatMoney, formatRawMoney } from '../../utils/currency';
import { formatElapsed } from '../../utils/time';
import { DietaryDot, OrderStatusPill, RequestStatusPill } from '../ui/StatusBadge';
import { ServiceIcon } from '../ui/ServiceIcon';
import { DishDetailSheet } from './DishDetailSheet';
import { CartDrawer } from './CartDrawer';
import { ServiceRequestSheet } from './ServiceRequestSheet';
import { FeedbackModal } from './FeedbackModal';

interface GuestPortalProps {
  compact?: boolean;
}

const MENU_CATEGORIES: ('All' | MenuCategory)[] = [
  'All',
  'Breakfast',
  'Starters',
  'Indian Mains',
  'Pizza & Pasta',
  'Continental',
  'Desserts',
  'Beverages',
];

const ROOM_SERVICE_CATEGORIES: ('All' | ServiceCategory)[] = [
  'All',
  'Towels & Linen',
  'Soap & Toiletries',
  'Room Cleaning',
  'Water & Minibar',
  'Laundry & Iron',
  'Maintenance',
];

const ORDER_STEPS = ['new', 'preparing', 'ready', 'delivering', 'delivered'] as const;
const ORDER_STEP_LABELS = ['Received', 'Cooking', 'Ready', 'On Way', 'Delivered'];
const REQ_STEPS = ['pending', 'assigned', 'in_progress', 'completed'] as const;
const REQ_STEP_LABELS = ['Sent', 'Assigned', 'On Way', 'Done'];

export const GuestPortal: React.FC<GuestPortalProps> = ({ compact = false }) => {
  const {
    state,
    activeRoom,
    cart,
    addToCart,
    createServiceRequest,
    updateRoomStatus,
    updateSmartRoom,
    pushToast,
  } = useHotel();

  const [tab, setTab] = useState<GuestTab>('home');
  const [menuCategory, setMenuCategory] = useState<'All' | MenuCategory>('All');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'vegan' | 'non-veg'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [svcCategory, setSvcCategory] = useState<'All' | ServiceCategory>('All');

  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceCatalogItem | null>(null);
  const [wifiCopied, setWifiCopied] = useState(false);
  const [feedbackCtx, setFeedbackCtx] = useState<{
    open: boolean;
    department: 'Dining' | 'Housekeeping' | 'Concierge' | 'Overall';
    referenceId?: string;
    referenceType?: 'order' | 'request';
  }>({ open: false, department: 'Overall' });

  const roomOrders = useMemo(
    () => state.orders.filter((o) => o.roomId === activeRoom.id),
    [state.orders, activeRoom.id]
  );
  const roomRequests = useMemo(
    () => state.requests.filter((r) => r.roomId === activeRoom.id),
    [state.requests, activeRoom.id]
  );

  const activeCount =
    roomOrders.filter((o) => o.status !== 'delivered').length +
    roomRequests.filter((r) => r.status !== 'completed').length;

  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const cartTotal = cart.reduce((s, c) => s + c.unitPriceINR * c.quantity, 0);

  const filteredMenu = useMemo(() => {
    return state.menu.filter((item) => {
      if (menuCategory !== 'All' && item.category !== menuCategory) return false;
      if (dietFilter !== 'all' && item.dietary !== dietFilter) return false;
      if (
        searchQuery.trim() &&
        !`${item.name} ${item.description} ${item.category}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.menu, menuCategory, dietFilter, searchQuery]);

  const roomServices = useMemo(
    () => state.serviceCatalog.filter((s) => s.department !== 'concierge'),
    [state.serviceCatalog]
  );
  const conciergeServices = useMemo(
    () => state.serviceCatalog.filter((s) => s.department === 'concierge'),
    [state.serviceCatalog]
  );
  const filteredServices = useMemo(
    () => roomServices.filter((s) => (svcCategory === 'All' ? true : s.category === svcCategory)),
    [roomServices, svcCategory]
  );

  const folioDining = roomOrders
    .filter((o) => o.paymentMethod === 'room_folio')
    .reduce((s, o) => s + o.totalINR, 0);
  const folioServices = roomRequests.reduce((s, r) => s + r.priceINR, 0);
  const folioTotal = folioDining + folioServices;

  const quickEssentials = [
    state.serviceCatalog.find((s) => s.id === 'svc-bath-towel'),
    state.serviceCatalog.find((s) => s.id === 'svc-soap'),
    state.serviceCatalog.find((s) => s.id === 'svc-water'),
    state.serviceCatalog.find((s) => s.id === 'svc-clean-full'),
    state.serviceCatalog.find((s) => s.id === 'svc-dental'),
    state.serviceCatalog.find((s) => s.id === 'svc-valet'),
  ].filter(Boolean) as ServiceCatalogItem[];

  const copyWifi = () => {
    navigator.clipboard?.writeText(state.wifiPassword).catch(() => {});
    setWifiCopied(true);
    pushToast('Wi-Fi Password Copied', `Network: ${state.wifiNetwork}`, 'sage');
    setTimeout(() => setWifiCopied(false), 2000);
  };

  const sceneGlow = {
    warm: 'from-amber-200/50 via-orange-100/30 to-ivory',
    reading: 'from-sky-100/60 via-white to-ivory',
    movie: 'from-slate-800 via-stone-800 to-espresso text-ivory',
    sleep: 'from-indigo-950 via-slate-900 to-espresso text-ivory',
  }[activeRoom.smart.lightScene];

  const isDarkScene =
    activeRoom.smart.lightScene === 'movie' || activeRoom.smart.lightScene === 'sleep';

  const navTabs: { id: GuestTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'home', label: 'Suite Home', icon: Home },
    { id: 'dining', label: 'Dining Menu', icon: UtensilsCrossed },
    { id: 'services', label: 'Towels & Services', icon: Sparkles },
    { id: 'concierge', label: 'Concierge & Smart', icon: Compass },
    { id: 'activity', label: 'Live & Bill', icon: ClipboardList, badge: activeCount },
  ];

  return (
    <div
      className={`relative flex flex-col bg-ivory text-espresso ${
        compact ? 'h-full rounded-3xl border border-sand overflow-hidden shadow-luxury' : 'min-h-[calc(100vh-4rem)] w-full'
      }`}
    >
      {/* Clean Horizontal Guest Toolbar (NO fake phone notch or border!) */}
      <div
        className={`sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-sand bg-white/95 backdrop-blur-lg shrink-0 ${
          compact ? 'px-4 py-3' : 'px-4 sm:px-6 lg:px-8 py-3.5'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold-dark shrink-0">
            <DoorOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-dark truncate">
              {state.hotelName} · Guest Portal
            </p>
            <p className="text-sm font-bold text-espresso leading-tight truncate">
              Room {activeRoom.number} — {activeRoom.guestName}
            </p>
          </div>
        </div>

        {/* Desktop Tab Switcher */}
        <div
          className={`${
            compact ? 'flex' : 'hidden md:flex'
          } items-center gap-1 rounded-full bg-cream p-1 border border-sand overflow-x-auto no-scrollbar`}
        >
          {navTabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active ? 'text-ivory' : 'text-charcoal/75 hover:text-espresso'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={compact ? 'guestNavCompact' : 'guestNavFull'}
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-espresso shadow-sm"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{compact ? t.label.split(' ')[0] : t.label}</span>
                {t.badge !== undefined && t.badge > 0 && (
                  <span
                    className={`relative z-10 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                      active ? 'bg-gold text-espresso' : 'bg-terracotta text-white'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bag Button */}
        <button
          onClick={() => setCartOpen(true)}
          className="relative flex items-center gap-2 rounded-full bg-espresso px-4 py-2 text-xs font-bold text-ivory shadow-sm hover:bg-charcoal transition-all active:scale-95 shrink-0"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-gold-light" />
          <span>{cartCount > 0 ? `${cartCount} · ${formatRawMoney(cartTotal, state.currency)}` : 'Dining Bag'}</span>
        </button>
      </div>

      {/* Main Content */}
      <div
        className={`flex-1 overflow-y-auto no-scrollbar ${
          compact ? 'p-4 pb-6' : 'p-4 sm:p-6 lg:p-8 pb-24 md:pb-10 max-w-[1520px] w-full mx-auto'
        }`}
      >
        <AnimatePresence mode="wait">
          {/* ============ HOME TAB ============ */}
          {tab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              {/* Top Hero + Quick Controls */}
              <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-5 items-stretch`}>
                <div
                  className={`${compact ? '' : 'lg:col-span-8'} relative overflow-hidden rounded-[28px] shadow-luxury min-h-[210px] sm:min-h-[240px] flex items-end`}
                >
                  <img
                    src="/images/hero-hotel.jpg"
                    alt="Suite"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/40 to-transparent" />
                  <div className="relative z-10 p-5 sm:p-7 text-white max-w-2xl">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-light">
                      {activeRoom.type} · {activeRoom.floor}
                    </p>
                    <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1 leading-tight">
                      Namaste, {activeRoom.guestName}
                    </h2>
                    <p className="text-xs sm:text-sm text-white/80 mt-1.5">
                      Order gourmet dining, request fresh towels, artisan soap, cleaning, spa & valet
                      — delivered straight to Room {activeRoom.number}.
                    </p>
                    <div className="flex flex-wrap gap-2.5 mt-4">
                      <button
                        onClick={() => setTab('dining')}
                        className="rounded-full bg-gold px-4 py-2 text-xs font-bold text-espresso hover:bg-gold-light transition-colors"
                      >
                        Browse QR Menu
                      </button>
                      <button
                        onClick={() => setTab('services')}
                        className="rounded-full bg-white/15 border border-white/25 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
                      >
                        Request Towels & Soap
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Quick Controls Card */}
                <div className={`${compact ? '' : 'lg:col-span-4'} flex flex-col gap-3`}>
                  {activeCount > 0 && (
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setTab('activity')}
                      className="flex w-full items-center justify-between rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
                          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-dark" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-espresso">
                            {activeCount} Active Request{activeCount > 1 ? 's' : ''}
                          </p>
                          <p className="text-[10px] text-gold-dark">Click to track live progress</p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gold-dark" />
                    </motion.button>
                  )}

                  <button
                    onClick={copyWifi}
                    className="flex items-center gap-3 rounded-2xl border border-sand bg-white p-4 text-left shadow-sm hover:border-gold transition-colors"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-espresso shrink-0">
                      {wifiCopied ? (
                        <Check className="h-5 w-5 text-sage" />
                      ) : (
                        <Wifi className="h-5 w-5 text-gold-dark" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                        High-Speed Suite Wi-Fi
                      </p>
                      <p className="text-xs font-bold font-mono text-espresso truncate">
                        {state.wifiNetwork} · {wifiCopied ? 'Copied!' : state.wifiPassword}
                      </p>
                    </div>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-sand bg-white p-2.5 shadow-sm flex-1">
                    <button
                      onClick={() =>
                        updateRoomStatus(
                          activeRoom.id,
                          activeRoom.status === 'mur' ? 'occupied' : 'mur'
                        )
                      }
                      className={`flex flex-col items-center justify-center rounded-xl py-3 text-[11px] font-bold uppercase tracking-wider transition-all ${
                        activeRoom.status === 'mur'
                          ? 'bg-amber-500 text-white shadow-sm'
                          : 'bg-ivory text-charcoal hover:bg-cream'
                      }`}
                    >
                      <SprayCan className="h-4 w-4 mb-1" />
                      Make Up Room
                    </button>
                    <button
                      onClick={() =>
                        updateRoomStatus(
                          activeRoom.id,
                          activeRoom.status === 'dnd' ? 'occupied' : 'dnd'
                        )
                      }
                      className={`flex flex-col items-center justify-center rounded-xl py-3 text-[11px] font-bold uppercase tracking-wider transition-all ${
                        activeRoom.status === 'dnd'
                          ? 'bg-terracotta text-white shadow-sm'
                          : 'bg-ivory text-charcoal hover:bg-cream'
                      }`}
                    >
                      <BellOff className="h-4 w-4 mb-1" />
                      Do Not Disturb
                    </button>
                  </div>
                </div>
              </div>

              {/* 1-Tap Essentials */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-espresso">
                    Instant 1-Tap Essentials
                  </h3>
                  <button
                    onClick={() => setTab('services')}
                    className="text-xs font-semibold text-gold-dark hover:underline"
                  >
                    View All Services →
                  </button>
                </div>
                <div className={`grid ${compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'} gap-3`}>
                  {quickEssentials.map((svc) => (
                    <motion.button
                      key={svc.id}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedService(svc)}
                      className="flex flex-col items-center gap-2 rounded-2xl border border-sand bg-white p-4 text-center shadow-sm hover:border-gold transition-all"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-soft text-gold-dark">
                        <ServiceIcon name={svc.iconName} className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-espresso leading-tight">
                          {svc.title.replace('Artisan Bath ', '').replace('Fresh ', '').replace('Bring My ', '')}
                        </p>
                        <p className="text-[10px] text-muted mt-0.5">~{svc.etaMin} mins</p>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Highlight Banners */}
              <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-2'} gap-4`}>
                <button
                  onClick={() => setTab('services')}
                  className="flex items-center gap-4 rounded-3xl border border-sand bg-white p-3.5 text-left shadow-sm hover:border-gold transition-all"
                >
                  <img
                    src="/images/amenities-towels.jpg"
                    alt="Towels and Soap"
                    className="h-20 w-24 rounded-2xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                      Complimentary Housekeeping
                    </p>
                    <p className="font-serif text-2xl font-bold text-espresso leading-tight">
                      Towels, Soap, Linen & Cleaning
                    </p>
                    <p className="text-xs text-muted mt-0.5">Average doorstep delivery under 8 mins</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted shrink-0 mr-1" />
                </button>

                <button
                  onClick={() => setTab('concierge')}
                  className="flex items-center gap-4 rounded-3xl border border-sand bg-white p-3.5 text-left shadow-sm hover:border-gold transition-all"
                >
                  <img
                    src="/images/spa-wellness.jpg"
                    alt="Spa and Wellness"
                    className="h-20 w-24 rounded-2xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                      Concierge & Wellness
                    </p>
                    <p className="font-serif text-2xl font-bold text-espresso leading-tight">
                      Spa, Valet & Smart Suite Controls
                    </p>
                    <p className="text-xs text-muted mt-0.5">Lighting, AC, drapes & chauffeur booking</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted shrink-0 mr-1" />
                </button>
              </div>

              {/* Chef's Specials */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-espresso">
                    Chef’s Signature Dining
                  </h3>
                  <button
                    onClick={() => setTab('dining')}
                    className="text-xs font-semibold text-gold-dark hover:underline"
                  >
                    Full Menu →
                  </button>
                </div>
                <div className={`grid ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'} gap-4`}>
                  {state.menu
                    .filter((m) => m.isChefSpecial && m.available)
                    .slice(0, 4)
                    .map((dish) => (
                      <motion.div
                        key={dish.id}
                        whileHover={{ y: -3 }}
                        onClick={() => setSelectedDish(dish)}
                        className="cursor-pointer overflow-hidden rounded-2xl border border-sand bg-white shadow-sm hover:border-gold transition-all flex flex-col"
                      >
                        <div className="relative h-36 w-full overflow-hidden">
                          <img
                            src={dish.image}
                            alt={dish.name}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute left-2.5 top-2.5">
                            <DietaryDot type={dish.dietary} />
                          </div>
                        </div>
                        <div className="p-3.5 flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="text-sm font-bold text-espresso line-clamp-1">
                              {dish.name}
                            </h4>
                            <p className="text-[11px] text-muted line-clamp-2 mt-1">
                              {dish.description}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-sm font-mono font-bold text-gold-dark">
                              {formatRawMoney(dish.priceINR, state.currency)}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart(dish);
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-espresso px-3 py-1.5 text-[11px] font-bold text-ivory hover:bg-gold hover:text-espresso transition-colors"
                            >
                              <Plus className="h-3.5 w-3.5" /> Add
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ============ DINING QR MENU TAB ============ */}
          {tab === 'dining' && (
            <motion.div
              key="dining"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-3xl font-bold text-espresso leading-none">
                    In-Room Dining Menu
                  </h2>
                  <p className="text-xs text-muted mt-1">
                    24×7 Artisan Kitchen · Freshly prepared to order
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search biryani, pizza, paneer..."
                      className="w-full rounded-full border border-sand bg-white pl-9 pr-4 py-2 text-xs text-espresso focus:border-gold focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    {(['all', 'veg', 'vegan', 'non-veg'] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => setDietFilter(d)}
                        className={`rounded-full border px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                          dietFilter === d
                            ? 'border-espresso bg-espresso text-ivory'
                            : 'border-sand bg-white text-muted'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {MENU_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setMenuCategory(cat)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      menuCategory === cat
                        ? 'bg-gold text-espresso shadow-sm'
                        : 'bg-cream text-charcoal/75 hover:bg-sand'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Responsive Dish Grid */}
              <div
                className={`grid gap-4 ${
                  compact
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                }`}
              >
                {filteredMenu.map((item) => (
                  <motion.div
                    layout
                    key={item.id}
                    onClick={() => item.available && setSelectedDish(item)}
                    className={`flex flex-col justify-between overflow-hidden rounded-2xl border border-sand bg-white shadow-sm transition-all ${
                      item.available
                        ? 'cursor-pointer hover:border-gold hover:shadow-luxury'
                        : 'opacity-55 grayscale cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="relative h-40 w-full overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                          <DietaryDot type={item.dietary} />
                          {item.isChefSpecial && (
                            <span className="rounded-md bg-espresso/85 px-1.5 py-0.5 text-[9px] font-bold text-gold-light uppercase">
                              Chef
                            </span>
                          )}
                        </div>
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                          <Clock className="h-2.5 w-2.5" /> {item.prepTimeMin}m
                        </span>
                      </div>
                      <div className="p-3.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted">
                          <span>{item.category}</span>
                          {(item.spiceLevel ?? 0) >= 2 && (
                            <Flame className="h-3 w-3 text-terracotta" />
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-espresso leading-snug mt-0.5 line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-muted line-clamp-2 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3.5 pt-2 flex items-center justify-between border-t border-sand/50">
                      <span className="text-sm font-mono font-bold text-espresso">
                        {formatRawMoney(item.priceINR, state.currency)}
                      </span>
                      {item.available ? (
                        <motion.button
                          whileTap={{ scale: 0.92 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(item);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-espresso px-3.5 py-1.5 text-[11px] font-bold text-ivory hover:bg-gold hover:text-espresso transition-colors"
                        >
                          <Plus className="h-3 w-3" /> Add
                        </motion.button>
                      ) : (
                        <span className="text-[10px] font-bold text-terracotta uppercase">
                          Sold Out
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
              {filteredMenu.length === 0 && (
                <p className="py-12 text-center text-xs text-muted">No dishes match your filter.</p>
              )}
            </motion.div>
          )}

          {/* ============ ROOM SERVICES (TOWELS, SOAP, CLEANING) TAB ============ */}
          {tab === 'services' && (
            <motion.div
              key="services"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div>
                <h2 className="font-serif text-3xl font-bold text-espresso leading-none">
                  Towels, Soap & Room Services
                </h2>
                <p className="text-xs text-muted mt-1">
                  Tap <strong>1-Tap</strong> for instant dispatch, or click any card to pick
                  quantity, time & urgency
                </p>
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {ROOM_SERVICE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSvcCategory(cat)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      svcCategory === cat
                        ? 'bg-espresso text-ivory'
                        : 'bg-cream text-charcoal/75 hover:bg-sand'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div
                className={`grid gap-3.5 ${
                  compact
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                }`}
              >
                {filteredServices.map((svc) => (
                  <motion.div
                    layout
                    key={svc.id}
                    whileHover={{ y: -2 }}
                    onClick={() => svc.available && setSelectedService(svc)}
                    className={`flex flex-col justify-between rounded-2xl border border-sand bg-white p-4 shadow-sm transition-all ${
                      svc.available
                        ? 'cursor-pointer hover:border-gold hover:shadow-luxury'
                        : 'opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-soft text-gold-dark">
                          <ServiceIcon name={svc.iconName} className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-semibold text-muted inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5">
                          <Clock className="h-2.5 w-2.5" /> ~{svc.etaMin}m
                        </span>
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark mt-3">
                        {svc.category}
                      </p>
                      <h4 className="text-sm font-bold text-espresso leading-snug mt-0.5">
                        {svc.title}
                      </h4>
                      <p className="mt-1 text-[11px] text-muted line-clamp-2 leading-relaxed">
                        {svc.description}
                      </p>
                    </div>
                    <div className="mt-3.5 flex items-center justify-between pt-2.5 border-t border-sand/60">
                      <span
                        className={`text-xs font-bold ${
                          svc.priceINR === 0 ? 'text-sage' : 'font-mono text-espresso'
                        }`}
                      >
                        {formatMoney(svc.priceINR, state.currency)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!svc.available) return;
                          createServiceRequest({ service: svc, quantity: 1 });
                        }}
                        className="rounded-full bg-espresso px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ivory hover:bg-gold hover:text-espresso transition-colors"
                      >
                        1-Tap Request
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ============ CONCIERGE & SMART ROOM TAB ============ */}
          {tab === 'concierge' && (
            <motion.div
              key="concierge"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-5`}
            >
              {/* Smart Room Controller */}
              <div className={`${compact ? '' : 'lg:col-span-5'} space-y-4`}>
                <motion.div
                  layout
                  className={`rounded-[28px] border border-sand bg-gradient-to-br p-6 shadow-luxury transition-colors duration-500 ${sceneGlow}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p
                        className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                          isDarkScene ? 'text-gold-light' : 'text-gold-dark'
                        }`}
                      >
                        Smart Suite Automation
                      </p>
                      <h3 className="font-serif text-2xl font-bold leading-tight mt-0.5">
                        Room {activeRoom.number} Ambiance
                      </h3>
                    </div>
                    <button
                      onClick={() =>
                        updateSmartRoom(activeRoom.id, {
                          masterLightOn: !activeRoom.smart.masterLightOn,
                        })
                      }
                      className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all ${
                        activeRoom.smart.masterLightOn
                          ? 'bg-gold border-gold text-espresso shadow-md'
                          : 'bg-black/20 border-white/20 text-white/70'
                      }`}
                    >
                      <Lightbulb className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2 mb-4">
                    {(['warm', 'reading', 'movie', 'sleep'] as const).map((sc) => (
                      <button
                        key={sc}
                        onClick={() =>
                          updateSmartRoom(activeRoom.id, {
                            lightScene: sc,
                            masterLightOn: sc !== 'sleep',
                          })
                        }
                        className={`rounded-xl py-2.5 text-xs font-bold capitalize transition-all ${
                          activeRoom.smart.lightScene === sc
                            ? 'bg-espresso text-gold-light ring-1 ring-gold/60 shadow-sm'
                            : isDarkScene
                              ? 'bg-white/10 text-white/75'
                              : 'bg-white/80 text-espresso'
                        }`}
                      >
                        {sc}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 ${
                        isDarkScene ? 'bg-white/10' : 'bg-white/85'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 text-xs font-semibold">
                        <Snowflake className="h-4 w-4 text-sky-500" />
                        {activeRoom.smart.acTemp}°C
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            updateSmartRoom(activeRoom.id, {
                              acTemp: Math.max(17, activeRoom.smart.acTemp - 1),
                            })
                          }
                          className="h-7 w-7 rounded-full bg-espresso/15 text-xs font-bold"
                        >
                          -
                        </button>
                        <button
                          onClick={() =>
                            updateSmartRoom(activeRoom.id, {
                              acTemp: Math.min(27, activeRoom.smart.acTemp + 1),
                            })
                          }
                          className="h-7 w-7 rounded-full bg-espresso/15 text-xs font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        updateSmartRoom(activeRoom.id, {
                          curtainsOpen: !activeRoom.smart.curtainsOpen,
                        })
                      }
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-xs font-semibold ${
                        isDarkScene ? 'bg-white/10' : 'bg-white/85'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Blinds className="h-4 w-4 text-gold-dark" />
                        Drapes
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                        {activeRoom.smart.curtainsOpen ? 'Open' : 'Closed'}
                      </span>
                    </button>
                  </div>
                </motion.div>

                <div className="rounded-2xl border border-sand bg-white p-4 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-espresso text-gold-light">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-espresso">Reception Direct</p>
                      <p className="text-[11px] text-muted">Ext. 0 · Available 24×7</p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      pushToast('Calling Reception...', 'Connected via in-room VoIP bridge', 'espresso')
                    }
                    className="rounded-full bg-espresso px-4 py-2 text-xs font-bold uppercase tracking-wider text-ivory"
                  >
                    Call Desk
                  </button>
                </div>
              </div>

              {/* Concierge Experiences */}
              <div className={`${compact ? '' : 'lg:col-span-7'} grid grid-cols-1 sm:grid-cols-2 gap-3`}>
                {conciergeServices.map((svc) => (
                  <motion.button
                    key={svc.id}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedService(svc)}
                    className="flex flex-col justify-between rounded-2xl border border-sand bg-white p-4 text-left shadow-sm hover:border-gold transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-dark shrink-0">
                        <ServiceIcon name={svc.iconName} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                          {svc.category}
                        </p>
                        <h4 className="text-sm font-bold text-espresso mt-0.5 leading-snug">
                          {svc.title}
                        </h4>
                        <p className="text-[11px] text-muted mt-1 line-clamp-2">
                          {svc.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-sand/60 flex items-center justify-between text-xs">
                      <span className="text-muted inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> ~{svc.etaMin}m
                      </span>
                      <span className="font-mono font-bold text-espresso">
                        {svc.priceINR === 0 ? 'Complimentary' : formatRawMoney(svc.priceINR, state.currency)}
                      </span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ============ LIVE ORDERS, REQUESTS & FOLIO BILL TAB ============ */}
          {tab === 'activity' && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-3xl font-bold text-espresso leading-none">
                    Live Order Tracker & Room Folio
                  </h2>
                  <p className="text-xs text-muted mt-1">
                    Room {activeRoom.number} real-time dining & housekeeping updates
                  </p>
                </div>
                <button
                  onClick={() => setFeedbackCtx({ open: true, department: 'Overall' })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold-soft px-4 py-2 text-xs font-bold text-gold-dark"
                >
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" /> Rate Your Stay
                </button>
              </div>

              <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'} gap-6 items-start`}>
                <div className={`${compact ? '' : 'lg:col-span-8'} space-y-5`}>
                  {/* Food Orders */}
                  <div className="space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                      Dining Orders ({roomOrders.length})
                    </p>
                    {roomOrders.map((order) => {
                      const idx = ORDER_STEPS.indexOf(order.status);
                      return (
                        <div
                          key={order.id}
                          className="rounded-2xl border border-sand bg-white p-4 shadow-sm space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono text-[10px] font-bold text-gold-dark">{order.id}</p>
                              <p className="text-sm font-bold text-espresso mt-0.5">
                                {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                              </p>
                              <p className="text-[11px] text-muted mt-0.5">
                                {formatElapsed(order.createdAt)} ·{' '}
                                {formatRawMoney(order.totalINR, state.currency)}
                              </p>
                            </div>
                            <OrderStatusPill status={order.status} />
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1">
                              {ORDER_STEPS.map((step, i) => (
                                <div
                                  key={step}
                                  className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                                    i <= idx ? 'bg-gold' : 'bg-sand'
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="flex justify-between text-[10px] font-semibold text-muted">
                              {ORDER_STEP_LABELS.map((lbl, i) => (
                                <span key={lbl} className={i <= idx ? 'text-espresso' : ''}>
                                  {lbl}
                                </span>
                              ))}
                            </div>
                          </div>
                          {order.status === 'delivered' && !order.rated && (
                            <button
                              onClick={() =>
                                setFeedbackCtx({
                                  open: true,
                                  department: 'Dining',
                                  referenceId: order.id,
                                  referenceType: 'order',
                                })
                              }
                              className="w-full rounded-xl bg-gold-soft py-2 text-xs font-bold text-gold-dark hover:bg-gold hover:text-espresso transition-colors"
                            >
                              Rate this meal ★
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Service Requests */}
                  <div className="space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                      Housekeeping & Concierge ({roomRequests.length})
                    </p>
                    {roomRequests.map((req) => {
                      const idx = REQ_STEPS.indexOf(req.status);
                      return (
                        <div
                          key={req.id}
                          className="rounded-2xl border border-sand bg-white p-4 shadow-sm space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono text-[10px] font-bold text-gold-dark">
                                {req.id} · {req.department}
                              </p>
                              <p className="text-sm font-bold text-espresso mt-0.5">
                                {req.quantity > 1 ? `${req.quantity}× ` : ''}
                                {req.title}
                              </p>
                              <p className="text-[11px] text-muted mt-0.5">
                                {req.assignedTo ? `Handled by ${req.assignedTo} · ` : ''}
                                {formatElapsed(req.createdAt)}
                              </p>
                            </div>
                            <RequestStatusPill status={req.status} />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1">
                              {REQ_STEPS.map((s, i) => (
                                <div
                                  key={s}
                                  className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                                    i <= idx ? 'bg-sage' : 'bg-sand'
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="flex justify-between text-[10px] font-semibold text-muted">
                              {REQ_STEP_LABELS.map((lbl, i) => (
                                <span key={lbl} className={i <= idx ? 'text-sage' : ''}>
                                  {lbl}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Running Folio Bill */}
                <div className={`${compact ? '' : 'lg:col-span-4'} rounded-[28px] bg-espresso p-6 text-ivory shadow-elevated`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Receipt className="h-4 w-4 text-gold-light" />
                      <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-light">
                        Running Room Folio
                      </span>
                    </div>
                    <span className="font-mono text-xs text-white/60">Rm {activeRoom.number}</span>
                  </div>
                  <div className="space-y-2.5 text-xs border-b border-white/15 pb-4">
                    <div className="flex justify-between text-white/75">
                      <span>In-Room Dining (Folio)</span>
                      <span className="font-mono">{formatRawMoney(folioDining, state.currency)}</span>
                    </div>
                    <div className="flex justify-between text-white/75">
                      <span>Spa, Laundry & Services</span>
                      <span className="font-mono">{formatRawMoney(folioServices, state.currency)}</span>
                    </div>
                  </div>
                  <div className="pt-4">
                    <p className="text-[10px] uppercase tracking-wider text-white/60">
                      Current Balance
                    </p>
                    <p className="font-serif text-4xl font-bold text-gold-light mt-1">
                      {formatRawMoney(folioTotal, state.currency)}
                    </p>
                    <button
                      onClick={() =>
                        pushToast(
                          'Express Checkout Requested',
                          `Invoice sent to Room ${activeRoom.number} & Front Desk`,
                          'sage'
                        )
                      }
                      className="mt-5 w-full rounded-full bg-gold py-3 text-xs font-bold uppercase tracking-wider text-espresso hover:bg-gold-light transition-colors"
                    >
                      Express Checkout
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Bottom Nav ONLY on actual mobile viewports when not compact */}
      {!compact && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-sand bg-white/95 px-2 pb-2.5 pt-2 backdrop-blur-xl">
          {navTabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className="relative flex flex-col items-center gap-0.5 px-2.5 py-1"
              >
                <div className="relative">
                  <Icon className={`h-5 w-5 ${active ? 'text-espresso' : 'text-muted/75'}`} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] font-semibold ${active ? 'text-espresso' : 'text-muted/80'}`}>
                  {item.label.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Sheets & Modals */}
      <DishDetailSheet item={selectedDish} onClose={() => setSelectedDish(null)} />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrderPlaced={() => setTab('activity')}
      />
      <ServiceRequestSheet
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onSubmitted={() => setTab('activity')}
      />
      <FeedbackModal
        open={feedbackCtx.open}
        onClose={() => setFeedbackCtx((p) => ({ ...p, open: false }))}
        defaultDepartment={feedbackCtx.department}
        referenceId={feedbackCtx.referenceId}
        referenceType={feedbackCtx.referenceType}
      />
    </div>
  );
};
