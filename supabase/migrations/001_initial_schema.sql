-- ============================================================================
-- JUST EAT RESTAURANT & LOUNGE - Initial Database Schema, RLS & Functions
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Profiles & Admin Role Helper
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'customer' check (role in ('customer', 'staff', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create policy "Users can view own profile or admin can view all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own non-role fields or admin can update any"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()))
  );

-- ----------------------------------------------------------------------------
-- 2. Site Settings (Editable Company, Contact & CEO Profile)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'JUST EAT RESTAURANT & LOUNGE',
  tagline text not null default 'Fine Nigerian & Continental Dining • Luxury Lounge',
  hero_headline text not null default 'Good Food. Beautiful Moments. Unforgettable Experiences.',
  hero_subtext text not null default 'Welcome to Just Eat Restaurant & Lounge, where delicious meals meet relaxation, comfort and exceptional hospitality.',
  phone_placeholder text not null default '+234 (0) 800 JUST EAT',
  email_placeholder text not null default 'reservations@justeatrestaurantlounge.com',
  address_placeholder text not null default '[Restaurant Street Address, Victoria Island / City, Nigeria]',
  whatsapp_number text not null default '2348000000000',
  instagram_url text not null default 'https://instagram.com/justeatrestaurantlounge',
  facebook_url text not null default 'https://facebook.com/justeatrestaurantlounge',
  opening_hours text not null default 'Mon – Thu: 11:00 AM – 11:00 PM | Fri – Sun: 11:00 AM – 1:00 AM',
  ceo_name_placeholder text not null default '[CEO Full Name — Editable in Admin]',
  ceo_position text not null default 'Founder & Chief Executive Officer',
  ceo_bio_placeholder text not null default '[Editable CEO Biography: Share the founder''s vision for accessible gourmet dining, warm Nigerian hospitality, and creating a serene lounge space where families, friends, and professionals gather to celebrate life''s finest moments.]',
  ceo_photo_url text not null default '/images/ceo-portrait.jpg',
  delivery_fee_ngn integer not null default 2500 check (delivery_fee_ngn >= 0),
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admins can manage site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Menu Categories & Menu Items
-- ----------------------------------------------------------------------------
create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  section_code text not null,
  description text not null default '',
  display_order integer not null default 0,
  is_drink_category boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.menu_categories enable row level security;

create policy "Public can read menu categories"
  on public.menu_categories for select
  using (true);

create policy "Admins can manage menu categories"
  on public.menu_categories for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories(id) on delete cascade,
  name text not null,
  description text not null default '',
  price_ngn integer not null check (price_ngn >= 0),
  is_sample_price boolean not null default true,
  image_url text not null default '/images/food-jollof.jpg',
  is_popular boolean not null default false,
  is_featured boolean not null default false,
  is_available boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;

create policy "Public can read menu items"
  on public.menu_items for select
  using (true);

create policy "Admins can manage menu items"
  on public.menu_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Lounge Packages
-- ----------------------------------------------------------------------------
create table if not exists public.lounge_packages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  capacity_text text not null,
  max_guests integer not null check (max_guests > 0),
  duration_hours integer not null default 4 check (duration_hours > 0),
  duration_label text not null,
  facilities text[] not null default '{}',
  price_ngn integer not null check (price_ngn >= 0),
  is_sample_price boolean not null default true,
  image_url text not null default '/images/lounge-vip.jpg',
  is_available boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.lounge_packages enable row level security;

create policy "Public can read lounge packages"
  on public.lounge_packages for select
  using (true);

