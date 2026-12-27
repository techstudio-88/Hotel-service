import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import {
  CartItem,
  CurrencyCode,
  FoodOrder,
  GuestFeedback,
  HotelState,
  MenuAddon,
  MenuItem,
  OrderStatus,
  RequestStatus,
  Room,
  RoomStatus,
  ServiceCatalogItem,
  ServiceRequest,
  SmartRoomState,
  ToastMessage,
} from '../types';
import { createSeedState } from '../data/seed';
import { playHotelChime } from '../utils/sound';
import { makeTicketId } from '../utils/time';

const STORAGE_KEY = 'aurelia-hotel-os-v1';
const CHANNEL_NAME = 'aurelia-hotel-os-sync';

function loadInitialState(): HotelState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HotelState;
      if (parsed && Array.isArray(parsed.rooms) && Array.isArray(parsed.menu)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed
  }
  return createSeedState();
}

interface HotelContextValue {
  state: HotelState;
  activeRoom: Room;
  cart: CartItem[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, message: string, tone?: ToastMessage['tone']) => void;
  setActiveRoomId: (roomId: string) => void;
  setCurrency: (currency: CurrencyCode) => void;
  toggleSound: () => void;
  setHotelName: (name: string) => void;

  // Cart
  addToCart: (
    menuItem: MenuItem,
    opts?: {
      quantity?: number;
      portion?: 'Regular' | 'Large';
      spicePreference?: 'Mild' | 'Medium' | 'Chef Spicy';
      selectedAddons?: MenuAddon[];
      notes?: string;
    }
  ) => void;
  updateCartQty: (cartId: string, delta: number) => void;
  removeFromCart: (cartId: string) => void;
  clearCart: () => void;
  placeOrder: (opts: {
    paymentMethod: 'room_folio' | 'upi' | 'card';
    deliveryTiming: 'ASAP' | 'In 30 mins' | 'In 60 mins';
    tipINR: number;
  }) => FoodOrder | null;

  // Orders
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Service Requests
  createServiceRequest: (opts: {
    service: ServiceCatalogItem;
    quantity?: number;
    priority?: 'normal' | 'urgent';
    notes?: string;
    preferredTime?: string;
  }) => ServiceRequest;
  updateRequestStatus: (requestId: string, status: RequestStatus, assignedTo?: string) => void;

  // Room & Smart Room
  updateRoomStatus: (roomId: string, status: RoomStatus) => void;
  updateSmartRoom: (roomId: string, patch: Partial<SmartRoomState>) => void;
  addRoom: (room: Omit<Room, 'id' | 'smart'>) => void;

  // Feedback
  submitFeedback: (fb: {
    rating: number;
    department: GuestFeedback['department'];
    comment: string;
    referenceId?: string;
    referenceType?: 'order' | 'request';
  }) => void;

  // Admin Catalog Management
  toggleMenuAvailability: (menuId: string) => void;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuPrice: (menuId: string, priceINR: number) => void;
  deleteMenuItem: (menuId: string) => void;
  toggleServiceAvailability: (serviceId: string) => void;
  addServiceItem: (item: Omit<ServiceCatalogItem, 'id'>) => void;

  // Reset
  resetDemo: () => void;
}

