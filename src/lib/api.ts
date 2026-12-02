import {
  DEFAULT_SITE_SETTINGS,
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_LOUNGE_PACKAGES,
  SEED_MENU_ITEMS,
  SEED_TESTIMONIALS,
} from '../data/seedData';
import type {
  AdminUser,
  BookingStatus,
  BookingType,
  ContactEnquiry,
  DeliveryType,
  GalleryItem,
  LoungeBooking,
  LoungePackage,
  MenuCategory,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  SiteSettings,
  Testimonial,
} from '../types';
import { isValidEmail, isValidPhone, timeToMinutes, todayIsoDate } from './format';
import { isSupabaseConfigured, supabase } from './supabase';

const LOCAL_KEYS = {
  settings: 'je_site_settings_v1',
  categories: 'je_menu_categories_v1',
  items: 'je_menu_items_v1',
  packages: 'je_lounge_packages_v1',
  orders: 'je_orders_v1',
  bookings: 'je_bookings_v1',
  enquiries: 'je_enquiries_v1',
  newsletter: 'je_newsletter_v1',
  gallery: 'je_gallery_v1',
  testimonials: 'je_testimonials_v1',
  adminSession: 'je_local_admin_session_v1',
} as const;

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function genId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function generateReference(prefix: 'JE' | 'BK'): string {
  const datePart = todayIsoDate().replace(/-/g, '');
  const randPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${datePart}-${randPart}`;
}

function extractPgErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = String((err as { message: string }).message);
    if (msg.includes('DOUBLE_BOOKING_CONFLICT:')) {
      return msg.split('DOUBLE_BOOKING_CONFLICT:')[1].trim();
    }
    if (msg.includes('VALIDATION_ERROR:')) {
      return msg.split('VALIDATION_ERROR:')[1].trim();
    }
    return msg;
  }
  return fallback;
}

function hasLocalSlotConflict(
  bookings: LoungeBooking[],
  candidate: {
    id?: string;
    space_key: string;
    preferred_date: string;
    preferred_time: string;
    duration_hours: number;
    status: BookingStatus;
  }
): LoungeBooking | undefined {
  if (!['pending', 'approved', 'rescheduled'].includes(candidate.status)) {
    return undefined;
  }
  const candStart = timeToMinutes(candidate.preferred_time);
  const candEnd = candStart + candidate.duration_hours * 60;

  return bookings.find((b) => {
    if (candidate.id && b.id === candidate.id) return false;
    if (b.space_key !== candidate.space_key) return false;
    if (b.preferred_date !== candidate.preferred_date) return false;
    if (!['pending', 'approved', 'rescheduled'].includes(b.status)) return false;

    const bStart = timeToMinutes(b.preferred_time);
    const bEnd = bStart + b.duration_hours * 60;
    return bStart < candEnd && bEnd > candStart;
  });
}

// ============================================================================
// PUBLIC READS
// ============================================================================

export async function getSiteSettings(): Promise<SiteSettings> {
  if (supabase) {
    const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (!error && data) return data as SiteSettings;
  }
  return readLocal<SiteSettings>(LOCAL_KEYS.settings, DEFAULT_SITE_SETTINGS);
}

export async function getMenuCategories(): Promise<MenuCategory[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('menu_categories')
      .select('*')
      .order('display_order', { ascending: true });
    if (!error && data) return data as MenuCategory[];
  }
  return readLocal<MenuCategory[]>(LOCAL_KEYS.categories, SEED_CATEGORIES).sort(
    (a, b) => a.display_order - b.display_order
  );
}

export async function getMenuItems(): Promise<MenuItem[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('display_order', { ascending: true });
    if (!error && data) return data as MenuItem[];
  }
  return readLocal<MenuItem[]>(LOCAL_KEYS.items, SEED_MENU_ITEMS).sort(
    (a, b) => a.display_order - b.display_order
  );
}

export async function getLoungePackages(): Promise<LoungePackage[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('lounge_packages')
      .select('*')
      .order('display_order', { ascending: true });
    if (!error && data) return data as LoungePackage[];
  }
  return readLocal<LoungePackage[]>(LOCAL_KEYS.packages, SEED_LOUNGE_PACKAGES).sort(
    (a, b) => a.display_order - b.display_order
  );
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('gallery_items')
      .select('*')
      .order('display_order', { ascending: true });
    if (!error && data) return data as GalleryItem[];
  }
  return readLocal<GalleryItem[]>(LOCAL_KEYS.gallery, SEED_GALLERY).sort(
    (a, b) => a.display_order - b.display_order
  );
}

export async function getTestimonials(includeUnpublished = false): Promise<Testimonial[]> {
  if (supabase) {
    let query = supabase.from('testimonials').select('*').order('created_at', { ascending: false });
    if (!includeUnpublished) {
      query = query.eq('is_published', true);
    }
    const { data, error } = await query;
    if (!error && data) return data as Testimonial[];
  }
  const items = readLocal<Testimonial[]>(LOCAL_KEYS.testimonials, SEED_TESTIMONIALS);
  return includeUnpublished ? items : items.filter((t) => t.is_published);
}

export async function getBookedLoungeSlots(
  date: string
): Promise<Array<{ space_key: string; preferred_time: string; duration_hours: number }>> {
  if (!date) return [];
  if (supabase) {
    const { data, error } = await supabase.rpc('get_booked_lounge_slots', { p_date: date });
    if (!error && Array.isArray(data)) return data;
  }
  const bookings = readLocal<LoungeBooking[]>(LOCAL_KEYS.bookings, []);
  return bookings
    .filter(
      (b) =>
        b.preferred_date === date && ['pending', 'approved', 'rescheduled'].includes(b.status)
    )
    .map((b) => ({
      space_key: b.space_key,
      preferred_time: b.preferred_time,
      duration_hours: b.duration_hours,
    }));
}

// ============================================================================
// CUSTOMER ACTIONS (ORDER, BOOKING, ENQUIRY, NEWSLETTER)
// ============================================================================

export interface CreateOrderInput {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_type: DeliveryType;
  delivery_address: string;
  delivery_location: string;
  order_instructions: string;
  payment_method: PaymentMethod;
  items: Array<{ menu_item_id: string; quantity: number }>;
}

export async function createCustomerOrder(input: CreateOrderInput): Promise<OrderRecord> {
  if (!input.customer_name.trim()) throw new Error('Please enter your full name.');
  if (!isValidPhone(input.customer_phone)) throw new Error('Please enter a valid phone number.');
  if (!isValidEmail(input.customer_email)) throw new Error('Please enter a valid email address.');
  if (input.delivery_type === 'delivery' && !input.delivery_address.trim()) {
    throw new Error('Delivery address is required for home delivery.');
  }
  if (!input.items.length) throw new Error('Your cart is empty.');

  if (supabase) {
    const { data, error } = await supabase.rpc('create_customer_order', {
      p_customer_name: input.customer_name.trim(),
      p_customer_phone: input.customer_phone.trim(),
      p_customer_email: input.customer_email.trim(),
      p_delivery_type: input.delivery_type,
      p_delivery_address: input.delivery_address.trim(),
      p_delivery_location: input.delivery_location.trim(),
      p_order_instructions: input.order_instructions.trim(),
      p_payment_method: input.payment_method,
      p_items: input.items,
    });
    if (error) {
      throw new Error(extractPgErrorMessage(error, 'Unable to submit order. Please try again.'));
    }
    const order = data as OrderRecord;
    sessionStorage.setItem(`je_receipt_${order.order_number}`, JSON.stringify(order));
    return order;
  }

  // Local persistent store fallback
  const menuItems = readLocal<MenuItem[]>(LOCAL_KEYS.items, SEED_MENU_ITEMS);
  const settings = readLocal<SiteSettings>(LOCAL_KEYS.settings, DEFAULT_SITE_SETTINGS);
  const orders = readLocal<OrderRecord[]>(LOCAL_KEYS.orders, []);

  let subtotal = 0;
  const orderItems = input.items.map((reqItem) => {
    const found = menuItems.find((m) => m.id === reqItem.menu_item_id);
    if (!found) throw new Error('One of the selected menu items could not be found.');
    if (!found.is_available) throw new Error(`${found.name} is currently unavailable.`);
    const qty = Math.max(1, Math.floor(reqItem.quantity));
    const lineTotal = found.price_ngn * qty;
    subtotal += lineTotal;
    return {
      id: genId('oi'),
      menu_item_id: found.id,
      item_name: found.name,
      unit_price_ngn: found.price_ngn,
      quantity: qty,
      line_total_ngn: lineTotal,
    };
  });

  const deliveryFee = input.delivery_type === 'delivery' ? settings.delivery_fee_ngn : 0;
  const paymentStatus: PaymentStatus =
    input.payment_method === 'bank_transfer_pending' ? 'pending_verification' : 'unpaid';

  const order: OrderRecord = {
    id: genId('ord'),
    order_number: generateReference('JE'),
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    customer_email: input.customer_email.trim(),
    delivery_type: input.delivery_type,
    delivery_address: input.delivery_type === 'delivery' ? input.delivery_address.trim() : null,
    delivery_location: input.delivery_location.trim() || null,
    order_instructions: input.order_instructions.trim() || null,
    payment_method: input.payment_method,
    payment_status: paymentStatus,
    order_status: 'pending',
    subtotal_ngn: subtotal,
    delivery_fee_ngn: deliveryFee,
    total_ngn: subtotal + deliveryFee,
    items: orderItems,
    created_at: new Date().toISOString(),
  };

  orders.unshift(order);
  writeLocal(LOCAL_KEYS.orders, orders);
  sessionStorage.setItem(`je_receipt_${order.order_number}`, JSON.stringify(order));
  return order;
}

export async function getOrderReceiptByNumber(orderNumber: string): Promise<OrderRecord | null> {
  const cached = sessionStorage.getItem(`je_receipt_${orderNumber}`);
  if (cached) {
    try {
      return JSON.parse(cached) as OrderRecord;
    } catch {
      // continue
    }
  }
  if (!supabase) {
    const orders = readLocal<OrderRecord[]>(LOCAL_KEYS.orders, []);
    return orders.find((o) => o.order_number === orderNumber) ?? null;
  }
  return null;
}

export interface CreateBookingInput {
  booking_type: BookingType;
  full_name: string;
  phone: string;
  email: string;
  event_category: string;
  preferred_date: string;
  preferred_time: string;
  guest_count: number;
  package_id: string | null;
  additional_requests: string;
}

export async function createLoungeBooking(input: CreateBookingInput): Promise<LoungeBooking> {
  if (!input.full_name.trim()) throw new Error('Please enter your full name.');
  if (!isValidPhone(input.phone)) throw new Error('Please enter a valid phone number.');
  if (!isValidEmail(input.email)) throw new Error('Please enter a valid email address.');
  if (!input.preferred_date) throw new Error('Please select a preferred date.');
  if (input.preferred_date < todayIsoDate()) throw new Error('Preferred date cannot be in the past.');
  if (!input.preferred_time) throw new Error('Please select a preferred time.');
  if (!input.guest_count || input.guest_count < 1) throw new Error('Guest count must be at least 1.');

  if (supabase) {
    const { data, error } = await supabase.rpc('create_lounge_booking', {
      p_booking_type: input.booking_type,
      p_full_name: input.full_name.trim(),
      p_phone: input.phone.trim(),
      p_email: input.email.trim(),
      p_event_category: input.event_category,
      p_preferred_date: input.preferred_date,
      p_preferred_time: input.preferred_time,
      p_guest_count: input.guest_count,
      p_package_id: input.package_id,
      p_additional_requests: input.additional_requests.trim(),
    });
    if (error) {
      throw new Error(extractPgErrorMessage(error, 'Could not complete reservation. Please try again.'));
    }
    return data as LoungeBooking;
  }

  const packages = readLocal<LoungePackage[]>(LOCAL_KEYS.packages, SEED_LOUNGE_PACKAGES);
  const bookings = readLocal<LoungeBooking[]>(LOCAL_KEYS.bookings, []);

  let spaceKey = 'private-dining';
  let durationHours = 3;
  let packageName: string | undefined;

  if (input.package_id) {
    const pkg = packages.find((p) => p.id === input.package_id);
    if (!pkg) throw new Error('Selected lounge package does not exist.');
    if (!pkg.is_available) throw new Error('Selected lounge package is currently unavailable.');
    if (input.guest_count > pkg.max_guests) {
      throw new Error(
        `Guest count (${input.guest_count}) exceeds ${pkg.name} maximum capacity of ${pkg.max_guests} guests.`
      );
    }
    spaceKey = pkg.slug;
    durationHours = pkg.duration_hours;
    packageName = pkg.name;
  } else if (input.booking_type === 'table_reservation') {
    spaceKey = `main-dining-${input.preferred_time.replace(':', '')}`;
    durationHours = 2;
  }

  const conflict = hasLocalSlotConflict(bookings, {
    space_key: spaceKey,
    preferred_date: input.preferred_date,
    preferred_time: input.preferred_time,
    duration_hours: durationHours,
    status: 'pending',
  });

  if (conflict) {
    throw new Error(
      `This space (${packageName ?? 'Private Dining Room'}) is already reserved during that date and time window (${conflict.booking_reference}). Please select another time slot or package.`
    );
  }

  const booking: LoungeBooking = {
    id: genId('bkg'),
    booking_reference: generateReference('BK'),
    booking_type: input.booking_type,
    full_name: input.full_name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    event_category: input.event_category,
    preferred_date: input.preferred_date,
    preferred_time: input.preferred_time,
    duration_hours: durationHours,
    guest_count: input.guest_count,
    package_id: input.package_id,
    package_name: packageName,
    space_key: spaceKey,
    additional_requests: input.additional_requests.trim() || null,
    status: 'pending',
    admin_notes: null,
    admin_notified: true,
    created_at: new Date().toISOString(),
  };

  bookings.unshift(booking);
  writeLocal(LOCAL_KEYS.bookings, bookings);
  return booking;
}

export async function submitContactEnquiry(input: {
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<ContactEnquiry> {
  if (!input.full_name.trim()) throw new Error('Please enter your full name.');
  if (!isValidEmail(input.email)) throw new Error('Please enter a valid email address.');
  if (!isValidPhone(input.phone)) throw new Error('Please enter a valid phone number.');
  if (!input.subject.trim()) throw new Error('Please enter a subject.');
  if (!input.message.trim()) throw new Error('Please enter your message.');

  if (supabase) {
    const { data, error } = await supabase
      .from('contact_enquiries')
      .insert({
        full_name: input.full_name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        subject: input.subject.trim(),
        message: input.message.trim(),
      })
      .select()
      .single();
    if (error) {
      throw new Error(extractPgErrorMessage(error, 'Unable to send enquiry. Please try again.'));
    }
    return data as ContactEnquiry;
  }

  const list = readLocal<ContactEnquiry[]>(LOCAL_KEYS.enquiries, []);
  const enquiry: ContactEnquiry = {
    id: genId('enq'),
    full_name: input.full_name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    status: 'new',
    created_at: new Date().toISOString(),
  };
  list.unshift(enquiry);
  writeLocal(LOCAL_KEYS.enquiries, list);
  return enquiry;
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const cleaned = email.trim().toLowerCase();
  if (!isValidEmail(cleaned)) throw new Error('Please enter a valid email address.');

  if (supabase) {
    const { error } = await supabase.from('newsletter_subscribers').insert({ email: cleaned });
    if (error && !error.message.toLowerCase().includes('duplicate')) {
      throw new Error(extractPgErrorMessage(error, 'Subscription failed. Please try again.'));
    }
    return;
  }

  const list = readLocal<string[]>(LOCAL_KEYS.newsletter, []);
  if (!list.includes(cleaned)) {
    list.push(cleaned);
    writeLocal(LOCAL_KEYS.newsletter, list);
  }
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

export async function getCurrentAdminUser(): Promise<AdminUser | null> {
  if (supabase) {
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || profile.role !== 'admin') return null;

    return {
      id: user.id,
      email: profile.email || user.email || '',
      full_name: profile.full_name || 'Restaurant Administrator',
      role: 'admin',
      mode: 'supabase',
    };
  }

  const raw = sessionStorage.getItem(LOCAL_KEYS.adminSession);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export async function signInAdmin(email: string, password: string): Promise<AdminUser> {
  if (!isValidEmail(email)) throw new Error('Enter a valid administrator email.');
  if (!password) throw new Error('Enter your password.');

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.user) {
      throw new Error(error?.message || 'Invalid login credentials.');
    }

    const { data: profile, error: profError } = await supabase
      .from('profiles')
      .select('full_name, email, role')
      .eq('id', data.user.id)
      .single();

    if (profError || !profile || profile.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('Access denied: This account does not have administrator privileges.');
    }

    return {
      id: data.user.id,
      email: profile.email || data.user.email || '',
      full_name: profile.full_name || 'Restaurant Administrator',
      role: 'admin',
      mode: 'supabase',
    };
  }

  // Local preview mode (only active when Supabase env vars are not configured)
  if (
    email.trim().toLowerCase() === 'admin@justeatrestaurantlounge.com' &&
    password === 'JustEatAdmin2026!'
  ) {
    const admin: AdminUser = {
      id: 'local-admin-1',
      email: 'admin@justeatrestaurantlounge.com',
      full_name: 'Restaurant Administrator (Preview)',
      role: 'admin',
      mode: 'local-preview',
    };
    sessionStorage.setItem(LOCAL_KEYS.adminSession, JSON.stringify(admin));
    return admin;
  }
  throw new Error('Invalid local preview credentials.');
}

export async function signOutAdmin(): Promise<void> {
  if (supabase) {
    await supabase.auth.signOut();
  }
  sessionStorage.removeItem(LOCAL_KEYS.adminSession);
}

// ============================================================================
// ADMIN MANAGEMENT OPERATIONS
// ============================================================================

export async function uploadMediaFile(file: File, folder = 'menu'): Promise<string> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be 5MB or smaller.');
  }
  if (supabase) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage
      .from('restaurant-media')
      .upload(path, file, { upsert: true });
    if (error) {
      throw new Error(extractPgErrorMessage(error, 'Failed to upload image to Supabase Storage.'));
    }
    const { data } = supabase.storage.from('restaurant-media').getPublicUrl(path);
    return data.publicUrl;
  }

  // Convert to compact data URL for local preview persistence
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.readAsDataURL(file);
  });
}

export async function upsertMenuItem(item: Partial<MenuItem> & { category_id: string; name: string; price_ngn: number }): Promise<MenuItem> {
  if (supabase) {
    const payload = {
      ...(item.id ? { id: item.id } : {}),
      category_id: item.category_id,
      name: item.name.trim(),
      description: (item.description ?? '').trim(),
      price_ngn: Math.max(0, Math.round(item.price_ngn)),
      is_sample_price: item.is_sample_price ?? true,
      image_url: item.image_url || '/images/food-jollof.jpg',
      is_popular: Boolean(item.is_popular),
      is_featured: Boolean(item.is_featured),
      is_available: item.is_available ?? true,
      display_order: item.display_order ?? 99,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from('menu_items').upsert(payload).select().single();
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to save menu item.'));
    return data as MenuItem;
  }

  const list = readLocal<MenuItem[]>(LOCAL_KEYS.items, SEED_MENU_ITEMS);
  if (item.id) {
    const idx = list.findIndex((x) => x.id === item.id);
    if (idx >= 0) {
      const updated = { ...list[idx], ...item, name: item.name.trim() };
      list[idx] = updated;
      writeLocal(LOCAL_KEYS.items, list);
      return updated;
    }
  }
  const created: MenuItem = {
    id: genId('item'),
    category_id: item.category_id,
    name: item.name.trim(),
    description: (item.description ?? '').trim(),
    price_ngn: Math.max(0, Math.round(item.price_ngn)),
    is_sample_price: item.is_sample_price ?? true,
    image_url: item.image_url || '/images/food-jollof.jpg',
    is_popular: Boolean(item.is_popular),
    is_featured: Boolean(item.is_featured),
    is_available: item.is_available ?? true,
    display_order: item.display_order ?? list.length + 1,
  };
  list.push(created);
  writeLocal(LOCAL_KEYS.items, list);
  return created;
}

export async function deleteMenuItem(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to delete menu item.'));
    return;
  }
  const list = readLocal<MenuItem[]>(LOCAL_KEYS.items, SEED_MENU_ITEMS).filter((m) => m.id !== id);
  writeLocal(LOCAL_KEYS.items, list);
}

export async function upsertMenuCategory(cat: Partial<MenuCategory> & { name: string; section_code: string }): Promise<MenuCategory> {
  const slug =
    cat.slug ||
    cat.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  if (supabase) {
    const payload = {
      ...(cat.id ? { id: cat.id } : {}),
      slug,
      name: cat.name.trim(),
      section_code: cat.section_code.trim().toUpperCase(),
      description: (cat.description ?? '').trim(),
      display_order: cat.display_order ?? 10,
      is_drink_category: Boolean(cat.is_drink_category),
    };
    const { data, error } = await supabase.from('menu_categories').upsert(payload).select().single();
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to save category.'));
    return data as MenuCategory;
  }

  const list = readLocal<MenuCategory[]>(LOCAL_KEYS.categories, SEED_CATEGORIES);
  if (cat.id) {
    const idx = list.findIndex((c) => c.id === cat.id);
    if (idx >= 0) {
      const updated = { ...list[idx], ...cat, slug, name: cat.name.trim() };
      list[idx] = updated;
      writeLocal(LOCAL_KEYS.categories, list);
      return updated;
    }
  }
  const created: MenuCategory = {
    id: genId('cat'),
    slug,
    name: cat.name.trim(),
    section_code: cat.section_code.trim().toUpperCase(),
    description: (cat.description ?? '').trim(),
    display_order: cat.display_order ?? list.length + 1,
    is_drink_category: Boolean(cat.is_drink_category),
  };
  list.push(created);
  writeLocal(LOCAL_KEYS.categories, list);
  return created;
}

export async function deleteMenuCategory(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('menu_categories').delete().eq('id', id);
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to delete category.'));
    return;
  }
  const cats = readLocal<MenuCategory[]>(LOCAL_KEYS.categories, SEED_CATEGORIES).filter((c) => c.id !== id);
  const items = readLocal<MenuItem[]>(LOCAL_KEYS.items, SEED_MENU_ITEMS).filter((m) => m.category_id !== id);
  writeLocal(LOCAL_KEYS.categories, cats);
  writeLocal(LOCAL_KEYS.items, items);
}

export async function getAllOrders(): Promise<OrderRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*, items:order_items(*)')
      .order('created_at', { ascending: false });
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to load orders.'));
    return (data ?? []) as OrderRecord[];
  }
  return readLocal<OrderRecord[]>(LOCAL_KEYS.orders, []);
}

export async function updateOrderStatus(
  id: string,
  orderStatus: OrderStatus,
  paymentStatus?: PaymentStatus
): Promise<void> {
  if (supabase) {
    const updatePayload: Record<string, string> = {
      order_status: orderStatus,
      updated_at: new Date().toISOString(),
    };
    if (paymentStatus) updatePayload.payment_status = paymentStatus;
    const { error } = await supabase.from('orders').update(updatePayload).eq('id', id);
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to update order status.'));
    return;
  }
  const orders = readLocal<OrderRecord[]>(LOCAL_KEYS.orders, []);
  const idx = orders.findIndex((o) => o.id === id);
  if (idx >= 0) {
    orders[idx] = {
      ...orders[idx],
      order_status: orderStatus,
      ...(paymentStatus ? { payment_status: paymentStatus } : {}),
    };
    writeLocal(LOCAL_KEYS.orders, orders);
  }
}

export async function getAllBookings(): Promise<LoungeBooking[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('lounge_bookings')
      .select('*, package:lounge_packages(name)')
      .order('preferred_date', { ascending: true });
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to load bookings.'));
    return ((data ?? []) as Array<LoungeBooking & { package?: { name: string } | null }>).map((b) => ({
      ...b,
      package_name: b.package?.name,
    }));
  }
  return readLocal<LoungeBooking[]>(LOCAL_KEYS.bookings, []);
}

export async function updateBookingStatus(
  id: string,
  updates: {
    status: BookingStatus;
    preferred_date?: string;
    preferred_time?: string;
    admin_notes?: string;
  }
): Promise<void> {
  if (supabase) {
    const { error } = await supabase
      .from('lounge_bookings')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to update reservation.'));
    return;
  }

  const bookings = readLocal<LoungeBooking[]>(LOCAL_KEYS.bookings, []);
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx < 0) throw new Error('Booking not found.');

  const merged: LoungeBooking = {
    ...bookings[idx],
    ...updates,
  };

  const conflict = hasLocalSlotConflict(bookings, {
    id: merged.id,
    space_key: merged.space_key,
    preferred_date: merged.preferred_date,
    preferred_time: merged.preferred_time,
    duration_hours: merged.duration_hours,
    status: merged.status,
  });

  if (conflict) {
    throw new Error(
      `Cannot update booking: conflicts with existing reservation ${conflict.booking_reference} on ${conflict.preferred_date}.`
    );
  }

  bookings[idx] = merged;
  writeLocal(LOCAL_KEYS.bookings, bookings);
}

export async function upsertLoungePackage(pkg: LoungePackage): Promise<LoungePackage> {
  if (supabase) {
    const { data, error } = await supabase.from('lounge_packages').upsert(pkg).select().single();
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to update lounge package.'));
    return data as LoungePackage;
  }
  const list = readLocal<LoungePackage[]>(LOCAL_KEYS.packages, SEED_LOUNGE_PACKAGES);
  const idx = list.findIndex((p) => p.id === pkg.id);
  if (idx >= 0) {
    list[idx] = pkg;
  } else {
    list.push({ ...pkg, id: genId('pkg') });
  }
  writeLocal(LOCAL_KEYS.packages, list);
  return pkg;
}

export async function getAllEnquiries(): Promise<ContactEnquiry[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('contact_enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to load enquiries.'));
    return (data ?? []) as ContactEnquiry[];
  }
  return readLocal<ContactEnquiry[]>(LOCAL_KEYS.enquiries, []);
}

export async function updateEnquiryStatus(
  id: string,
  status: 'new' | 'read' | 'replied'
): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('contact_enquiries').update({ status }).eq('id', id);
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to update enquiry status.'));
    return;
  }
  const list = readLocal<ContactEnquiry[]>(LOCAL_KEYS.enquiries, []);
  const idx = list.findIndex((e) => e.id === id);
  if (idx >= 0) {
    list[idx].status = status;
    writeLocal(LOCAL_KEYS.enquiries, list);
  }
}

export async function updateSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  if (supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .upsert({ ...settings, id: 1, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to update website settings.'));
    return data as SiteSettings;
  }
  writeLocal(LOCAL_KEYS.settings, settings);
  return settings;
}

export async function upsertGalleryItem(item: Partial<GalleryItem> & { title: string; image_url: string }): Promise<GalleryItem> {
  if (supabase) {
    const payload = {
      ...(item.id ? { id: item.id } : {}),
      title: item.title.trim(),
      category: item.category || 'Atmosphere',
      image_url: item.image_url,
      display_order: item.display_order ?? 10,
    };
    const { data, error } = await supabase.from('gallery_items').upsert(payload).select().single();
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to save gallery image.'));
    return data as GalleryItem;
  }
  const list = readLocal<GalleryItem[]>(LOCAL_KEYS.gallery, SEED_GALLERY);
  if (item.id) {
    const idx = list.findIndex((g) => g.id === item.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item };
      writeLocal(LOCAL_KEYS.gallery, list);
      return list[idx];
    }
  }
  const created: GalleryItem = {
    id: genId('gal'),
    title: item.title.trim(),
    category: item.category || 'Atmosphere',
    image_url: item.image_url,
    display_order: item.display_order ?? list.length + 1,
  };
  list.push(created);
  writeLocal(LOCAL_KEYS.gallery, list);
  return created;
}

export async function deleteGalleryItem(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('gallery_items').delete().eq('id', id);
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to delete gallery image.'));
    return;
  }
  const list = readLocal<GalleryItem[]>(LOCAL_KEYS.gallery, SEED_GALLERY).filter((g) => g.id !== id);
  writeLocal(LOCAL_KEYS.gallery, list);
}

export async function upsertTestimonial(t: Partial<Testimonial> & { guest_name: string; quote: string }): Promise<Testimonial> {
  if (supabase) {
    const payload = {
      ...(t.id ? { id: t.id } : {}),
      guest_name: t.guest_name.trim(),
      occasion: (t.occasion || 'Dinner Guest').trim(),
      rating: t.rating ?? 5,
      quote: t.quote.trim(),
      is_published: t.is_published ?? true,
    };
    const { data, error } = await supabase.from('testimonials').upsert(payload).select().single();
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to save testimonial.'));
    return data as Testimonial;
  }
  const list = readLocal<Testimonial[]>(LOCAL_KEYS.testimonials, SEED_TESTIMONIALS);
  if (t.id) {
    const idx = list.findIndex((x) => x.id === t.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...t };
      writeLocal(LOCAL_KEYS.testimonials, list);
      return list[idx];
    }
  }
  const created: Testimonial = {
    id: genId('test'),
    guest_name: t.guest_name.trim(),
    occasion: (t.occasion || 'Dinner Guest').trim(),
    rating: t.rating ?? 5,
    quote: t.quote.trim(),
    is_published: t.is_published ?? true,
  };
  list.unshift(created);
  writeLocal(LOCAL_KEYS.testimonials, list);
  return created;
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) throw new Error(extractPgErrorMessage(error, 'Failed to delete testimonial.'));
    return;
  }
  const list = readLocal<Testimonial[]>(LOCAL_KEYS.testimonials, SEED_TESTIMONIALS).filter(
    (t) => t.id !== id
  );
  writeLocal(LOCAL_KEYS.testimonials, list);
}

export { isSupabaseConfigured };