create policy "Admins can manage lounge packages"
  on public.lounge_packages for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Orders & Order Items
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  delivery_type text not null check (delivery_type in ('delivery', 'pickup')),
  delivery_address text,
  delivery_location text,
  order_instructions text,
  payment_method text not null check (payment_method in ('pay_on_delivery', 'bank_transfer_pending', 'card_at_restaurant')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending_verification', 'paid')),
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled')),
  subtotal_ngn integer not null check (subtotal_ngn >= 0),
  delivery_fee_ngn integer not null default 0 check (delivery_fee_ngn >= 0),
  total_ngn integer not null check (total_ngn >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Admins can manage all orders"
  on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  unit_price_ngn integer not null check (unit_price_ngn >= 0),
  quantity integer not null check (quantity > 0),
  line_total_ngn integer not null check (line_total_ngn >= 0)
);

alter table public.order_items enable row level security;

create policy "Admins can manage all order items"
  on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- Safe RPC for public customer checkout (calculates totals server-side from menu_items)
create or replace function public.create_customer_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_delivery_type text,
  p_delivery_address text,
  p_delivery_location text,
  p_order_instructions text,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_subtotal integer := 0;
  v_delivery_fee integer := 0;
  v_total integer := 0;
  v_item jsonb;
  v_menu_item record;
  v_qty integer;
  v_payment_status text;
  v_items_out jsonb := '[]'::jsonb;
begin
  if coalesce(trim(p_customer_name), '') = '' or coalesce(trim(p_customer_phone), '') = '' or coalesce(trim(p_customer_email), '') = '' then
    raise exception 'VALIDATION_ERROR: Customer name, phone, and email are required.';
  end if;

  if p_delivery_type not in ('delivery', 'pickup') then
    raise exception 'VALIDATION_ERROR: Invalid delivery type.';
  end if;

  if p_delivery_type = 'delivery' and coalesce(trim(p_delivery_address), '') = '' then
    raise exception 'VALIDATION_ERROR: Delivery address is required for home delivery.';
  end if;

  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then
    raise exception 'VALIDATION_ERROR: Order must include at least one item.';
  end if;

  v_order_number := 'JE-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  if p_delivery_type = 'delivery' then
    select delivery_fee_ngn into v_delivery_fee from public.site_settings where id = 1;
    v_delivery_fee := coalesce(v_delivery_fee, 2500);
  end if;

  v_payment_status := case
    when p_payment_method = 'bank_transfer_pending' then 'pending_verification'
    else 'unpaid'
  end;

  insert into public.orders (
    order_number, customer_name, customer_phone, customer_email,
    delivery_type, delivery_address, delivery_location, order_instructions,
    payment_method, payment_status, order_status,
    subtotal_ngn, delivery_fee_ngn, total_ngn
  )
  values (
    v_order_number, trim(p_customer_name), trim(p_customer_phone), trim(p_customer_email),
    p_delivery_type, nullif(trim(coalesce(p_delivery_address, '')), ''), nullif(trim(coalesce(p_delivery_location, '')), ''),
    nullif(trim(coalesce(p_order_instructions, '')), ''),
    p_payment_method, v_payment_status, 'pending',
    0, v_delivery_fee, 0
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := greatest(1, (v_item ->> 'quantity')::integer);
    select id, name, price_ngn, is_available
      into v_menu_item
      from public.menu_items
      where id = (v_item ->> 'menu_item_id')::uuid;

    if not found then
      raise exception 'VALIDATION_ERROR: Menu item not found.';
    end if;

    if not v_menu_item.is_available then
      raise exception 'VALIDATION_ERROR: % is currently unavailable.', v_menu_item.name;
    end if;

    insert into public.order_items (
      order_id, menu_item_id, item_name, unit_price_ngn, quantity, line_total_ngn
    ) values (
      v_order_id, v_menu_item.id, v_menu_item.name, v_menu_item.price_ngn, v_qty, v_menu_item.price_ngn * v_qty
    );

    v_subtotal := v_subtotal + (v_menu_item.price_ngn * v_qty);
    v_items_out := v_items_out || jsonb_build_object(
      'item_name', v_menu_item.name,
      'unit_price_ngn', v_menu_item.price_ngn,
      'quantity', v_qty,
      'line_total_ngn', v_menu_item.price_ngn * v_qty
    );
  end loop;

  v_total := v_subtotal + v_delivery_fee;

  update public.orders
     set subtotal_ngn = v_subtotal,
         total_ngn = v_total
   where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'customer_name', trim(p_customer_name),
    'customer_phone', trim(p_customer_phone),
    'customer_email', trim(p_customer_email),
    'delivery_type', p_delivery_type,
    'delivery_address', p_delivery_address,
    'delivery_location', p_delivery_location,
    'payment_method', p_payment_method,
    'payment_status', v_payment_status,
    'order_status', 'pending',
    'subtotal_ngn', v_subtotal,
    'delivery_fee_ngn', v_delivery_fee,
    'total_ngn', v_total,
    'items', v_items_out,
    'created_at', now()
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. Lounge Bookings, Events & Private Dining (with Double-Booking Prevention)
-- ----------------------------------------------------------------------------
create table if not exists public.lounge_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text unique not null,
  booking_type text not null check (booking_type in ('lounge_event', 'private_dining', 'table_reservation')),
  full_name text not null,
  phone text not null,
  email text not null,
  event_category text not null,
  preferred_date date not null,
  preferred_time time not null,
  duration_hours integer not null default 3 check (duration_hours > 0),
  guest_count integer not null check (guest_count > 0),
  package_id uuid references public.lounge_packages(id) on delete set null,
  space_key text not null,
  additional_requests text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'rescheduled')),
  admin_notes text,
  admin_notified boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.lounge_bookings enable row level security;

