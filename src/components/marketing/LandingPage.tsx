import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeCanvas } from 'qrcode.react';
import {
  ArrowRight,
  Columns2,
  QrCode,
  ChefHat,
  SprayCan,
  BellRing,
  BarChart3,
  Smartphone,
  Sparkles,
  CheckCircle2,
  Star,
  Clock,
  TrendingUp,
  Wifi,
  ChevronDown,
  Bath,
  Droplets,
  UtensilsCrossed,
  Shirt,
  Car,
  Lightbulb,
  Receipt,
  ShieldCheck,
  Menu,
  X,
  Calculator,
  PhoneCall,
} from 'lucide-react';
import { AppView } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { CURRENCY_OPTIONS, formatRawMoney } from '../../utils/currency';
import { BookDemoModal } from './BookDemoModal';

interface LandingPageProps {
  onNavigate: (view: AppView) => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const FAQS = [
  {
    q: 'Do hotel guests need to download any app or sign up?',
    a: 'No! Guests simply scan the room QR code with their default iPhone or Android camera. It opens instantaneously in the browser — already linked to their exact room number.',
  },
  {
    q: 'Can we edit food prices, dishes, or mark items Sold Out without reprinting QR codes?',
    a: 'Yes! Every QR code is dynamic. Log in to the Owner CMS, update a dish price or pause an item, and all rooms update within one second — zero reprinting costs forever.',
  },
  {
    q: 'Does it cover towels, soap, toiletries, cleaning, laundry & valet — not just food?',
    a: '100%. Aurelia OS unifies In-Room QR Dining with Housekeeping (bath/hand/pool towels, artisan soap, shampoo, dental kits, pillows, cleaning, turndown), Maintenance, Laundry, Spa, Valet, Wake-Up Calls & Smart Room controls.',
  },
  {
    q: 'Can we brand it with our own hotel name, logo, and colors?',
    a: 'Absolutely. It is fully white-labeled for your property. Try renaming the hotel live inside the Owner Analytics panel to watch every guest screen and printable QR tent card rebrand instantly.',
  },
  {
    q: 'How long does onboarding take for a 30–100 room hotel?',
    a: 'Typically 24 to 48 hours. Upload your menu & services list, print our ready-made gold acrylic QR tent cards for each room, and train kitchen/housekeeping staff in under 15 minutes.',
  },
  {
    q: 'Can this connect to a cloud database like Supabase or our hotel PMS?',
    a: 'Yes. The frontend deploys seamlessly on Vercel and supports real-time cloud backends (such as Supabase Postgres & Realtime) as well as multi-device syncing across tablets, phones, and kitchen TVs.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { state, activeRoom, setCurrency } = useHotel();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [demoModal, setDemoModal] = useState<{ open: boolean; plan: string }>({
    open: false,
    plan: 'Growth Plan',
  });

  // Interactive ROI Calculator State
  const [roomCount, setRoomCount] = useState(45);
  const [occupancyPct, setOccupancyPct] = useState(72);
  const [avgOrderINR, setAvgOrderINR] = useState(850);

  const occupiedRoomsPerDay = Math.round((roomCount * occupancyPct) / 100);
  const extraMonthlyOrders = Math.round(occupiedRoomsPerDay * 0.38 * 30);
  const extraMonthlyRevenueINR = extraMonthlyOrders * avgOrderINR;
  const hoursSavedMonthly = Math.round(occupiedRoomsPerDay * 0.14 * 30);
  const annualImpactINR = extraMonthlyRevenueINR * 12;

  const baseUrl =
    typeof window !== 'undefined' ? window.location.origin : '';
  const qrUrl = `${baseUrl}/guest?room=${encodeURIComponent(activeRoom.number)}`;

  const discount = annualBilling ? 0.8 : 1;

