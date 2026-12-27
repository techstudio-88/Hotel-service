import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Clock, Flame, Plus, Minus, Check, Sparkles } from 'lucide-react';
import { MenuAddon, MenuItem } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { formatRawMoney } from '../../utils/currency';
import { DietaryDot } from '../ui/StatusBadge';

interface DishDetailSheetProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const DishDetailSheet: React.FC<DishDetailSheetProps> = ({ item, onClose }) => {
  const { state, addToCart } = useHotel();
  const [portion, setPortion] = useState<'Regular' | 'Large'>('Regular');
  const [spice, setSpice] = useState<'Mild' | 'Medium' | 'Chef Spicy'>('Medium');
  const [selectedAddons, setSelectedAddons] = useState<MenuAddon[]>([]);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (item) {
      setPortion('Regular');
      setSpice(item.spiceLevel === 0 ? 'Mild' : item.spiceLevel === 2 ? 'Chef Spicy' : 'Medium');
      setSelectedAddons([]);
      setQty(1);
      setNotes('');
    }
  }, [item]);

  const toggleAddon = (addon: MenuAddon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id) ? prev.filter((a) => a.id !== addon.id) : [...prev, addon]
    );
  };

  const basePrice = item ? Math.round(item.priceINR * (portion === 'Large' ? 1.35 : 1)) : 0;
  const addonPrice = selectedAddons.reduce((s, a) => s + a.priceINR, 0);
  const totalINR = (basePrice + addonPrice) * qty;

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-espresso/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: '100%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative z-10 w-full max-w-md max-h-[90vh] overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-ivory shadow-elevated flex flex-col"
          >
            {/* Header Photo */}
            <div className="relative h-52 w-full shrink-0 overflow-hidden">
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/20 to-transparent" />
              <button
                onClick={onClose}
                className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-espresso/60 text-white backdrop-blur-md hover:bg-espresso transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3.5 left-4 right-4 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <DietaryDot type={item.dietary} />
                  {item.isChefSpecial && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-espresso uppercase tracking-wider">
                      <Sparkles className="h-2.5 w-2.5" /> Chef Special
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                    <Clock className="h-2.5 w-2.5" /> {item.prepTimeMin} mins
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-bold leading-tight">{item.name}</h3>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              <p className="text-xs leading-relaxed text-muted">{item.description}</p>

              {/* Portion */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso mb-2">
                  Portion Size
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Regular', 'Large'] as const).map((p) => {
                    const price = Math.round(item.priceINR * (p === 'Large' ? 1.35 : 1));
                    const active = portion === p;
                    return (
                      <button
                        key={p}
                        onClick={() => setPortion(p)}
                        className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                          active
                            ? 'border-espresso bg-espresso text-ivory shadow-sm'
                            : 'border-sand bg-white text-espresso hover:border-gold'
                        }`}
                      >
                        <span className="text-xs font-semibold">{p}</span>
                        <span className={`text-xs font-mono ${active ? 'text-gold-light' : 'text-muted'}`}>
                          {formatRawMoney(price, state.currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spice Preference */}
              {(item.spiceLevel ?? 0) > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso mb-2 flex items-center gap-1.5">
                    <Flame className="h-3.5 w-3.5 text-terracotta" /> Spice Preference
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Mild', 'Medium', 'Chef Spicy'] as const).map((sp) => (
                      <button
                        key={sp}
                        onClick={() => setSpice(sp)}
                        className={`rounded-xl border py-2 text-xs font-semibold transition-all ${
                          spice === sp
                            ? 'border-terracotta bg-terracotta-soft text-terracotta'
                            : 'border-sand bg-white text-muted hover:text-espresso'
                        }`}
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Add-ons */}
              {item.addons && item.addons.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso mb-2">
                    Curated Pairings & Add-ons
                  </p>
                  <div className="space-y-2">
                    {item.addons.map((addon) => {
                      const picked = selectedAddons.some((a) => a.id === addon.id);
                      return (
                        <button
                          key={addon.id}
                          onClick={() => toggleAddon(addon)}
                          className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 transition-all ${
                            picked
                              ? 'border-gold bg-gold-soft/70 text-espresso'
                              : 'border-sand bg-white text-espresso hover:border-gold/50'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 text-xs font-medium">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                                picked ? 'bg-espresso border-espresso text-gold-light' : 'border-sand bg-ivory'
                              }`}
                            >
                              {picked && <Check className="h-3 w-3" />}
                            </span>
                            {addon.label}
                          </span>
                          <span className="text-xs font-mono text-muted">
                            +{formatRawMoney(addon.priceINR, state.currency)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso mb-2">
                  Kitchen Note (Optional)
                </p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="No onions, Jain style, less oil, cutlery for 2..."
                  className="w-full rounded-2xl border border-sand bg-white px-3.5 py-2.5 text-xs text-espresso placeholder:text-muted/60 focus:border-gold focus:outline-none resize-none"
                />
              </div>
            </div>

            {/* Footer CTA */}
            <div className="border-t border-sand bg-white px-5 py-4 flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-2 rounded-full border border-sand bg-ivory px-2 py-1.5">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-espresso shadow-sm hover:bg-cream"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center text-sm font-bold font-mono">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-espresso shadow-sm hover:bg-cream"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  addToCart(item, {
                    quantity: qty,
                    portion,
                    spicePreference: (item.spiceLevel ?? 0) > 0 ? spice : undefined,
                    selectedAddons,
                    notes,
                  });
                  onClose();
                }}
                className="flex-1 rounded-full bg-espresso py-3.5 text-xs font-bold uppercase tracking-wider text-ivory shadow-md hover:bg-charcoal transition-colors"
              >
                Add · {formatRawMoney(totalINR, state.currency)}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