create policy "Admins can manage all lounge bookings"
  on public.lounge_bookings for all
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.prevent_lounge_double_booking()
returns trigger
language plpgsql
as $$
declare
  v_new_start timestamp;
  v_new_end timestamp;
  v_conflict_ref text;
begin
  if new.status not in ('pending', 'approved', 'rescheduled') then
    return new;
  end if;

  v_new_start := new.preferred_date + new.preferred_time;
  v_new_end := v_new_start + make_interval(hours => new.duration_hours);

  select booking_reference
    into v_conflict_ref
    from public.lounge_bookings b
   where b.id <> new.id
     and b.space_key = new.space_key
     and b.preferred_date = new.preferred_date
     and b.status in ('pending', 'approved', 'rescheduled')
     and (b.preferred_date + b.preferred_time) < v_new_end
     and ((b.preferred_date + b.preferred_time) + make_interval(hours => b.duration_hours)) > v_new_start
   limit 1;

  if v_conflict_ref is not null then
    raise exception 'DOUBLE_BOOKING_CONFLICT: Space % is already reserved during that date and time window (%). Please choose another time or lounge package.', new.space_key, v_conflict_ref;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_lounge_double_booking on public.lounge_bookings;
create trigger trg_prevent_lounge_double_booking
  before insert or update on public.lounge_bookings
  for each row execute function public.prevent_lounge_double_booking();