  const plans = [
    {
      name: 'Boutique Starter',
      tagline: 'Ideal for boutique stays & homestays',
      rooms: 'Up to 25 Rooms',
      priceINR: Math.round(3999 * discount),
      features: [
        'Dynamic QR Dining Menu (Unlimited edits)',
        'Towels, Soap & Housekeeping Requests',
        'Printable Acrylic QR Tent Card Studio',
        'Kitchen Order Board & Audio Chime',
        'Multi-currency (₹ / $ / €) & GST Folio',
      ],
      popular: false,
    },
    {
      name: 'Growth Hotel OS',
      tagline: 'Complete guest & staff automation',
      rooms: 'Up to 75 Rooms',
      priceINR: Math.round(8999 * discount),
      features: [
        'Everything in Starter, plus:',
        'Dedicated KDS, Housekeeping & Front Desk Panels',
        'Live DND / Make Up Room Status Board',
        'Spa, Valet, Taxi & Smart Room Controls',
        'Executive Analytics, SLA Tracking & CSAT',
        '100% White-Label Custom Branding',
      ],
      popular: true,
    },
    {
      name: 'Enterprise Resort',
      tagline: 'For 5-star resorts & multi-property chains',
      rooms: 'Unlimited Rooms & Outlets',
      priceINR: Math.round(18999 * discount),
      features: [
        'Everything in Growth, plus:',
        'Pool Cabanas, Spa Suites & Banquet QRs',
        'Multi-Property Admin & Role Permissions',
        'Custom PMS / POS / Supabase Cloud Setup',
        'Dedicated 24×7 WhatsApp Onboarding Manager',
      ],
      popular: false,
    },
  ];

