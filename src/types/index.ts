export type UserRole = 'customer' | 'staff' | 'admin';

export interface SiteSettings {
  id: number;
  business_name: string;
  tagline: string;
  hero_headline: string;
  hero_subtext: string;
  phone_placeholder: string;
  email_placeholder: string;
  address_placeholder: string;
  whatsapp_number: string;
  instagram_url: string;
  facebook_url: string;
  opening_hours: string;
  ceo_name_placeholder: string;
  ceo_position: string;
  ceo_bio_placeholder: string;
  ceo_photo_url: string;
  delivery_fee_ngn: number;
}

export interface MenuCategory {
  id: string;
  slug: string;
  name: string;
  section_code: string;
  description: string;
  display_order: number;
  is_drink_category: boolean;
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price_ngn: number;
  is_sample_price: boolean;
  image_url: string;
  is_popular: boolean;
  is_featured: boolean;
  is_available: boolean;
  display_order: number;
}

export interface LoungePackage {
  id: string;
  slug: string;
  name: string;
  description: string;
  capacity_text: string;
  max_guests: number;
  duration_hours: number;
  duration_label: string;
  facilities: string[];
  price_ngn: number;
  is_sample_price: boolean;
  image_url: string;
  is_available: boolean;
  display_order: number;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export type DeliveryType = 'delivery' | 'pickup';
export type PaymentMethod = 'pay_on_delivery' | 'bank_transfer_pending' | 'card_at_restaurant';
export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export interface OrderItemRecord {
  id?: string;
  menu_item_id: string | null;
  item_name: string;
  unit_price_ngn: number;
  quantity: number;
  line_total_ngn: number;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_type: DeliveryType;
  delivery_address: string | null;
  delivery_location: string | null;
  order_instructions: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  subtotal_ngn: number;
  delivery_fee_ngn: number;
  total_ngn: number;
  items: OrderItemRecord[];
  created_at: string;
}

export type BookingType = 'lounge_event' | 'private_dining' | 'table_reservation';
export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'rescheduled';

export interface LoungeBooking {
  id: string;
  booking_reference: string;
  booking_type: BookingType;
  full_name: string;
  phone: string;
  email: string;
  event_category: string;
  preferred_date: string;
  preferred_time: string;
  duration_hours: number;
  guest_count: number;
  package_id: string | null;
  package_name?: string;
  space_key: string;
  additional_requests: string | null;
  status: BookingStatus;
  admin_notes: string | null;
  admin_notified: boolean;
  created_at: string;
}

export interface ContactEnquiry {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image_url: string;
  display_order: number;
}

export interface Testimonial {
  id: string;
  guest_name: string;
  occasion: string;
  rating: number;
  quote: string;
  is_published: boolean;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  mode: 'supabase' | 'local-preview';
}
