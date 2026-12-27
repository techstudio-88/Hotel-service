import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star, X } from 'lucide-react';
import { GuestFeedback } from '../../types';
import { useHotel } from '../../context/HotelContext';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  defaultDepartment?: GuestFeedback['department'];
  referenceId?: string;
  referenceType?: 'order' | 'request';
}

const LABELS = ['', 'Needs Care', 'Fair', 'Good', 'Wonderful', 'Exceptional'];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  open,
  onClose,
  defaultDepartment = 'Overall',
  referenceId,
  referenceType,
}) => {
  const { submitFeedback } = useHotel();
  const [rating, setRating] = useState(5);
  const [department, setDepartment] = useState<GuestFeedback['department']>(defaultDepartment);
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    submitFeedback({ rating, department, comment, referenceId, referenceType });
    setComment('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-espresso/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="relative z-10 w-full max-w-sm rounded-[28px] bg-ivory p-6 shadow-elevated border border-sand"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-white text-muted hover:text-espresso"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-dark">
              Guest Experience
            </p>
            <h3 className="font-serif text-3xl font-bold text-espresso mt-1">
              How was your experience?
            </h3>

            {/* Stars */}
            <div className="mt-5 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <motion.button
                  key={star}
                  whileTap={{ scale: 0.8 }}
                  whileHover={{ scale: 1.15 }}
                  onClick={() => setRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`h-8 w-8 transition-colors ${
                      star <= rating ? 'fill-gold text-gold' : 'text-sand'
                    }`}
                  />
                </motion.button>
              ))}
            </div>
            <p className="text-center text-xs font-semibold text-gold-dark mt-1.5">
              {LABELS[rating]}
            </p>

            {/* Department */}
            <div className="mt-5 grid grid-cols-2 gap-2">
              {(['Overall', 'Dining', 'Housekeeping', 'Concierge'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDepartment(d)}
                  className={`rounded-xl border py-1.5 text-xs font-semibold transition-all ${
                    department === d
                      ? 'border-espresso bg-espresso text-ivory'
                      : 'border-sand bg-white text-muted'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Share a quick compliment or note for our General Manager..."
              className="mt-4 w-full rounded-2xl border border-sand bg-white px-3.5 py-2.5 text-xs focus:border-gold focus:outline-none resize-none"
            />

            <button
              onClick={handleSubmit}
              className="mt-4 w-full rounded-full bg-espresso py-3 text-xs font-bold uppercase tracking-widest text-ivory hover:bg-charcoal transition-colors"
            >
              Submit Rating
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