  const scrollTo = (id: string) => {
    setMobileMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-ivory text-espresso overflow-x-hidden">
      {/* ============ MARKETING NAVBAR ============ */}
      <header className="sticky top-0 z-50 border-b border-sand/80 bg-ivory/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-espresso text-gold-light shadow-sm">
              <span className="font-serif text-xl font-bold leading-none">A</span>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-gold border-2 border-ivory" />
            </div>
            <div className="leading-tight">
              <p className="font-serif text-xl font-bold tracking-tight text-espresso leading-none">
                Aurelia OS
              </p>
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-gold-dark mt-0.5">
                Hospitality Suite
              </p>
            </div>
          </a>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold text-charcoal/80">
            {[
              { label: 'Features', id: 'features' },
              { label: 'How It Works', id: 'how-it-works' },
              { label: 'ROI Calculator', id: 'roi' },
              { label: 'Pricing', id: 'pricing' },
              { label: 'FAQ', id: 'faq' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className="hover:text-gold-dark transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            <select
              value={state.currency}
              onChange={(e) => setCurrency(e.target.value as typeof state.currency)}
              className="rounded-full border border-sand bg-white px-2.5 py-1.5 text-[11px] font-semibold text-espresso focus:outline-none cursor-pointer"
              aria-label="Currency"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => setDemoModal({ open: true, plan: 'Growth Hotel OS' })}
              className="rounded-full border border-espresso/20 bg-white px-4 py-2 text-xs font-bold text-espresso hover:border-espresso transition-colors"
            >
              Book Demo
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-bold text-ivory shadow-sm hover:bg-charcoal transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold-light" />
              Open Software OS
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenu((v) => !v)}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-sand bg-espresso text-ivory"
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden border-t border-sand bg-ivory px-4 pb-4 pt-2 space-y-2"
            >
              {['features', 'how-it-works', 'roi', 'pricing', 'faq'].map((id) => (
                <button
                  key={id}
                  onClick={() => scrollTo(id)}
                  className="block w-full rounded-xl px-3 py-2 text-left text-xs font-semibold capitalize text-espresso hover:bg-cream"
                >
                  {id.replace('-', ' ')}
                </button>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => {
                    setMobileMenu(false);
                    setDemoModal({ open: true, plan: 'Growth Hotel OS' });
                  }}
                  className="rounded-full border border-sand bg-white py-2.5 text-xs font-bold"
                >
                  Book Demo
                </button>
                <button
                  onClick={() => {
                    setMobileMenu(false);
                    onNavigate('split');
                  }}
                  className="rounded-full bg-espresso py-2.5 text-xs font-bold text-ivory"
                >
                  Try Live Demo
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ============ HERO SECTION ============ */}
      <section id="top" className="luxury-mesh relative overflow-hidden">
        <div className="mx-auto max-w-[1380px] px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={0}
                className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold-soft px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-dark"
              >
                <Sparkles className="h-3.5 w-3.5" /> #1 All-in-One Hotel Guest Experience OS
              </motion.div>

              <motion.h1
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={1}
                className="font-serif text-5xl sm:text-6xl xl:text-[72px] font-bold text-espresso leading-[0.96] tracking-tight"
              >
                Turn Every Hotel Room
                <span className="block italic text-gold-dark font-medium mt-1">
                  Into a 5-Star Digital Concierge.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={2}
                className="max-w-xl text-sm sm:text-base text-muted leading-relaxed"
              >
                Replace paper menus and busy front-desk phone lines with one sleek{' '}
                <strong className="text-espresso">Room QR Code</strong>. Guests order food, request
                fresh towels, soap, cleaning, spa & valet in seconds — synced live to your{' '}
                <strong className="text-espresso">Kitchen KDS, Housekeeping & Owner Dashboard</strong>.
              </motion.p>

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={3}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('split')}
                  className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-ivory shadow-elevated hover:bg-charcoal transition-all"
                >
                  <Columns2 className="h-4 w-4 text-gold-light" />
                  Launch Interactive Split Demo
                  <ArrowRight className="h-4 w-4" />
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setDemoModal({ open: true, plan: 'Growth Hotel OS' })}
                  className="inline-flex items-center gap-2 rounded-full border border-sand bg-white px-5 py-4 text-xs font-bold uppercase tracking-[0.14em] text-espresso shadow-sm hover:border-gold transition-colors"
                >
                  <PhoneCall className="h-4 w-4 text-gold-dark" />
                  Book Free Walkthrough
                </motion.button>
              </motion.div>

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={4}
                className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-muted"
              >
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sage" /> Zero app download
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sage" /> Setup in 24 hours
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sage" /> 100% White-Label
                </span>
              </motion.div>
            </div>

            {/* Hero Visual Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative overflow-hidden rounded-[32px] border border-sand shadow-elevated aspect-[4/3]">
                <img
                  src="/images/hero-hotel.jpg"
                  alt="Luxury hotel suite with Aurelia OS"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/60 via-transparent to-transparent" />
              </div>

              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex items-center gap-3 absolute -left-5 top-10 rounded-2xl border border-sand bg-white/95 p-3 shadow-elevated backdrop-blur-md max-w-[245px]"
              >
                <img
                  src="/images/butter-chicken.jpg"
                  alt="Butter Chicken"
                  className="h-12 w-12 rounded-xl object-cover shrink-0"
                />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-sage flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-sage animate-pulse" />
                    Kitchen KDS · Rm 302
                  </p>
                  <p className="text-xs font-bold text-espresso">Butter Chicken & Naan</p>
                  <p className="text-[10px] text-muted">Instant order · 0 calls</p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                className="hidden sm:flex items-center gap-3 absolute -right-4 top-28 rounded-2xl border border-gold/40 bg-espresso p-3 text-ivory shadow-elevated max-w-[240px]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/20 text-gold-light shrink-0">
                  <SprayCan className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gold-light">
                    Housekeeping · Rm 204
                  </p>
                  <p className="text-xs font-bold">2× Fresh Towels & Soap</p>
                  <p className="text-[10px] text-white/65 inline-flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5" /> Assigned · ETA 6m
                  </p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute bottom-5 left-5 right-5 sm:right-auto sm:w-[275px] rounded-2xl border border-white/25 bg-white/95 p-3.5 shadow-elevated backdrop-blur-md"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-gold text-gold" />
                    ))}
                  </span>
                  <span className="text-[10px] font-bold text-sage inline-flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> 4.9 CSAT
                  </span>
                </div>
                <p className="text-[11px] font-medium text-espresso leading-snug">
                  “Extra soap, towels & dinner arrived in minutes — zero phone calls!”
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============ TRUSTED STATS BAR ============ */}
      <section className="border-y border-sand bg-white">
        <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { num: '+32%', label: 'Average In-Room F&B Uplift' },
            { num: '-65%', label: 'Front Desk Phone Calls Reduced' },
            { num: '7.4 min', label: 'Average Towel & Soap Delivery' },
            { num: '100%', label: 'Dynamic QR · Zero Reprint Cost' },
          ].map((item) => (
            <div key={item.label}>
              <p className="font-serif text-4xl font-bold text-espresso">{item.num}</p>
              <p className="text-xs font-medium text-muted mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how-it-works" className="mx-auto max-w-[1380px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
            Effortless Rollout
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-espresso mt-2">
            Live in Your Hotel in 3 Simple Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Place Branded Room QRs',
              desc: 'Generate unique scannable QR tent cards for every room, suite, pool cabana & spa directly from our QR Studio.',
              icon: QrCode,
            },
            {
              step: '02',
              title: 'Guests Scan & Request',
              desc: 'No app needed. Guests browse photo menus, order food, or tap for fresh towels, soap, cleaning, water, spa or valet.',
              icon: Smartphone,
            },
            {
              step: '03',
              title: 'Staff Fulfill & Track ROI',
              desc: 'Requests chime instantaneously in Kitchen KDS, Housekeeping & Front Desk while owners track revenue & SLAs live.',
              icon: TrendingUp,
            },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                custom={i}
                className="relative rounded-[28px] border border-sand bg-white p-7 shadow-luxury"
              >
                <span className="font-mono text-xs font-bold text-gold-dark tracking-widest">
                  STEP {item.step}
                </span>
                <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-espresso text-gold-light">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-espresso mt-5">{item.title}</h3>
                <p className="text-xs text-muted leading-relaxed mt-2">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ============ ALL SERVICES BENTO GALLERY ============ */}
      <section className="bg-cream/60 border-y border-sand py-20">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                Complete Guest Service Coverage
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-bold text-espresso mt-1">
                Dining, Towels, Soap, Spa & More
              </h2>
            </div>
            <button
              onClick={() => onNavigate('guest')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso hover:text-gold-dark"
            >
              Preview Guest App <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            {[
              {
                img: '/images/biryani.jpg',
                tag: '24×7 QR Dining',
                title: 'Visual Food & Beverage Menu',
                desc: 'Veg/Non-Veg filters, spice prefs, add-ons, Room Folio / UPI / Card & live cooking tracker.',
              },
              {
                img: '/images/amenities-towels.jpg',
                tag: 'Instant Housekeeping',
                title: 'Towels, Soap, Toiletries & Linen',
                desc: '1-tap bath/hand/pool towels, artisan soap, shampoo, dental & shaving kits, extra pillows & cleaning.',
              },
              {
                img: '/images/spa-wellness.jpg',
                tag: 'Luxury Concierge',
                title: 'Spa Rituals, Valet & Smart Suite',
                desc: 'Book massages, call valet car, schedule airport transfers, wake-up calls & control lights/AC.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="group overflow-hidden rounded-[28px] border border-sand bg-white shadow-luxury"
              >
                <div className="h-52 overflow-hidden">
                  <img
                    src={card.img}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-dark">
                    {card.tag}
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-espresso mt-1">{card.title}</h3>
                  <p className="text-xs text-muted leading-relaxed mt-2">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {[
              { icon: UtensilsCrossed, label: 'QR Food Menu' },
              { icon: Bath, label: 'Fresh Towels' },
              { icon: Droplets, label: 'Soap & Kits' },
              { icon: SprayCan, label: 'Room Cleaning' },
              { icon: Shirt, label: 'Laundry & Iron' },
              { icon: Car, label: 'Valet & Taxi' },
              { icon: Lightbulb, label: 'Smart Controls' },
              { icon: Receipt, label: 'Live Room Bill' },
            ].map((chip) => {
              const Icon = chip.icon;
              return (
                <div
                  key={chip.label}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-sand bg-white px-2 py-3.5 text-center shadow-sm"
                >
                  <Icon className="h-4 w-4 text-gold-dark" />
                  <span className="text-[10px] font-bold text-espresso">{chip.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ ALL PANELS LAUNCHER ============ */}
      <section id="features" className="mx-auto max-w-[1380px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
              Try Every Role Live
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-espresso mt-1">
              One Unified Platform. Every Panel Included.
            </h2>
          </div>
          <p className="text-xs text-muted max-w-md">
            Click any card below to launch that working software panel immediately — pre-loaded with
            realistic hotel data and live multi-tab syncing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[
            {
              id: 'split' as AppView,
              title: 'Live Split Demo',
              tag: 'Best for Pitching',
              desc: 'Guest Phone + Staff Panel side-by-side. Place an order or request soap/towels and watch real-time sync.',
              icon: Columns2,
              accent: 'bg-amber-50 text-amber-800',
            },
            {
              id: 'guest' as AppView,
              title: 'Guest QR Portal',
              tag: 'Guest View',
              desc: 'Full mobile web app: menu, add-ons, towels, soap, cleaning, spa, smart suite controls, live tracker & folio.',
              icon: Smartphone,
              accent: 'bg-gold-soft text-gold-dark',
            },
            {
              id: 'kitchen' as AppView,
              title: 'Kitchen Display (KDS)',
              tag: 'F&B Staff',
              desc: 'Dark-obsidian kitchen screen with audio chimes, SLA clocks, dietary dots & 1-click order advancement.',
              icon: ChefHat,
              accent: 'bg-espresso text-gold-light',
            },
            {
              id: 'housekeeping' as AppView,
              title: 'Housekeeping & Tech',
              tag: 'Floor Staff',
              desc: 'Dispatch towels, soap, dental kits, cleaning & AC fixes with attendant assignment and DND/MUR room board.',
              icon: SprayCan,
              accent: 'bg-sage-soft text-sage',
            },
            {
              id: 'frontdesk' as AppView,
              title: 'Front Desk & Concierge',
              tag: 'Reception',
              desc: 'Valet cars, airport cabs, spa appointments, wake-up calls, room directory & verified guest reviews.',
              icon: BellRing,
              accent: 'bg-sky-50 text-sky-800',
            },
            {
              id: 'admin' as AppView,
              title: 'Owner Analytics & QR Studio',
              tag: 'Admin & CMS',
              desc: 'Revenue charts, white-label hotel renaming, live dish/price CMS & printable luxury QR tent cards.',
              icon: BarChart3,
              accent: 'bg-terracotta-soft text-terracotta',
            },
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <motion.button
                key={mod.id}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate(mod.id)}
                className="group flex flex-col justify-between rounded-[28px] border border-sand bg-white p-6 text-left shadow-luxury hover:border-gold transition-all"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${mod.accent}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-cream px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                      {mod.tag}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-espresso mt-4">{mod.title}</h3>
                  <p className="text-xs text-muted leading-relaxed mt-2">{mod.desc}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-espresso group-hover:text-gold-dark">
                  Launch Panel{' '}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ============ INTERACTIVE ROI CALCULATOR ============ */}
      <section id="roi" className="mx-auto max-w-[1380px] px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-[36px] bg-espresso text-ivory p-7 sm:p-10 lg:p-12 shadow-elevated grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-light inline-flex items-center gap-1.5">
                <Calculator className="h-3.5 w-3.5" /> Interactive ROI Estimator
              </p>
              <h2 className="font-serif text-4xl font-bold mt-2 leading-tight">
                See What Aurelia OS Earns Your Hotel
              </h2>
              <p className="text-xs text-white/70 mt-2">
                Slide your hotel metrics to estimate additional room-service revenue & time saved
                each month.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-white/80">Total Rooms</span>
                  <span className="font-mono font-bold text-gold-light">{roomCount} rooms</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={250}
                  step={5}
                  value={roomCount}
                  onChange={(e) => setRoomCount(Number(e.target.value))}
                  className="w-full accent-gold cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-white/80">Avg Occupancy</span>
                  <span className="font-mono font-bold text-gold-light">{occupancyPct}%</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={95}
                  step={1}
                  value={occupancyPct}
                  onChange={(e) => setOccupancyPct(Number(e.target.value))}
                  className="w-full accent-gold cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-white/80">Avg Room Dining Order</span>
                  <span className="font-mono font-bold text-gold-light">
                    {formatRawMoney(avgOrderINR, state.currency)}
                  </span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={3500}
                  step={50}
                  value={avgOrderINR}
                  onChange={(e) => setAvgOrderINR(Number(e.target.value))}
                  className="w-full accent-gold cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 rounded-3xl border border-gold/40 bg-white/5 p-6 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.18em] text-gold-light font-bold">
                Estimated Extra Annual Revenue
              </p>
              <p className="font-serif text-5xl font-bold text-white mt-2">
                {formatRawMoney(annualImpactINR, state.currency)}
              </p>
              <p className="text-[11px] text-white/60 mt-1">
                From ~{extraMonthlyOrders.toLocaleString()} incremental photo-menu orders per month
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-[10px] uppercase tracking-wider text-white/60 font-bold">
                Monthly Uplift
              </p>
              <p className="font-serif text-3xl font-bold text-gold-light mt-1">
                {formatRawMoney(extraMonthlyRevenueINR, state.currency)}
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-[10px] uppercase tracking-wider text-white/60 font-bold">
                Staff Hours Saved
              </p>
              <p className="font-serif text-3xl font-bold text-emerald-300 mt-1">
                {hoursSavedMonthly} hrs / mo
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PRICING ============ */}
      <section id="pricing" className="mx-auto max-w-[1380px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
            Simple, Transparent SaaS Pricing
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-espresso mt-2">
            Plans That Pay For Themselves in Week One
          </h2>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-sand bg-white p-1.5 shadow-sm">
            <button
              onClick={() => setAnnualBilling(false)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                !annualBilling ? 'bg-espresso text-ivory' : 'text-muted'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnualBilling(true)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                annualBilling ? 'bg-espresso text-ivory' : 'text-muted'
              }`}
            >
              Annual
              <span className="rounded-full bg-gold px-2 py-0.5 text-[9px] font-bold text-espresso uppercase">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col justify-between rounded-[30px] border p-7 transition-all ${
                plan.popular
                  ? 'border-gold bg-espresso text-ivory shadow-elevated lg:-translate-y-2'
                  : 'border-sand bg-white text-espresso shadow-luxury'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-4 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-espresso shadow-md">
                  Most Popular
                </span>
              )}
              <div>
                <p
                  className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                    plan.popular ? 'text-gold-light' : 'text-gold-dark'
                  }`}
                >
                  {plan.rooms}
                </p>
                <h3 className="font-serif text-3xl font-bold mt-1">{plan.name}</h3>
                <p className={`text-xs mt-1 ${plan.popular ? 'text-white/70' : 'text-muted'}`}>
                  {plan.tagline}
                </p>
                <div className="my-6 flex items-baseline gap-1">
                  <span className="font-serif text-5xl font-bold">
                    {formatRawMoney(plan.priceINR, state.currency)}
                  </span>
                  <span className={`text-xs ${plan.popular ? 'text-white/60' : 'text-muted'}`}>
                    / month
                  </span>
                </div>
                <ul className="space-y-2.5 text-xs">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 mt-0.5 ${
                          plan.popular ? 'text-gold-light' : 'text-sage'
                        }`}
                      />
                      <span className={plan.popular ? 'text-white/85' : 'text-charcoal'}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => setDemoModal({ open: true, plan: plan.name })}
                className={`mt-7 w-full rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
                  plan.popular
                    ? 'bg-gold text-espresso hover:bg-gold-light'
                    : 'bg-espresso text-ivory hover:bg-charcoal'
                }`}
              >
                Start With {plan.name.split(' ')[0]}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              quote:
                'Our reception phone calls dropped by half in the first week. Guests love tapping for extra towels, soap & late-night biryani without waiting on hold.',
              author: 'Rajeev Malhotra',
              role: 'Owner, Heritage Crest Boutique (42 Rooms)',
            },
            {
              quote:
                'Editing menu prices live without reprinting 60 room folders saved us thousands. Plus the dark Kitchen KDS made our chefs genuinely faster.',
              author: 'Sneha Kulkarni',
              role: 'General Manager, Saffron Palms Resort',
            },
            {
              quote:
                'The split demo sealed the deal in 3 minutes. Our in-room dining revenue jumped 34% because every dish has crisp appetizing photography.',
              author: 'Karanvir Bedi',
              role: 'Director, Bedi Courtyard Suites, Jaipur',
            },
          ].map((t) => (
            <div
              key={t.author}
              className="rounded-[26px] border border-sand bg-white p-6 shadow-luxury flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-0.5 mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-4 w-4 fill-gold text-gold" />
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-charcoal">“{t.quote}”</p>
              </div>
              <div className="mt-5 pt-4 border-t border-sand/60">
                <p className="text-xs font-bold text-espresso">{t.author}</p>
                <p className="text-[11px] text-muted">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="mx-auto max-w-[920px] px-4 py-16 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
            Common Questions
          </p>
          <h2 className="font-serif text-4xl font-bold text-espresso mt-1">
            Frequently Asked by Hotel Owners
          </h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-sand bg-white overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left"
                >
                  <span className="text-sm font-bold text-espresso pr-4">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-gold-dark shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-xs text-muted leading-relaxed border-t border-sand/50 pt-3">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============ FINAL QR + CTA BANNER ============ */}
      <section className="mx-auto max-w-[1380px] px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-[36px] bg-gradient-to-br from-espresso via-charcoal to-espresso text-ivory p-8 sm:p-12 shadow-elevated grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-light">
              Ready to Upgrade Guest Hospitality?
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold leading-tight">
              Experience the Live Software Right Now — Free.
            </h2>
            <p className="text-sm text-white/70 max-w-xl">
              Try ordering food, requesting towels & soap, renaming the hotel, and printing a real
              QR tent card in our interactive sandbox.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => onNavigate('split')}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-espresso hover:bg-gold-light transition-colors"
              >
                Open Live Split Demo <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setDemoModal({ open: true, plan: 'Custom White-Label Setup' })}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-ivory hover:bg-white/20 transition-colors"
              >
                Book Free Branded Setup
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="rounded-[26px] border-2 border-gold/60 bg-ivory p-5 text-center text-espresso shadow-elevated max-w-[260px] w-full">
              <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-gold-dark">
                Live Room QR Preview
              </p>
              <p className="font-serif text-xl font-bold mt-0.5">Room {activeRoom.number}</p>
              <div className="my-3 inline-block rounded-2xl border border-sand bg-white p-3">
                <QRCodeCanvas
                  value={qrUrl}
                  size={136}
                  bgColor="#FFFFFF"
                  fgColor="#1A1714"
                  level="M"
                />
              </div>
              <p className="text-[10px] text-muted">
                Points directly to <span className="font-mono">/guest?room={activeRoom.number}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="border-t border-sand bg-white">
        <div className="mx-auto max-w-[1380px] px-4 py-12 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-espresso text-gold-light font-serif text-lg font-bold">
                A
              </div>
              <span className="font-serif text-xl font-bold text-espresso">Aurelia OS</span>
            </div>
            <p className="text-muted leading-relaxed">
              Modern QR dining, housekeeping, concierge & revenue software crafted for boutique
              hotels, heritage properties & luxury resorts.
            </p>
            <div className="flex items-center gap-3 text-[11px] text-muted pt-1">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-sage" /> HTTPS Ready
              </span>
              <span className="inline-flex items-center gap-1">
                <Wifi className="h-3.5 w-3.5 text-gold-dark" /> Vercel Fast Edge
              </span>
            </div>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-espresso mb-3 text-[10px]">
              Product
            </p>
            <ul className="space-y-2 text-muted">
              <li>
                <button onClick={() => scrollTo('features')} className="hover:text-espresso">
                  Platform Modules
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('how-it-works')} className="hover:text-espresso">
                  How It Works
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('roi')} className="hover:text-espresso">
                  ROI Calculator
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('pricing')} className="hover:text-espresso">
                  Pricing Plans
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-espresso mb-3 text-[10px]">
              Live Demo Panels
            </p>
            <ul className="space-y-2 text-muted">
              <li>
                <button onClick={() => onNavigate('split')} className="hover:text-espresso">
                  Split Dual Sync Demo
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('guest')} className="hover:text-espresso">
                  Guest QR Portal
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('kitchen')} className="hover:text-espresso">
                  Kitchen Display (KDS)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('housekeeping')} className="hover:text-espresso">
                  Housekeeping & Towels
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-espresso">
                  Owner CMS & QR Studio
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-bold uppercase tracking-wider text-espresso mb-3 text-[10px]">
              Get Started
            </p>
            <p className="text-muted leading-relaxed mb-3">
              Want a custom demo branded with your hotel logo, rooms & menu?
            </p>
            <button
              onClick={() => setDemoModal({ open: true, plan: 'Growth Hotel OS' })}
              className="rounded-full bg-espresso px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-ivory hover:bg-charcoal"
            >
              Request Custom Demo
            </button>
          </div>
        </div>
        <div className="border-t border-sand/60 py-4 text-center text-[11px] text-muted">
          © {new Date().getFullYear()} Aurelia OS Hospitality Software. Built for seamless Vercel deployment.
        </div>
      </footer>

      <BookDemoModal
        open={demoModal.open}
        selectedPlan={demoModal.plan}
        onClose={() => setDemoModal((p) => ({ ...p, open: false }))}
      />
    </div>
  );
};
