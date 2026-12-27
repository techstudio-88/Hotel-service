import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Receipt,
  Smartphone,
  Clock,
  CheckCircle2,
  ShoppingBag,
} from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { formatRawMoney } from '../../utils/currency';
import { DietaryDot } from '../ui/StatusBadge';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onOrderPlaced?: (orderId: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose, onOrderPlaced }) => {
  const { state, activeRoom, cart, updateCartQty, removeFromCart, placeOrder } = useHotel();
  const [payment, setPayment] = useState<'room_folio' | 'upi' | 'card'>('room_folio');
  const [timing, setTiming] = useState<'ASAP' | 'In 30 mins' | 'In 60 mins'>('ASAP');
  const [tipINR, setTipINR] = useState<number>(100);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const subtotal = cart.reduce((s, c) => s + c.unitPriceINR * c.quantity, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax + (cart.length > 0 ? tipINR : 0);

  const handleConfirm = () => {
    const order = placeOrder({ paymentMethod: payment, deliveryTiming: timing, tipINR });
    if (order) {
      setConfirmedId(order.id);
      setTimeout(() => {
        setConfirmedId(null);
        onClose();
        onOrderPlaced?.(order.id);
      }, 1600);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-espresso/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative z-10 flex w-full max-w-md max-h-[90vh] flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-ivory shadow-elevated"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-sand bg-white px-5 py-4 shrink-0">
              <div>
                <h3 className="font-serif text-2xl font-bold text-espresso leading-none">
                  In-Room Dining Bag
                </h3>
                <p className="text-[11px] font-medium text-muted mt-1">
                  Delivering to <span className="font-bold text-espresso">Room {activeRoom.number}</span> ·{' '}
                  {activeRoom.guestName}
                </p>
              </div>
              <button
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-ivory text-espresso hover:bg-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {confirmedId ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center justify-center px-6 py-16 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage"
                >
                  <CheckCircle2 className="h-9 w-9" />
                </motion.div>
                <h4 className="font-serif text-3xl font-bold text-espresso">Order Received!</h4>
                <p className="mt-1 font-mono text-xs font-semibold text-gold-dark">{confirmedId}</p>
                <p className="mt-3 max-w-xs text-xs text-muted leading-relaxed">
                  Your order just appeared live on the Kitchen Display System. Sit back & track it in real time.
                </p>
              </motion.div>
            ) : cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-cream text-muted">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <p className="font-serif text-2xl font-bold text-espresso">Your bag is empty</p>
                <p className="mt-1 text-xs text-muted">Explore our chef-crafted QR dining menu to begin.</p>
                <button
                  onClick={onClose}
                  className="mt-5 rounded-full bg-espresso px-6 py-2.5 text-xs font-semibold text-ivory"
                >
                  Browse Menu
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                  {/* Items */}
                  <div className="space-y-3">
                    {cart.map((c) => (
                      <motion.div
                        layout
                        key={c.cartId}
                        className="flex gap-3 rounded-2xl border border-sand bg-white p-3"
                      >
                        <img
                          src={c.menuItem.image}
                          alt={c.menuItem.name}
                          className="h-16 w-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <DietaryDot type={c.menuItem.dietary} />
                              <p className="text-xs font-bold text-espresso leading-tight line-clamp-1">
                                {c.menuItem.name}
                              </p>
                            </div>
                            <button
                              onClick={() => removeFromCart(c.cartId)}
                              className="text-muted/60 hover:text-terracotta"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="text-[10px] text-muted mt-0.5">
                            {c.portion}
                            {c.spicePreference ? ` · ${c.spicePreference}` : ''}
                            {c.selectedAddons.length > 0
                              ? ` · +${c.selectedAddons.map((a) => a.label).join(', ')}`
                              : ''}
                          </p>
                          {c.notes && (
                            <p className="text-[10px] italic text-gold-dark mt-0.5">“{c.notes}”</p>
                          )}
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-xs font-mono font-bold text-espresso">
                              {formatRawMoney(c.unitPriceINR * c.quantity, state.currency)}
                            </span>
                            <div className="flex items-center gap-1.5 rounded-full border border-sand bg-ivory px-1.5 py-0.5">
                              <button
                                onClick={() => updateCartQty(c.cartId, -1)}
                                className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-espresso"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-4 text-center text-[11px] font-bold font-mono">
                                {c.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQty(c.cartId, 1)}
                                className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-espresso"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Delivery Timing */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso mb-2 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-gold-dark" /> Delivery Timing
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['ASAP', 'In 30 mins', 'In 60 mins'] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => setTiming(t)}
                          className={`rounded-xl border py-2 text-[11px] font-semibold transition-all ${
                            timing === t
                              ? 'border-espresso bg-espresso text-ivory'
                              : 'border-sand bg-white text-muted hover:text-espresso'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso mb-2">
                      Settlement Method
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'room_folio', label: 'Room Bill', icon: Receipt },
                        { id: 'upi', label: 'UPI Pay', icon: Smartphone },
                        { id: 'card', label: 'Card', icon: CreditCard },
                      ].map((m) => {
                        const Icon = m.icon;
                        const active = payment === m.id;
                        return (
                          <button
                            key={m.id}
                            onClick={() => setPayment(m.id as typeof payment)}
                            className={`flex flex-col items-center gap-1 rounded-2xl border py-2.5 text-[11px] font-semibold transition-all ${
                              active
                                ? 'border-gold bg-gold-soft text-espresso'
                                : 'border-sand bg-white text-muted hover:text-espresso'
                            }`}
                          >
                            <Icon className={`h-4 w-4 ${active ? 'text-gold-dark' : ''}`} />
                            {m.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tip */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso mb-2">
                      Appreciation for Culinary Team
                    </p>
                    <div className="flex gap-2">
                      {[0, 50, 100, 200].map((amt) => (
                        <button
                          key={amt}
                          onClick={() => setTipINR(amt)}
                          className={`flex-1 rounded-xl border py-1.5 text-[11px] font-semibold font-mono transition-all ${
                            tipINR === amt
                              ? 'border-espresso bg-espresso text-gold-light'
                              : 'border-sand bg-white text-muted hover:text-espresso'
                          }`}
                        >
                          {amt === 0 ? 'None' : formatRawMoney(amt, state.currency)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bill Summary */}
                  <div className="rounded-2xl border border-sand bg-cream/60 p-4 space-y-2 text-xs">
                    <div className="flex justify-between text-muted">
                      <span>Subtotal</span>
                      <span className="font-mono">{formatRawMoney(subtotal, state.currency)}</span>
                    </div>
                    <div className="flex justify-between text-muted">
                      <span>GST & Service Tax (5%)</span>
                      <span className="font-mono">{formatRawMoney(tax, state.currency)}</span>
                    </div>
                    {tipINR > 0 && (
                      <div className="flex justify-between text-muted">
                        <span>Team Appreciation</span>
                        <span className="font-mono">{formatRawMoney(tipINR, state.currency)}</span>
                      </div>
                    )}
                    <div className="border-t border-sand pt-2 flex justify-between text-sm font-bold text-espresso">
                      <span>Total Payable</span>
                      <span className="font-mono">{formatRawMoney(total, state.currency)}</span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t border-sand bg-white px-5 py-4 shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleConfirm}
                    className="w-full rounded-full bg-espresso py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-ivory shadow-lg hover:bg-charcoal transition-colors"
                  >
                    Place Order · {formatRawMoney(total, state.currency)}
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
