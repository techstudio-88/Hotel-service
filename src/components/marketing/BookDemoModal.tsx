import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, Building2, Phone, User, MapPin, Hash, ArrowRight } from 'lucide-react';
import { useHotel } from '../../context/HotelContext';

interface BookDemoModalProps {
  open: boolean;
  onClose: () => void;
  selectedPlan?: string;
}

export const BookDemoModal: React.FC<BookDemoModalProps> = ({
  open,
  onClose,
  selectedPlan = 'Growth Plan',
}) => {
  const { pushToast } = useHotel();
  const [hotelName, setHotelName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [rooms, setRooms] = useState('40');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelName.trim() || !phone.trim()) return;
    try {
      const prev = JSON.parse(localStorage.getItem('aurelia-demo-leads') || '[]');
      prev.unshift({
        hotelName,
        ownerName,
        phone,
        city,
        rooms,
        plan: selectedPlan,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('aurelia-demo-leads', JSON.stringify(prev));
    } catch {
      // ignore storage errors
    }
    setSubmitted(true);
    pushToast(
      'Demo Request Received!',
      `Our hospitality team will call ${ownerName || hotelName} shortly.`,
      'sage'
    );
    setTimeout(() => {
      setSubmitted(false);
      setHotelName('');
      setOwnerName('');
      setPhone('');
      setCity('');
      onClose();
    }, 2200);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-espresso/65 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="relative z-10 w-full max-w-lg rounded-[30px] border border-sand bg-ivory p-6 sm:p-8 shadow-elevated overflow-hidden"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-white text-muted hover:text-espresso transition-colors"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage"
                >
                  <CheckCircle2 className="h-9 w-9" />
                </motion.div>
                <h3 className="font-serif text-3xl font-bold text-espresso">
                  We’re Excited to Host You!
                </h3>
                <p className="text-xs text-muted max-w-sm mx-auto leading-relaxed">
                  A hospitality onboarding specialist will reach out on WhatsApp/phone with your
                  custom branded QR demo link within 2 hours.
                </p>
              </div>
            ) : (
              <>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                  Personalized Onboarding · {selectedPlan}
                </p>
                <h3 className="font-serif text-3xl sm:text-4xl font-bold text-espresso mt-1 leading-tight">
                  Book a Free Live Walkthrough
                </h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">
                  We’ll set up a sample QR menu with <strong>your hotel’s name, logo & dishes</strong>{' '}
                  in 24 hours — completely free to test.
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                    <input
                      type="text"
                      required
                      placeholder="Hotel / Resort Name *"
                      value={hotelName}
                      onChange={(e) => setHotelName(e.target.value)}
                      className="w-full rounded-2xl border border-sand bg-white pl-10 pr-4 py-3 text-xs text-espresso focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                      <input
                        type="text"
                        placeholder="Owner / GM Name"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full rounded-2xl border border-sand bg-white pl-10 pr-4 py-3 text-xs text-espresso focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                      <input
                        type="tel"
                        required
                        placeholder="Phone / WhatsApp *"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-2xl border border-sand bg-white pl-10 pr-4 py-3 text-xs text-espresso focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                      <input
                        type="text"
                        placeholder="City / Location"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-2xl border border-sand bg-white pl-10 pr-4 py-3 text-xs text-espresso focus:border-gold focus:outline-none"
                      />
                    </div>
                    <div className="relative">
                      <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                      <input
                        type="number"
                        min={1}
                        max={2000}
                        placeholder="No. of Rooms"
                        value={rooms}
                        onChange={(e) => setRooms(e.target.value)}
                        className="w-full rounded-2xl border border-sand bg-white pl-10 pr-4 py-3 text-xs text-espresso font-mono focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-espresso py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-ivory shadow-lg hover:bg-charcoal transition-colors"
                  >
                    Schedule My Custom Demo
                    <ArrowRight className="h-4 w-4 text-gold-light" />
                  </button>
                  <p className="text-center text-[10px] text-muted">
                    No credit card required · Instant WhatsApp preview · Setup in 24 hrs
                  </p>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
