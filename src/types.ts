export type CurrencyCode = 'INR' | 'USD' | 'EUR';

export type AppView =
  | 'dashboard'
  | 'guest'
  | 'split'
  | 'kitchen'
  | 'housekeeping'
  | 'frontdesk'
  | 'admin'
  | 'website';

export type GuestTab = 'home' | 'dining' | 'services' | 'concierge' | 'activity';

export type RoomStatus = 'clean' | 'occupied' | 'mur' | 'dnd' | 'inspecting';

export interface SmartRoomState {
  lightScene: 'warm' | 'reading' | 'movie' | 'sleep';
  acTemp: number;
  curtainsOpen: boolean;
  masterLightOn: boolean;
}

export interface Room {
  id: string;
  number: string;
  name: string;
  floor: string;
  type: 'Deluxe' | 'Executive Suite' | 'Presidential' | 'Cabana' | 'Spa Suite';
  guestName: string;
  checkIn: string;
  checkOut: string;
  status: RoomStatus;
  adults: number;
  smart: SmartRoomState;
}

export type DietaryType = 'veg' | 'non-veg' | 'vegan';

export type MenuCategory =
  | 'Breakfast'
  | 'Starters'
  | 'Indian Mains'
  | 'Continental'
  | 'Pizza & Pasta'
  | 'Desserts'
  | 'Beverages';

export interface MenuAddon {
  id: string;
  label: string;
  priceINR: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  priceINR: number;
  image: string;
  dietary: DietaryType;
  prepTimeMin: number;
  isChefSpecial?: boolean;
  isPopular?: boolean;
  spiceLevel?: 0 | 1 | 2 | 3;
  available: boolean;
  addons?: MenuAddon[];
}

export interface CartItem {
  cartId: string;
  menuItem: MenuItem;
  quantity: number;
  portion: 'Regular' | 'Large';
  spicePreference?: 'Mild' | 'Medium' | 'Chef Spicy';
  selectedAddons: MenuAddon[];
  notes: string;
  unitPriceINR: number;
}

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'delivering' | 'delivered';

export interface FoodOrder {
  id: string;
  roomId: string;
  roomNumber: string;
  guestName: string;
  items: {
    name: string;
    quantity: number;
    portion: string;
    spice?: string;
    addons: string[];
    notes?: string;
    unitPriceINR: number;
    dietary: DietaryType;
  }[];
  subtotalINR: number;
  taxINR: number;
  tipINR: number;
  totalINR: number;
  paymentMethod: 'room_folio' | 'upi' | 'card';
  deliveryTiming: 'ASAP' | 'In 30 mins' | 'In 60 mins';
  status: OrderStatus;
  createdAt: number;
  updatedAt: number;
  estimatedMin: number;
  rated?: boolean;
  rating?: number;
}

export type ServiceDepartment = 'housekeeping' | 'maintenance' | 'concierge';

export type ServiceCategory =
  | 'Towels & Linen'
  | 'Soap & Toiletries'
  | 'Room Cleaning'
  | 'Laundry & Iron'
  | 'Water & Minibar'
  | 'Maintenance'
  | 'Spa & Wellness'
  | 'Transport & Valet'
  | 'Front Desk';

export interface ServiceCatalogItem {
  id: string;
  title: string;
  category: ServiceCategory;
  department: ServiceDepartment;
  description: string;
  etaMin: number;
  priceINR: number; // 0 for complimentary
  iconName: string;
  allowQuantity?: boolean;
  unitLabel?: string;
  popular?: boolean;
  available: boolean;
}

export type RequestStatus = 'pending' | 'assigned' | 'in_progress' | 'completed';

export interface ServiceRequest {
  id: string;
  roomId: string;
  roomNumber: string;
  guestName: string;
  serviceId: string;
  title: string;
  category: ServiceCategory;
  department: ServiceDepartment;
  quantity: number;
  unitLabel?: string;
  priority: 'normal' | 'urgent';
  notes?: string;
  preferredTime?: string;
  priceINR: number;
  status: RequestStatus;
  assignedTo?: string;
  createdAt: number;
  updatedAt: number;
  etaMin: number;
  rated?: boolean;
  rating?: number;
}

export interface GuestFeedback {
  id: string;
  roomNumber: string;
  guestName: string;
  rating: number;
  department: 'Dining' | 'Housekeeping' | 'Concierge' | 'Overall';
  comment: string;
  referenceId?: string;
  createdAt: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  tone: 'gold' | 'sage' | 'terracotta' | 'espresso';
  createdAt: number;
}

export interface HotelState {
  rooms: Room[];
  activeRoomId: string;
  menu: MenuItem[];
  serviceCatalog: ServiceCatalogItem[];
  orders: FoodOrder[];
  requests: ServiceRequest[];
  feedbacks: GuestFeedback[];
  currency: CurrencyCode;
  soundEnabled: boolean;
  hotelName: string;
  wifiNetwork: string;
  wifiPassword: string;
  staffRoster: {
    housekeeping: string[];
    concierge: string[];
    maintenance: string[];
  };
}
