import React from 'react';
import { DietaryType, OrderStatus, RequestStatus, RoomStatus } from '../../types';

export const DietaryDot: React.FC<{ type: DietaryType; showLabel?: boolean }> = ({
  type,
  showLabel = false,
}) => {
  const color =
    type === 'veg'
      ? 'border-emerald-700 text-emerald-700'
      : type === 'vegan'
        ? 'border-green-600 text-green-600'
        : 'border-red-700 text-red-700';
  const fill =
    type === 'veg' ? 'bg-emerald-700' : type === 'vegan' ? 'bg-green-600' : 'bg-red-700';
  const label = type === 'veg' ? 'Veg' : type === 'vegan' ? 'Vegan' : 'Non-Veg';

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${color} bg-white/90`}
        title={label}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${fill}`} />
      </span>
      {showLabel && <span className="text-[11px] font-medium text-muted">{label}</span>}
    </span>
  );
};

export const OrderStatusPill: React.FC<{ status: OrderStatus; dark?: boolean }> = ({
  status,
  dark = false,
}) => {
  const map: Record<OrderStatus, { label: string; cls: string; dot: string }> = {
    new: {
      label: 'New Order',
      cls: dark
        ? 'bg-amber-500/20 text-amber-300 border-amber-400/30'
        : 'bg-amber-50 text-amber-800 border-amber-200',
      dot: 'bg-amber-500 animate-pulse',
    },
    preparing: {
      label: 'Preparing',
      cls: dark
        ? 'bg-sky-500/20 text-sky-300 border-sky-400/30'
        : 'bg-sky-50 text-sky-800 border-sky-200',
      dot: 'bg-sky-500 animate-pulse',
    },
    ready: {
      label: 'Ready',
      cls: dark
        ? 'bg-violet-500/20 text-violet-300 border-violet-400/30'
        : 'bg-violet-50 text-violet-800 border-violet-200',
      dot: 'bg-violet-500',
    },
    delivering: {
      label: 'On the Way',
      cls: dark
        ? 'bg-orange-500/20 text-orange-300 border-orange-400/30'
        : 'bg-orange-50 text-orange-800 border-orange-200',
      dot: 'bg-orange-500 animate-pulse',
    },
    delivered: {
      label: 'Delivered',
      cls: dark
        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
        : 'bg-emerald-50 text-emerald-800 border-emerald-200',
      dot: 'bg-emerald-500',
    },
  };
  const cfg = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${cfg.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

export const RequestStatusPill: React.FC<{ status: RequestStatus }> = ({ status }) => {
  const map: Record<RequestStatus, { label: string; cls: string; dot: string }> = {
    pending: {
      label: 'Pending',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      dot: 'bg-amber-500 animate-pulse',
    },
    assigned: {
      label: 'Assigned',
      cls: 'bg-blue-50 text-blue-800 border-blue-200',
      dot: 'bg-blue-500',
    },
    in_progress: {
      label: 'In Progress',
      cls: 'bg-violet-50 text-violet-800 border-violet-200',
      dot: 'bg-violet-500 animate-pulse',
    },
    completed: {
      label: 'Completed',
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      dot: 'bg-emerald-500',
    },
  };
  const cfg = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

export const RoomStatusPill: React.FC<{ status: RoomStatus }> = ({ status }) => {
  const map: Record<RoomStatus, { label: string; cls: string }> = {
    occupied: { label: 'Occupied', cls: 'bg-gold-soft text-gold-dark border-gold/30' },
    clean: { label: 'Clean & Ready', cls: 'bg-sage-soft text-sage border-emerald-200' },
    mur: { label: 'Make Up Room', cls: 'bg-amber-50 text-amber-800 border-amber-300' },
    dnd: { label: 'Do Not Disturb', cls: 'bg-terracotta-soft text-terracotta border-orange-300' },
    inspecting: { label: 'Inspecting', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  };
  const cfg = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${cfg.cls}`}
    >
      {cfg.label}
    </span>
  );
};
