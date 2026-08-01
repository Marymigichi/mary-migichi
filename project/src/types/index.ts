export type UserRole = 'buyer' | 'seller' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  avatar_url: string | null;
  bio: string | null;
  phone: string | null;
  location: string | null;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
}

export interface Painting {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  price: number;
  category_id: string | null;
  image_url: string;
  width_cm: number | null;
  height_cm: number | null;
  medium: string | null;
  stock: number;
  featured: boolean;
  seasonal_tag: string | null;
  status: 'active' | 'sold' | 'archived';
  created_at: string;
  category?: Category | null;
  seller?: Profile | null;
}

export interface PickupPoint {
  id: string;
  name: string;
  address: string;
  city: string | null;
  lat: number | null;
  lng: number | null;
  hours: string | null;
}

export type OrderStatus =
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'ready_for_pickup'
  | 'delivered'
  | 'cancelled';

export type DeliveryMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'mpesa' | 'paypal' | 'card' | 'cod';

export interface Order {
  id: string;
  buyer_id: string;
  total: number;
  delivery_method: DeliveryMethod;
  delivery_address: string | null;
  delivery_lat: number | null;
  delivery_lng: number | null;
  pickup_point_id: string | null;
  status: OrderStatus;
  payment_method: PaymentMethod | null;
  payment_ref: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  pickup_point?: PickupPoint | null;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  painting_id: string | null;
  title: string;
  price: number;
  image_url: string | null;
  seller_id: string | null;
  created_at?: string;
}

export interface Review {
  id: string;
  painting_id: string;
  buyer_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  buyer?: Profile | null;
}

export interface Favorite {
  id: string;
  buyer_id: string;
  painting_id: string;
  created_at: string;
}

export interface CartItem {
  painting: Painting;
  quantity: number;
}
