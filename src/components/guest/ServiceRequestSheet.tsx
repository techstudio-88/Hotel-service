import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ServiceCatalogItem } from '../../types';
import { useHotel } from '../../context/HotelContext';
import { formatMoney } from '../../utils/currency';
import { ServiceIcon } from '../ui/ServiceIcon';

interface ServiceRequestSheetProps {
  service: ServiceCatalogItem | null;
  onClose: () => void;
  onSubmitted?: (id: string) => void;
}

export const ServiceRequestSheet: React.FC<ServiceRequestSheetProps> = ({
  service,
  onClose,
  onSubmitted,
}) => {
  const { state, activeRoom, createServiceRequest } = useHotel();
  const [qty, setQty] = useState(2);
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal');
  const [preferredTime, setPreferredTime] = useState('Right Now');
  const [notes, setNotes] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (service) {
      setQty(service.allowQuantity ? 1 : 1);
      setPriority('normal');
      setPreferredTime(service.department === 'concierge' ? 'In 15 mins' : 'Right Now');
      setNotes('');
      setSent(false);
    }
  }, [service]);

  const handleSubmit = () => {
    if (!service) return;
    const req = createServiceRequest({
      service,
      quantity: qty,
      priority,
      notes,
      preferredTime,
    });
    setSent(true);
    setTimeout(() => {
      setSent(false);
      onClose();
      onSubmitted?.(req.id);
    }, 1250);
  };

  return (
    <AnimatePresence>
      {service && (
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
            className="relative z-10 w-full max-w-md rounded-t-[28px] sm:rounded-[28px] bg-ivory shadow-elevated overflow-hidden"
          >
            {sent ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                  className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage"
                >
                  <CheckCircle2 className="h-9 w-9" />
                </motion.div>
                <h4 className="font-serif text-3xl font-bold text-espresso">Request Sent!</h4>
                <p className="mt-2 text-xs text-muted max-w-xs">
                  Our {service.department} team received your request for Room {activeRoom.number}. ETA ~
                  {service.etaMin} mins.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between border-b border-sand bg-white px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-soft text-gold-dark shrink-0">
                      <ServiceIcon name={service.iconName} className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-dark">
                        {service.category}
                      </p>
                      <h3 className="font-serif text-xl font-bold text-espresso leading-tight">
                        {service.title}
                      </h3>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-ivory text-espresso"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="px-5 py-4 space-y-4">
                  <p className="text-xs text-muted leading-relaxed">{service.description}</p>

                  <div className="flex items-center justify-between rounded-2xl border border-sand bg-cream/60 px-3.5 py-2.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
                      <Clock className="h-3.5 w-3.5 text-gold-dark" /> Estimated arrival: ~{service.etaMin} min
                    </span>
                    <span className="font-bold text-sage">
                      {service.priceINR === 0
                        ? 'Complimentary'
                        : formatMoney(service.priceINR * qty, state.currency)}
                    </span>
                  </div>

                  {service.allowQuantity && (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-espresso">Quantity</p>
                        <p className="text-[11px] text-muted">
                          Select how many {service.unitLabel ?? 'items'} needed
                        </p>
                      </div>
                      <div className="flex items-center gap-2 rounded-full border border-sand bg-white px-2 py-1">
                        <button
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-ivory text-espresso"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold font-mono">{qty}</span>
                        <button
                          onClick={() => setQty((q) => Math.min(8, q + 1))}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-ivory text-espresso"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Timing */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-espresso mb-2">
                      Preferred Time
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(service.category === 'Spa & Wellness'
                        ? ['04:00 PM', '05:30 PM', '07:00 PM']
                        : ['Right Now', 'In 15 mins', 'In 30 mins']
                      ).map((t) => (
                        <button
                          key={t}
                          onClick={() => setPreferredTime(t)}
                          className={`rounded-xl border py-2 text-[11px] font-semibold transition-all ${
                            preferredTime === t
                              ? 'border-espresso bg-espresso text-ivory'
                              : 'border-sand bg-white text-muted hover:text-espresso'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Urgency */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setPriority('normal')}
                      className={`rounded-xl border py-2 text-xs font-semibold transition-all ${
                        priority === 'normal'
                          ? 'border-espresso bg-espresso text-ivory'
                          : 'border-sand bg-white text-muted'
                      }`}
                    >
                      Standard Request
                    </button>
                    <button
                      onClick={() => setPriority('urgent')}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-all ${
                        priority === 'urgent'
                          ? 'border-terracotta bg-terracotta text-white'
                          : 'border-sand bg-white text-terracotta'
                      }`}
                    >
                      <AlertCircle className="h-3.5 w-3.5" /> Urgent
                    </button>
                  </div>

                  {/* Notes */}
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    placeholder="Any special preference (e.g., extra soft pillow, knock softly, leave at door)..."
                    className="w-full rounded-2xl border border-sand bg-white px-3.5 py-2.5 text-xs text-espresso placeholder:text-muted/60 focus:border-gold focus:outline-none resize-none"
                  />

                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    className="w-full rounded-full bg-espresso py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-ivory shadow-md hover:bg-charcoal transition-colors"
                  >
                    Send to {service.department} · Room {activeRoom.number}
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