const HotelContext = createContext<HotelContextValue | null>(null);

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<HotelState>(loadInitialState);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const isRemoteUpdateRef = useRef(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, message: string, tone: ToastMessage['tone'] = 'gold') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ id, title, message, tone, createdAt: Date.now() }, ...prev].slice(0, 4));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  // Setup BroadcastChannel for instant multi-tab sync (great when scanning QR code on desktop/second tab!)
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = ch;
    ch.onmessage = (event) => {
      if (event.data && event.data.type === 'SYNC_STATE' && event.data.state) {
        isRemoteUpdateRef.current = true;
        setState(event.data.state);
      }
    };
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, []);

  // Persist to localStorage & broadcast
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
    if (isRemoteUpdateRef.current) {
      isRemoteUpdateRef.current = false;
      return;
    }
    channelRef.current?.postMessage({ type: 'SYNC_STATE', state });
  }, [state]);

  // Honor `?room=204` query parameter if opened via QR scan!
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      const match = state.rooms.find(
        (r) => r.number.toLowerCase() === roomParam.toLowerCase() || r.id === roomParam
      );
      if (match && match.id !== state.activeRoomId) {
        setState((prev) => ({ ...prev, activeRoomId: match.id }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeRoom =
    state.rooms.find((r) => r.id === state.activeRoomId) ?? state.rooms[0];

  const setActiveRoomId = useCallback((roomId: string) => {
    setState((prev) => ({ ...prev, activeRoomId: roomId }));
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setState((prev) => ({ ...prev, currency }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const next = !prev.soundEnabled;
      if (next) playHotelChime('done');
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const setHotelName = useCallback((hotelName: string) => {
    setState((prev) => ({ ...prev, hotelName }));
  }, []);

  const addToCart = useCallback(
    (
      menuItem: MenuItem,
      opts?: {
        quantity?: number;
        portion?: 'Regular' | 'Large';
        spicePreference?: 'Mild' | 'Medium' | 'Chef Spicy';
        selectedAddons?: MenuAddon[];
        notes?: string;
      }
    ) => {
      const quantity = opts?.quantity ?? 1;
      const portion = opts?.portion ?? 'Regular';
      const selectedAddons = opts?.selectedAddons ?? [];
      const notes = opts?.notes?.trim() ?? '';
      const portionMultiplier = portion === 'Large' ? 1.35 : 1;
      const addonsTotal = selectedAddons.reduce((s, a) => s + a.priceINR, 0);
      const unitPriceINR = Math.round(menuItem.priceINR * portionMultiplier) + addonsTotal;

      const signature = `${menuItem.id}|${portion}|${opts?.spicePreference ?? ''}|${selectedAddons
        .map((a) => a.id)
        .sort()
        .join(',')}|${notes}`;

      setCart((prev) => {
        const existing = prev.find((c) => c.cartId === signature);
        if (existing) {
          return prev.map((c) =>
            c.cartId === signature ? { ...c, quantity: c.quantity + quantity } : c
          );
        }
        return [
          ...prev,
          {
            cartId: signature,
            menuItem,
            quantity,
            portion,
            spicePreference: opts?.spicePreference,
            selectedAddons,
            notes,
            unitPriceINR,
          },
        ];
      });
      pushToast('Added to dining bag', `${quantity}× ${menuItem.name}`, 'gold');
    },
    [pushToast]
  );

  const updateCartQty = useCallback((cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartId === cartId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartId: string) => {
    setCart((prev) => prev.filter((c) => c.cartId !== cartId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const placeOrder = useCallback(
    (opts: {
      paymentMethod: 'room_folio' | 'upi' | 'card';
      deliveryTiming: 'ASAP' | 'In 30 mins' | 'In 60 mins';
      tipINR: number;
    }): FoodOrder | null => {
      if (cart.length === 0) return null;
      const subtotalINR = cart.reduce((s, c) => s + c.unitPriceINR * c.quantity, 0);
      const taxINR = Math.round(subtotalINR * 0.05);
      const totalINR = subtotalINR + taxINR + opts.tipINR;
      const maxPrep = Math.max(...cart.map((c) => c.menuItem.prepTimeMin));

      const order: FoodOrder = {
        id: makeTicketId('ORD'),
        roomId: activeRoom.id,
        roomNumber: activeRoom.number,
        guestName: activeRoom.guestName,
        items: cart.map((c) => ({
          name: c.menuItem.name,
          quantity: c.quantity,
          portion: c.portion,
          spice: c.spicePreference,
          addons: c.selectedAddons.map((a) => a.label),
          notes: c.notes || undefined,
          unitPriceINR: c.unitPriceINR,
          dietary: c.menuItem.dietary,
        })),
        subtotalINR,
        taxINR,
        tipINR: opts.tipINR,
        totalINR,
        paymentMethod: opts.paymentMethod,
        deliveryTiming: opts.deliveryTiming,
        status: 'new',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        estimatedMin: maxPrep + 5,
      };

      setState((prev) => ({
        ...prev,
        orders: [order, ...prev.orders],
      }));
      setCart([]);
      if (state.soundEnabled) playHotelChime('order');
      pushToast(
        `New Kitchen Order · Room ${activeRoom.number}`,
        `${order.items.reduce((s, i) => s + i.quantity, 0)} item(s) sent directly to Kitchen KDS`,
        'sage'
      );
      return order;
    },
    [cart, activeRoom, state.soundEnabled, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      let targetRoom = '';
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => {
          if (o.id === orderId) {
            targetRoom = o.roomNumber;
            return { ...o, status, updatedAt: Date.now() };
          }
          return o;
        }),
      }));
      if (state.soundEnabled && status === 'delivered') playHotelChime('done');
      const labels: Record<OrderStatus, string> = {
        new: 'Received',
        preparing: 'Chef is preparing',
        ready: 'Plated & ready',
        delivering: 'On the way to room',
        delivered: 'Delivered to guest',
      };
      pushToast(
        `Order ${orderId} · Room ${targetRoom}`,
        labels[status],
        status === 'delivered' ? 'sage' : 'gold'
      );
    },
    [state.soundEnabled, pushToast]
  );

  const createServiceRequest = useCallback(
    (opts: {
      service: ServiceCatalogItem;
      quantity?: number;
      priority?: 'normal' | 'urgent';
      notes?: string;
      preferredTime?: string;
    }): ServiceRequest => {
      const req: ServiceRequest = {
        id: makeTicketId('REQ'),
        roomId: activeRoom.id,
        roomNumber: activeRoom.number,
        guestName: activeRoom.guestName,
        serviceId: opts.service.id,
        title: opts.service.title,
        category: opts.service.category,
        department: opts.service.department,
        quantity: opts.quantity ?? 1,
        unitLabel: opts.service.unitLabel,
        priority: opts.priority ?? 'normal',
        notes: opts.notes?.trim() || undefined,
        preferredTime: opts.preferredTime?.trim() || undefined,
        priceINR: opts.service.priceINR * (opts.quantity ?? 1),
        status: 'pending',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        etaMin: opts.service.etaMin,
      };
      setState((prev) => ({
        ...prev,
        requests: [req, ...prev.requests],
      }));
      if (state.soundEnabled) playHotelChime('service');
      pushToast(
        `${opts.service.department.toUpperCase()} · Room ${activeRoom.number}`,
        `${req.quantity > 1 ? `${req.quantity}× ` : ''}${req.title} requested`,
        req.priority === 'urgent' ? 'terracotta' : 'gold'
      );
      return req;
    },
    [activeRoom, state.soundEnabled, pushToast]
  );

  const updateRequestStatus = useCallback(
    (requestId: string, status: RequestStatus, assignedTo?: string) => {
      let meta = { room: '', title: '' };
      setState((prev) => ({
        ...prev,
        requests: prev.requests.map((r) => {
          if (r.id === requestId) {
            meta = { room: r.roomNumber, title: r.title };
            return {
              ...r,
              status,
              assignedTo: assignedTo ?? r.assignedTo,
              updatedAt: Date.now(),
            };
          }
          return r;
        }),
      }));
      if (state.soundEnabled && status === 'completed') playHotelChime('done');
      const labels: Record<RequestStatus, string> = {
        pending: 'Pending dispatch',
        assigned: assignedTo ? `Assigned to ${assignedTo}` : 'Staff assigned',
        in_progress: 'Staff on the way / in progress',
        completed: 'Completed & verified',
      };
      pushToast(
        `${meta.title} · Room ${meta.room}`,
        labels[status],
        status === 'completed' ? 'sage' : 'gold'
      );
    },
    [state.soundEnabled, pushToast]
  );

  const updateRoomStatus = useCallback(
    (roomId: string, status: RoomStatus) => {
      let roomNum = '';
      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => {
          if (r.id === roomId) {
            roomNum = r.number;
            return { ...r, status };
          }
          return r;
        }),
      }));
      const names: Record<RoomStatus, string> = {
        clean: 'Ready & Clean',
        occupied: 'Occupied',
        mur: 'Make Up Room requested',
        dnd: 'Do Not Disturb active',
        inspecting: 'Housekeeping inspection',
      };
      pushToast(`Room ${roomNum} status updated`, names[status], status === 'dnd' ? 'terracotta' : 'espresso');
    },
    [pushToast]
  );

  const updateSmartRoom = useCallback((roomId: string, patch: Partial<SmartRoomState>) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === roomId ? { ...r, smart: { ...r.smart, ...patch } } : r
      ),
    }));
  }, []);

  const addRoom = useCallback(
    (room: Omit<Room, 'id' | 'smart'>) => {
      const newRoom: Room = {
        ...room,
        id: `room-${room.number.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString().slice(-3)}`,
        smart: { lightScene: 'warm', acTemp: 22, curtainsOpen: true, masterLightOn: true },
      };
      setState((prev) => ({ ...prev, rooms: [...prev.rooms, newRoom] }));
      pushToast('New QR Room Added', `Room ${room.number} is ready for QR generation`, 'sage');
    },
    [pushToast]
  );

  const submitFeedback = useCallback(
    (fb: {
      rating: number;
      department: GuestFeedback['department'];
      comment: string;
      referenceId?: string;
      referenceType?: 'order' | 'request';
    }) => {
      const feedback: GuestFeedback = {
        id: `fb-${Date.now()}`,
        roomNumber: activeRoom.number,
        guestName: activeRoom.guestName,
        rating: fb.rating,
        department: fb.department,
        comment: fb.comment || 'Smooth and timely experience.',
        referenceId: fb.referenceId,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        feedbacks: [feedback, ...prev.feedbacks],
        orders:
          fb.referenceType === 'order'
            ? prev.orders.map((o) =>
                o.id === fb.referenceId ? { ...o, rated: true, rating: fb.rating } : o
              )
            : prev.orders,
        requests:
          fb.referenceType === 'request'
            ? prev.requests.map((r) =>
                r.id === fb.referenceId ? { ...r, rated: true, rating: fb.rating } : r
              )
            : prev.requests,
      }));
      if (state.soundEnabled) playHotelChime('done');
      pushToast('Thank you for your feedback!', `${fb.rating}★ rating synced to Owner Dashboard`, 'sage');
    },
    [activeRoom, state.soundEnabled, pushToast]
  );

  const toggleMenuAvailability = useCallback((menuId: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => (m.id === menuId ? { ...m, available: !m.available } : m)),
    }));
  }, []);

  const addMenuItem = useCallback(
    (item: Omit<MenuItem, 'id'>) => {
      const created: MenuItem = { ...item, id: `m-${Date.now()}` };
      setState((prev) => ({ ...prev, menu: [created, ...prev.menu] }));
      pushToast('Menu Updated Live', `"${item.name}" is now live on Guest QR Menus`, 'sage');
    },
    [pushToast]
  );

  const updateMenuPrice = useCallback((menuId: string, priceINR: number) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => (m.id === menuId ? { ...m, priceINR } : m)),
    }));
  }, []);

  const deleteMenuItem = useCallback((menuId: string) => {
    setState((prev) => ({ ...prev, menu: prev.menu.filter((m) => m.id !== menuId) }));
  }, []);

  const toggleServiceAvailability = useCallback((serviceId: string) => {
    setState((prev) => ({
      ...prev,
      serviceCatalog: prev.serviceCatalog.map((s) =>
        s.id === serviceId ? { ...s, available: !s.available } : s
      ),
    }));
  }, []);

  const addServiceItem = useCallback(
    (item: Omit<ServiceCatalogItem, 'id'>) => {
      const created: ServiceCatalogItem = { ...item, id: `svc-${Date.now()}` };
      setState((prev) => ({ ...prev, serviceCatalog: [created, ...prev.serviceCatalog] }));
      pushToast('Service Added Live', `"${item.title}" added to Guest Portal`, 'sage');
    },
    [pushToast]
  );

  const resetDemo = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    setCart([]);
    pushToast('Demo Reset Complete', 'All sample orders, rooms & requests restored', 'espresso');
  }, [pushToast]);

  return (
    <HotelContext.Provider
      value={{
        state,
        activeRoom,
        cart,
        toasts,
        dismissToast,
        pushToast,
        setActiveRoomId,
        setCurrency,
        toggleSound,
        setHotelName,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        createServiceRequest,
        updateRequestStatus,
        updateRoomStatus,
        updateSmartRoom,
        addRoom,
        submitFeedback,
        toggleMenuAvailability,
        addMenuItem,
        updateMenuPrice,
        deleteMenuItem,
        toggleServiceAvailability,
        addServiceItem,
        resetDemo,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
};

export function useHotel() {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error('useHotel must be used inside HotelProvider');
  return ctx;
}
