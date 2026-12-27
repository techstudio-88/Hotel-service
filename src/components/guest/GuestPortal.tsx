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
    () =>
      roomServices.filter((s) => (svcCategory === 'All' ? true : s.category === svcCategory)),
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

  return (
    <div
      className={`relative flex flex-col bg-ivory text-espresso ${
        compact ? 'h-full w-full overflow-hidden' : 'min-h-[calc(100vh-4rem)] max-w-md mx-auto shadow-elevated border-x border-sand/60'
      }`}
    >
      {/* Top Guest Header */}
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-sand/70 bg-ivory/95 px-4 py-3 backdrop-blur-lg shrink-0">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-gold-dark">
            {state.hotelName}
          </p>
          <div className="flex items-center gap-1.5">
            <DoorOpen className="h-3.5 w-3.5 text-espresso shrink-0" />
            <span className="font-serif text-lg font-bold leading-tight truncate">
              Room {activeRoom.number}
            </span>
            <span className="text-[10px] font-medium text-muted truncate">
              · {activeRoom.guestName.split(' ')[0]}
            </span>
          </div>
        </div>
        <button
          onClick={() => setCartOpen(true)}
          className="relative flex items-center gap-1.5 rounded-full bg-espresso px-3 py-1.5 text-[11px] font-semibold text-ivory shadow-sm hover:bg-charcoal transition-transform active:scale-95"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-gold-light" />
          <span>{cartCount > 0 ? cartCount : 'Bag'}</span>
          {cartCount > 0 && (
            <motion.span
              key={cartCount}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-ivory"
            />
          )}
        </button>
      </div>

      {/* Scrollable Main Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 pt-3 no-scrollbar">
        <AnimatePresence mode="wait">
          {/* ============ HOME TAB ============ */}
          {tab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              {/* Hero Welcome Card */}
              <div className="relative h-44 overflow-hidden rounded-[24px] shadow-luxury">
                <img
                  src="/images/hero-hotel.jpg"
                  alt="Suite"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/40 to-espresso/15" />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-light">
                    Welcome Back · {activeRoom.type}
                  </p>
                  <h2 className="font-serif text-2xl font-bold leading-tight mt-0.5">
                    Namaste, {activeRoom.guestName.split(' ')[0]}
                  </h2>
                  <p className="text-[11px] text-white/80 mt-0.5">
                    Everything you need — dining, fresh towels, soap & concierge — at one tap.
                  </p>
                </div>
              </div>

              {/* Active Requests Banner if any */}
              {activeCount > 0 && (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setTab('activity')}
                  className="flex w-full items-center justify-between rounded-2xl border border-gold/40 bg-gold-soft px-3.5 py-2.5 text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-dark" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-espresso">
                        {activeCount} Live Request{activeCount > 1 ? 's' : ''} in Progress
                      </p>
                      <p className="text-[10px] text-gold-dark">Tap to track real-time status</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gold-dark" />
                </motion.button>
              )}

              {/* Quick Door Sign (DND / MUR) & Wi-Fi */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={copyWifi}
                  className="flex items-center gap-2.5 rounded-2xl border border-sand bg-white p-3 text-left shadow-sm hover:border-gold transition-colors"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream text-espresso shrink-0">
                    {wifiCopied ? (
                      <Check className="h-4 w-4 text-sage" />
                    ) : (
                      <Wifi className="h-4 w-4 text-gold-dark" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                      Wi-Fi Key
                    </p>
                    <p className="text-[11px] font-bold font-mono text-espresso truncate">
                      {wifiCopied ? 'Copied!' : state.wifiPassword}
                    </p>
                  </div>
                </button>

                <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-sand bg-white p-1.5 shadow-sm">
                  <button
                    onClick={() =>
                      updateRoomStatus(
                        activeRoom.id,
                        activeRoom.status === 'mur' ? 'occupied' : 'mur'
                      )
                    }
                    className={`flex flex-col items-center justify-center rounded-xl py-1 text-[9px] font-bold uppercase tracking-wider transition-all ${
                      activeRoom.status === 'mur'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'text-muted hover:bg-cream'
                    }`}
                  >
                    <SprayCan className="h-3.5 w-3.5 mb-0.5" />
                    Clean
                  </button>
                  <button
                    onClick={() =>
                      updateRoomStatus(
                        activeRoom.id,
                        activeRoom.status === 'dnd' ? 'occupied' : 'dnd'
                      )
                    }
                    className={`flex flex-col items-center justify-center rounded-xl py-1 text-[9px] font-bold uppercase tracking-wider transition-all ${
                      activeRoom.status === 'dnd'
                        ? 'bg-terracotta text-white shadow-sm'
                        : 'text-muted hover:bg-cream'
                    }`}
                  >
                    <BellOff className="h-3.5 w-3.5 mb-0.5" />
                    DND
                  </button>
                </div>
              </div>

              {/* 1-Tap Essentials (Towel, Soap, Water, Cleaning, Dental, Valet) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-espresso">
                    Instant 1-Tap Essentials
                  </h3>
                  <button
                    onClick={() => setTab('services')}
                    className="text-[11px] font-semibold text-gold-dark hover:underline"
                  >
                    All Services →
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {quickEssentials.map((svc) => (
                    <motion.button
                      key={svc.id}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setSelectedService(svc)}
                      className="flex flex-col items-center gap-1.5 rounded-2xl border border-sand bg-white p-3 text-center shadow-sm hover:border-gold transition-colors"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold-dark">
                        <ServiceIcon name={svc.iconName} className="h-4 w-4" />
                      </div>
                      <span className="text-[11px] font-semibold leading-tight text-espresso line-clamp-2">
                        {svc.title.replace('Artisan Bath ', '').replace('Fresh ', '').replace('Bring My ', '')}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Amenities Showcase Card */}
              <button
                onClick={() => setTab('services')}
                className="relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-sand bg-white p-2.5 text-left shadow-sm hover:border-gold transition-all"
              >
                <img
                  src="/images/amenities-towels.jpg"
                  alt="Towels and Soap"
                  className="h-16 w-20 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                    Complimentary Housekeeping
                  </p>
                  <p className="font-serif text-lg font-bold text-espresso leading-tight">
                    Towels, Soap, Linen & Cleaning
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">Average delivery: under 8 mins</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted shrink-0 mr-1" />
              </button>

              {/* Popular Dining Picks */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-espresso">
                    Chef’s Signature Dining
                  </h3>
                  <button
                    onClick={() => setTab('dining')}
                    className="text-[11px] font-semibold text-gold-dark hover:underline"
                  >
                    Full Menu →
                  </button>
                </div>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                  {state.menu
                    .filter((m) => m.isChefSpecial && m.available)
                    .map((dish) => (
                      <motion.div
                        key={dish.id}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedDish(dish)}
                        className="w-40 shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-sand bg-white shadow-sm"
                      >
                        <div className="relative h-24 w-full overflow-hidden">
                          <img
                            src={dish.image}
                            alt={dish.name}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute left-2 top-2">
                            <DietaryDot type={dish.dietary} />
                          </div>
                        </div>
                        <div className="p-2.5">
                          <p className="text-xs font-bold text-espresso line-clamp-1">
                            {dish.name}
                          </p>
                          <div className="mt-1 flex items-center justify-between">
                            <span className="text-[11px] font-mono font-bold text-gold-dark">
                              {formatRawMoney(dish.priceINR, state.currency)}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart(dish);
                              }}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-espresso text-gold-light"
                            >
                              <Plus className="h-3.5 w-3.5" />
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
              className="space-y-3"
            >
              <div>
                <h2 className="font-serif text-2xl font-bold text-espresso leading-none">
                  In-Room QR Menu
                </h2>
                <p className="text-[11px] text-muted mt-1">
                  24×7 Artisan Kitchen · Freshly prepared to order
                </p>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search biryani, pizza, paneer, coffee..."
                  className="w-full rounded-full border border-sand bg-white pl-9 pr-4 py-2 text-xs text-espresso placeholder:text-muted/60 focus:border-gold focus:outline-none"
                />
              </div>

              {/* Diet Filter Pills */}
              <div className="flex items-center gap-1.5">
                {(['all', 'veg', 'vegan', 'non-veg'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDietFilter(d)}
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-all ${
                      dietFilter === d
                        ? 'border-espresso bg-espresso text-ivory'
                        : 'border-sand bg-white text-muted'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              {/* Categories */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {MENU_CATEGORIES.map((cat) => {
                  const active = menuCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setMenuCategory(cat)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                        active
                          ? 'bg-gold text-espresso shadow-sm'
                          : 'bg-cream text-charcoal/75 hover:bg-sand'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Dish List */}
              <div className="space-y-3">
                {filteredMenu.map((item) => (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => item.available && setSelectedDish(item)}
                    className={`flex gap-3 rounded-2xl border border-sand bg-white p-2.5 shadow-sm transition-all ${
                      item.available
                        ? 'cursor-pointer hover:border-gold'
                        : 'opacity-55 grayscale cursor-not-allowed'
                    }`}
                  >
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                      {item.isChefSpecial && (
                        <span className="absolute bottom-1 left-1 rounded-md bg-espresso/85 px-1.5 py-0.5 text-[9px] font-bold text-gold-light uppercase">
                          Chef
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <DietaryDot type={item.dietary} />
                          <span className="text-[10px] font-medium text-muted truncate">
                            {item.category}
                          </span>
                          {(item.spiceLevel ?? 0) >= 2 && (
                            <Flame className="h-3 w-3 text-terracotta shrink-0" />
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-espresso leading-snug mt-0.5 line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-muted line-clamp-2 mt-0.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-espresso">
                            {formatRawMoney(item.priceINR, state.currency)}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-muted">
                            <Clock className="h-2.5 w-2.5" />
                            {item.prepTimeMin}m
                          </span>
                        </div>
                        {item.available ? (
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-espresso px-3 py-1 text-[10px] font-bold text-ivory hover:bg-gold hover:text-espresso transition-colors"
                          >
                            <Plus className="h-3 w-3" /> Add
                          </motion.button>
                        ) : (
                          <span className="text-[10px] font-bold text-terracotta uppercase">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
                {filteredMenu.length === 0 && (
                  <p className="py-10 text-center text-xs text-muted">
                    No dishes match your filter.
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* ============ ROOM SERVICES (TOWEL, SOAP, CLEANING) TAB ============ */}
          {tab === 'services' && (
            <motion.div
              key="services"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <div>
                <h2 className="font-serif text-2xl font-bold text-espresso leading-none">
                  Towels, Soap & Services
                </h2>
                <p className="text-[11px] text-muted mt-1">
                  Tap any amenity or housekeeping service for rapid doorstep delivery
                </p>
              </div>

              {/* Category Chips */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {ROOM_SERVICE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSvcCategory(cat)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                      svcCategory === cat
                        ? 'bg-espresso text-ivory'
                        : 'bg-cream text-charcoal/75 hover:bg-sand'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Service Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {filteredServices.map((svc) => (
                  <motion.div
                    layout
                    key={svc.id}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => svc.available && setSelectedService(svc)}
                    className={`flex flex-col justify-between rounded-2xl border border-sand bg-white p-3 shadow-sm transition-all ${
                      svc.available
                        ? 'cursor-pointer hover:border-gold'
                        : 'opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold-dark">
                          <ServiceIcon name={svc.iconName} className="h-4 w-4" />
                        </div>
                        <span className="text-[9px] font-semibold text-muted inline-flex items-center gap-0.5">
                          <Clock className="h-2.5 w-2.5" /> {svc.etaMin}m
                        </span>
                      </div>
                      <h4 className="mt-2.5 text-xs font-bold text-espresso leading-snug">
                        {svc.title}
                      </h4>
                      <p className="mt-1 text-[10px] text-muted line-clamp-2 leading-relaxed">
                        {svc.description}
                      </p>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-sand/60">
                      <span
                        className={`text-[10px] font-bold ${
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
                        className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-espresso hover:bg-espresso hover:text-ivory transition-colors"
                      >
                        1-Tap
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
              className="space-y-4"
            >
              <div>
                <h2 className="font-serif text-2xl font-bold text-espresso leading-none">
                  Concierge & Smart Suite
                </h2>
                <p className="text-[11px] text-muted mt-1">
                  Control your room ambiance or request spa, valet & transfers
                </p>
              </div>

              {/* Smart Room Controller Card */}
              <motion.div
                layout
                className={`rounded-[24px] border border-sand bg-gradient-to-br p-4 shadow-luxury transition-colors duration-500 ${sceneGlow}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p
                      className={`text-[10px] font-bold uppercase tracking-[0.18em] ${
                        isDarkScene ? 'text-gold-light' : 'text-gold-dark'
                      }`}
                    >
                      Smart Room Control
                    </p>
                    <p className="font-serif text-lg font-bold leading-tight">
                      Room {activeRoom.number} Ambiance
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      updateSmartRoom(activeRoom.id, {
                        masterLightOn: !activeRoom.smart.masterLightOn,
                      })
                    }
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
                      activeRoom.smart.masterLightOn
                        ? 'bg-gold border-gold text-espresso shadow-md'
                        : 'bg-black/20 border-white/20 text-white/70'
                    }`}
                    aria-label="Toggle master light"
                  >
                    <Lightbulb className="h-4 w-4" />
                  </button>
                </div>

                {/* Scene Presets */}
                <div className="grid grid-cols-4 gap-1.5 mb-3">
                  {(['warm', 'reading', 'movie', 'sleep'] as const).map((sc) => {
                    const active = activeRoom.smart.lightScene === sc;
                    return (
                      <button
                        key={sc}
                        onClick={() =>
                          updateSmartRoom(activeRoom.id, { lightScene: sc, masterLightOn: sc !== 'sleep' })
                        }
                        className={`rounded-xl py-1.5 text-[10px] font-bold capitalize transition-all ${
                          active
                            ? 'bg-espresso text-gold-light shadow-sm ring-1 ring-gold/50'
                            : isDarkScene
                              ? 'bg-white/10 text-white/75'
                              : 'bg-white/75 text-espresso'
                        }`}
                      >
                        {sc}
                      </button>
                    );
                  })}
                </div>

                {/* AC + Curtains */}
                <div className="grid grid-cols-2 gap-2">
                  <div
                    className={`flex items-center justify-between rounded-2xl px-3 py-2 ${
                      isDarkScene ? 'bg-white/10' : 'bg-white/80'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold">
                      <Snowflake className="h-3.5 w-3.5 text-sky-500" />
                      {activeRoom.smart.acTemp}°C
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          updateSmartRoom(activeRoom.id, {
                            acTemp: Math.max(17, activeRoom.smart.acTemp - 1),
                          })
                        }
                        className="h-6 w-6 rounded-full bg-espresso/10 text-xs font-bold"
                      >
                        -
                      </button>
                      <button
                        onClick={() =>
                          updateSmartRoom(activeRoom.id, {
                            acTemp: Math.min(27, activeRoom.smart.acTemp + 1),
                          })
                        }
                        className="h-6 w-6 rounded-full bg-espresso/10 text-xs font-bold"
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
                    className={`flex items-center justify-between rounded-2xl px-3 py-2 text-[11px] font-semibold ${
                      isDarkScene ? 'bg-white/10' : 'bg-white/80'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Blinds className="h-3.5 w-3.5 text-gold-dark" />
                      Drapes
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                      {activeRoom.smart.curtainsOpen ? 'Open' : 'Closed'}
                    </span>
                  </button>
                </div>
              </motion.div>

              {/* Concierge Experiences */}
              <div className="space-y-2.5">
                {conciergeServices.map((svc) => (
                  <motion.button
                    key={svc.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedService(svc)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-sand bg-white p-3 text-left shadow-sm hover:border-gold transition-all"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-dark shrink-0">
                      <ServiceIcon name={svc.iconName} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                        {svc.category}
                      </p>
                      <h4 className="text-xs font-bold text-espresso truncate">{svc.title}</h4>
                      <p className="text-[10px] text-muted truncate">{svc.description}</p>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-espresso shrink-0">
                      {svc.priceINR === 0 ? 'Free' : formatRawMoney(svc.priceINR, state.currency)}
                    </span>
                  </motion.button>
                ))}
              </div>

              {/* Directory Strip */}
              <div className="rounded-2xl border border-sand bg-cream/70 p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-gold-light">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-espresso">Reception Direct</p>
                    <p className="text-[10px] text-muted">Dial Ext. 0 · Available 24/7</p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    pushToast('Calling Reception...', 'Connected via in-room VoIP bridge', 'espresso')
                  }
                  className="rounded-full bg-espresso px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ivory"
                >
                  Call
                </button>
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
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-espresso leading-none">
                    Live Tracker & Bill
                  </h2>
                  <p className="text-[11px] text-muted mt-1">Room {activeRoom.number} real-time updates</p>
                </div>
                <button
                  onClick={() => setFeedbackCtx({ open: true, department: 'Overall' })}
                  className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-gold-soft px-3 py-1.5 text-[10px] font-bold text-gold-dark"
                >
                  <Star className="h-3 w-3 fill-gold text-gold" /> Rate Stay
                </button>
              </div>

              {/* Active Food Orders */}
              <div className="space-y-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                  Dining Orders ({roomOrders.length})
                </p>
                {roomOrders.map((order) => {
                  const idx = ORDER_STEPS.indexOf(order.status);
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-sand bg-white p-3.5 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] font-bold text-gold-dark">{order.id}</p>
                          <p className="text-xs font-bold text-espresso mt-0.5">
                            {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                          </p>
                          <p className="text-[10px] text-muted mt-0.5">
                            {formatElapsed(order.createdAt)} ·{' '}
                            {formatRawMoney(order.totalINR, state.currency)}
                          </p>
                        </div>
                        <OrderStatusPill status={order.status} />
                      </div>

                      {/* Animated Progress Stepper */}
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
                        <div className="flex justify-between text-[9px] font-semibold text-muted">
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
                          className="w-full rounded-xl bg-gold-soft py-1.5 text-[11px] font-bold text-gold-dark hover:bg-gold hover:text-espresso transition-colors"
                        >
                          Rate this meal ★
                        </button>
                      )}
                    </div>
                  );
                })}
                {roomOrders.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-sand py-5 text-center text-xs text-muted">
                    No dining orders yet for Room {activeRoom.number}.
                  </p>
                )}
              </div>

              {/* Service Requests */}
              <div className="space-y-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                  Housekeeping & Concierge ({roomRequests.length})
                </p>
                {roomRequests.map((req) => {
                  const idx = REQ_STEPS.indexOf(req.status);
                  return (
                    <div
                      key={req.id}
                      className="rounded-2xl border border-sand bg-white p-3.5 shadow-sm space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-[10px] font-bold text-gold-dark">
                            {req.id} · {req.department}
                          </p>
                          <p className="text-xs font-bold text-espresso mt-0.5">
                            {req.quantity > 1 ? `${req.quantity}× ` : ''}
                            {req.title}
                          </p>
                          <p className="text-[10px] text-muted mt-0.5">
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
                        <div className="flex justify-between text-[9px] font-semibold text-muted">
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

              {/* Room Folio Running Bill */}
              <div className="rounded-[24px] bg-espresso p-4 text-ivory shadow-elevated">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-gold-light" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-light">
                      Running Room Folio
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-white/60">
                    Rm {activeRoom.number}
                  </span>
                </div>
                <div className="space-y-1.5 text-xs border-b border-white/15 pb-3">
                  <div className="flex justify-between text-white/75">
                    <span>In-Room Dining (Folio)</span>
                    <span className="font-mono">{formatRawMoney(folioDining, state.currency)}</span>
                  </div>
                  <div className="flex justify-between text-white/75">
                    <span>Spa, Laundry & Paid Services</span>
                    <span className="font-mono">{formatRawMoney(folioServices, state.currency)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/60">
                      Current Balance
                    </p>
                    <p className="font-serif text-2xl font-bold text-gold-light">
                      {formatRawMoney(folioTotal, state.currency)}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      pushToast(
                        'Express Checkout Requested',
                        `Invoice sent to Room ${activeRoom.number} & Front Desk`,
                        'sage'
                      )
                    }
                    className="rounded-full bg-gold px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-espresso hover:bg-gold-light transition-colors"
                  >
                    Express Checkout
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Cart Bar (when items in bag & on dining/home) */}
      <AnimatePresence>
        {cartCount > 0 && !cartOpen && (tab === 'dining' || tab === 'home') && (
          <motion.button
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            onClick={() => setCartOpen(true)}
            className="absolute bottom-[74px] left-3 right-3 z-20 flex items-center justify-between rounded-full bg-espresso px-4 py-2.5 text-ivory shadow-elevated border border-gold/40"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-espresso font-mono">
                {cartCount}
              </span>
              <span className="text-xs font-semibold">View Dining Bag</span>
            </div>
            <span className="text-xs font-mono font-bold text-gold-light">
              {formatRawMoney(cartTotal, state.currency)} →
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bottom Tab Navigation */}
      <nav className="absolute bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-sand bg-white/95 px-2 pb-2.5 pt-2 backdrop-blur-xl">
        {[
          { id: 'home', label: 'Home', icon: Home },
          { id: 'dining', label: 'Menu', icon: UtensilsCrossed },
          { id: 'services', label: 'Services', icon: Sparkles },
          { id: 'concierge', label: 'Concierge', icon: Compass },
          { id: 'activity', label: 'Live', icon: ClipboardList, badge: activeCount },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as GuestTab)}
              className="relative flex flex-col items-center gap-0.5 px-3 py-1"
            >
              {active && (
                <motion.span
                  layoutId={compact ? 'guestTabCompact' : 'guestTabFull'}
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-x-1 -top-2 h-0.5 rounded-full bg-gold"
                />
              )}
              <div className="relative">
                <Icon
                  className={`h-5 w-5 transition-colors ${
                    active ? 'text-espresso' : 'text-muted/75'
                  }`}
                />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-semibold ${
                  active ? 'text-espresso' : 'text-muted/80'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Drawers */}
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