-- Public RPC to safely create a booking while returning confirmation details
create or replace function public.create_lounge_booking(
  p_booking_type text,
  p_full_name text,
  p_phone text,
  p_email text,
  p_event_category text,
  p_preferred_date date,
  p_preferred_time time,
  p_guest_count integer,
  p_package_id uuid,
  p_additional_requests text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text;
  v_space_key text := 'private-dining';
  v_duration integer := 3;
  v_pkg record;
  v_booking_id uuid;
begin
  if coalesce(trim(p_full_name), '') = '' or coalesce(trim(p_phone), '') = '' or coalesce(trim(p_email), '') = '' then
    raise exception 'VALIDATION_ERROR: Full name, phone, and email are required.';
  end if;

  if p_preferred_date < current_date then
    raise exception 'VALIDATION_ERROR: Preferred date cannot be in the past.';
  end if;

  if p_package_id is not null then
    select id, slug, duration_hours, max_guests, is_available
      into v_pkg
      from public.lounge_packages
      where id = p_package_id;

    if not found then
      raise exception 'VALIDATION_ERROR: Selected lounge package does not exist.';
    end if;
    if not v_pkg.is_available then
      raise exception 'VALIDATION_ERROR: Selected lounge package is currently unavailable.';
    end if;
    if p_guest_count > v_pkg.max_guests then
      raise exception 'VALIDATION_ERROR: Guest count exceeds the maximum capacity (%) for this package.', v_pkg.max_guests;
    end if;
    v_space_key := v_pkg.slug;
    v_duration := v_pkg.duration_hours;
  elsif p_booking_type = 'table_reservation' then
    v_space_key := 'main-dining-' || to_char(p_preferred_time, 'HH24MI');
    v_duration := 2;
  end if;

  v_ref := 'BK-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  insert into public.lounge_bookings (
    booking_reference, booking_type, full_name, phone, email,
    event_category, preferred_date, preferred_time, duration_hours,
    guest_count, package_id, space_key, additional_requests, status, admin_notified
  )
  values (
    v_ref, p_booking_type, trim(p_full_name), trim(p_phone), trim(p_email),
    p_event_category, p_preferred_date, p_preferred_time, v_duration,
    p_guest_count, p_package_id, v_space_key, nullif(trim(coalesce(p_additional_requests, '')), ''), 'pending', true
  )
  returning id into v_booking_id;

  return jsonb_build_object(
    'id', v_booking_id,
    'booking_reference', v_ref,
    'status', 'pending',
    'preferred_date', p_preferred_date,
    'preferred_time', p_preferred_time,
    'space_key', v_space_key
  );
end;
$$;

-- Public availability lookup (only non-PII slot info so customers see booked slots)
create or replace function public.get_booked_lounge_slots(p_date date)
returns table (
  space_key text,
  preferred_time time,
  duration_hours integer
)
language sql
stable
security definer
set search_path = public
as $$
  select space_key, preferred_time, duration_hours
  from public.lounge_bookings
  where preferred_date = p_date
    and status in ('pending', 'approved', 'rescheduled');
$$;

-- ----------------------------------------------------------------------------
-- 7. Contact Enquiries, Newsletter, Gallery & Testimonials
-- ----------------------------------------------------------------------------
create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied')),
  created_at timestamptz not null default now()
);

alter table public.contact_enquiries enable row level security;

create policy "Public can submit contact enquiries"
  on public.contact_enquiries for insert
  with check (
    coalesce(trim(full_name), '') <> ''
    and coalesce(trim(email), '') <> ''
    and coalesce(trim(message), '') <> ''
  );

create policy "Admins can manage contact enquiries"
  on public.contact_enquiries for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

create policy "Public can subscribe to newsletter"
  on public.newsletter_subscribers for insert
  with check (email ~* '^[^@]+@[^@]+\.[^@]+$');

create policy "Admins can view newsletter subscribers"
  on public.newsletter_subscribers for select
  using (public.is_admin());

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Atmosphere',
  image_url text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gallery_items enable row level security;

create policy "Public can read gallery items"
  on public.gallery_items for select
  using (true);

create policy "Admins can manage gallery items"
  on public.gallery_items for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null,
  occasion text not null default 'Dinner Guest',
  rating integer not null default 5 check (rating between 1 and 5),
  quote text not null,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;

create policy "Public can read published testimonials"
  on public.testimonials for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage testimonials"
  on public.testimonials for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Storage Bucket for Menu, Gallery & CEO Media
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('restaurant-media', 'restaurant-media', true)
on conflict (id) do nothing;

create policy "Public read access for restaurant media"
  on storage.objects for select
  using (bucket_id = 'restaurant-media');

create policy "Admins can upload restaurant media"
  on storage.objects for insert
  with check (bucket_id = 'restaurant-media' and public.is_admin());

create policy "Admins can update restaurant media"
  on storage.objects for update
  using (bucket_id = 'restaurant-media' and public.is_admin());

create policy "Admins can delete restaurant media"
  on storage.objects for delete
  using (bucket_id = 'restaurant-media' and public.is_admin());
