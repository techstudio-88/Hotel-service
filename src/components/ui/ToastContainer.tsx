import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCircle2, AlertTriangle, X, Sparkles } from 'lucide-react';
import { useHotel } from '../../context/HotelContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useHotel();

  return (
    <div className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 max-w-[340px] w-[calc(100vw-2.5rem)] pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const styles = {
            gold: 'bg-espresso text-ivory border-gold/40',
            sage: 'bg-[#173829] text-white border-emerald-400/30',
            terracotta: 'bg-[#5A2411] text-white border-orange-300/30',
            espresso: 'bg-espresso text-ivory border-white/15',
          }[toast.tone];

          const Icon =
            toast.tone === 'sage'
              ? CheckCircle2
              : toast.tone === 'terracotta'
                ? AlertTriangle
                : toast.tone === 'gold'
                  ? Sparkles
                  : Bell;

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-elevated backdrop-blur-md ${styles}`}
            >
              <div className="mt-0.5 rounded-full bg-white/12 p-1.5 shrink-0">
                <Icon className="h-4 w-4 text-gold-light" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide">{toast.title}</p>
                <p className="text-[11px] text-white/75 mt-0.5 leading-snug">{toast.message}</p>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-white/50 hover:text-white transition-colors p-0.5"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
