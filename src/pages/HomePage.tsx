import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calendar,
  Clock,
  HeartHandshake,
  Mail,
  Sparkles,
  Star,
  UtensilsCrossed,
  Wine,
} from 'lucide-react';
import { MenuItemCard } from '../components/MenuItemCard';
import { TableReservationModal } from '../components/TableReservationModal';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import {
  getGalleryItems,
  getMenuCategories,
  getMenuItems,
  getTestimonials,
  subscribeNewsletter,
} from '../lib/api';
import type { GalleryItem, MenuCategory, MenuItem, Testimonial } from '../types';

export const HomePage: React.FC = () => {
  const { settings } = useSiteSettings();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableModalOpen, setTableModalOpen] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getMenuCategories(),
      getMenuItems(),
      getGalleryItems(),
      getTestimonials(false),
    ])
      .then(([cats, items, gal, revs]) => {
        if (!active) return;
        setCategories(cats);
        setMenuItems(items);
        setGallery(gal);
        setTestimonials(revs);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const featuredMeals = menuItems
    .filter((m) => m.is_featured && !catMap.get(m.category_id)?.is_drink_category)
    .slice(0, 6);
  const popularMeals = menuItems
    .filter((m) => m.is_popular && !catMap.get(m.category_id)?.is_drink_category)
    .slice(0, 8);
  const drinkSelection = menuItems
    .filter((m) => catMap.get(m.category_id)?.is_drink_category && (m.is_popular || m.is_featured))
    .slice(0, 6);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribing(true);
    try {
      await subscribeNewsletter(newsletterEmail);
      setSubscribed(true);
      setNewsletterEmail('');
      showToast('Thank you for subscribing to Just Eat Restaurant & Lounge updates.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Subscription failed.', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[82vh] items-center overflow-hidden bg-[#25201F] text-white">
        <img
          src="/images/hero-dining.jpg"
          alt="Warm luxury dining room at Just Eat Restaurant & Lounge"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#25201F]/90 via-[#541E2B]/70 to-[#25201F]/45" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/60 bg-[#541E2B]/70 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-[#C5A46D] backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              {settings.business_name}
            </span>

            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {settings.hero_headline}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#F8F3EB]/90 sm:text-lg">
              {settings.hero_subtext}
            </p>

            {/* 4 Required CTA Buttons */}
            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#C5A46D] px-6 py-3.5 text-sm font-semibold text-[#25201F] shadow-lg transition hover:bg-[#d5b57e]"
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/order"
                className="inline-flex items-center gap-2 rounded-full bg-[#541E2B] border border-[#C5A46D]/50 px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#722F3E]"
              >
                <span>Order Food</span>
              </Link>
              <button
                type="button"
                onClick={() => setTableModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-[#C5A46D] hover:bg-white/20"
              >
                <span>Book a Table</span>
              </button>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/70 bg-[#25201F]/65 px-6 py-3.5 text-sm font-semibold text-[#C5A46D] backdrop-blur-xs transition hover:bg-[#C5A46D] hover:text-[#25201F]"
              >
                <span>Book Our Lounge</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED MEALS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
              Chef&apos;s Signature Selections
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
              Featured Meals
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#25201F]/75">
              Thoughtfully prepared dishes blending rich Nigerian culinary heritage with refined
              continental craft. Prices shown are sample demonstration prices.
            </p>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#541E2B] hover:text-[#722F3E]"
          >
            <span>View Full Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-[#541E2B]/10" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredMeals.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                categoryName={catMap.get(item.category_id)?.name}
              />
            ))}
          </div>
        )}
      </section>

      {/* 3. POPULAR FOOD SELECTIONS */}
      <section className="border-y border-[#C5A46D]/25 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
              Guest Favourites
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
              Popular Food Selections
            </h2>
            <p className="mt-2 text-sm text-[#25201F]/75">
              From smoky firewood-style Jollof Rice and Catfish Pepper Soup to creamy Alfredo and
              char-grilled steaks, ordered fresh every day.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularMeals.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                categoryName={catMap.get(item.category_id)?.name}
              />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/order"
              className="inline-flex items-center gap-2 rounded-full bg-[#541E2B] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#722F3E]"
            >
              <span>Order Food Online</span>
              <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. OUR DRINKS COLLECTION */}
      <section className="bg-[#25201F] py-16 text-[#F8F3EB] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A46D]">
                <Wine className="h-4 w-4" />
                <span>Cellar &amp; Mixology Bar</span>
              </div>
              <h2 className="font-serif text-3xl font-semibold text-white sm:text-4xl">
                Our Drinks Collection
              </h2>
              <p className="text-sm leading-relaxed text-[#F8F3EB]/80">
                Unwind in our lounge with curated fine wines, luxury champagne, crisp vodkas and
                botanical gins, house-shaken cocktails, refreshing mocktails, and classic Nigerian
                Chapman.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {['Wines', 'Vodka', 'Gin', 'Cocktails', 'Mocktails', 'Other Drinks'].map((label) => (
                  <Link
                    key={label}
                    to={`/menu?category=${label.toLowerCase().replace(/\s+/g, '-')}`}
                    className="flex items-center justify-between rounded-xl border border-[#C5A46D]/30 bg-[#541E2B]/40 px-4 py-3 text-sm font-medium text-[#F8F3EB] transition hover:border-[#C5A46D] hover:bg-[#541E2B]"
                  >
                    <span>{label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D]" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {drinkSelection.slice(0, 4).map((drink) => (
                <div
                  key={drink.id}
                  className="flex gap-4 rounded-2xl border border-[#C5A46D]/25 bg-white/5 p-4 backdrop-blur-xs"
                >
                  <img
                    src={drink.image_url}
                    alt={drink.name}
                    className="h-24 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-[#C5A46D]">
                        {catMap.get(drink.category_id)?.name}
                      </span>
                      <h3 className="font-serif text-lg font-semibold text-white">{drink.name}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[#F8F3EB]/70">
                        {drink.description}
                      </p>
                    </div>
                    <Link
                      to={`/menu?category=${catMap.get(drink.category_id)?.slug ?? ''}`}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#C5A46D] hover:underline"
                    >
                      <span>Order in Menu</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE JUST EAT? */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
            The Just Eat Promise
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
            Why Choose Just Eat?
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: UtensilsCrossed,
              title: 'Culinary Excellence',
              desc: 'Freshly sourced ingredients crafted daily into authentic Nigerian classics and refined continental plates.',
            },
            {
              icon: HeartHandshake,
              title: 'Warm Hospitality',
              desc: 'Attentive, unhurried service designed to make every guest feel welcomed, valued, and completely at ease.',
            },
            {
              icon: Sparkles,
              title: 'Refined Lounge Ambience',
              desc: 'Thoughtfully lit dining rooms and plush private lounge spaces tailored for relaxation and celebration.',
            },
            {
              icon: Clock,
              title: 'Seamless Convenience',
              desc: 'Order online for home delivery or pickup, reserve your dining table, or book our lounge in minutes.',
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#C5A46D]/30 bg-white p-6 shadow-xs transition hover:border-[#C5A46D]"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#541E2B] text-[#C5A46D]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold text-[#541E2B]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#25201F]/75">{pillar.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. ABOUT US PREVIEW */}
      <section className="border-y border-[#C5A46D]/25 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-[#C5A46D]/35 shadow-lg">
                <img
                  src="/images/lounge-vip.jpg"
                  alt="Relaxing luxury lounge seating at Just Eat Restaurant & Lounge"
                  className="h-80 w-full object-cover sm:h-96"
                />
                <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-[#25201F]/85 p-4 text-[#F8F3EB] backdrop-blur-xs">
                  <p className="font-serif text-lg italic text-[#C5A46D]">
                    &ldquo;Where delicious meals meet relaxation, comfort and exceptional
                    hospitality.&rdquo;
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
                Our Story &amp; Vision
              </span>
              <h2 className="font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
                A Warm Sanctuary Built Around Good Food &amp; Connection
              </h2>
              <p className="text-base leading-relaxed text-[#25201F]/80">
                JUST EAT RESTAURANT &amp; LOUNGE was founded with a heartfelt purpose: to make
                delicious, memorable food accessible while giving families, friends, and
                professionals a serene, upscale space where they can truly unwind and celebrate
                life together.
              </p>
              <p className="text-sm leading-relaxed text-[#25201F]/75">
                Every detail—from our slow-simmered soups and smoky grills to our warm amber
                lighting and attentive lounge hosts—reflects our commitment to excellence and
                genuine customer satisfaction.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-[#541E2B] px-6 py-3 text-sm font-semibold text-[#541E2B] transition hover:bg-[#541E2B] hover:text-white"
                >
                  <span>Read Our Story &amp; Meet Our CEO</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. RESTAURANT & LOUNGE GALLERY */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
              Atmosphere &amp; Plating
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
              Restaurant &amp; Lounge Gallery
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#541E2B] hover:text-[#722F3E]"
          >
            <span>Explore Our Event Spaces</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((g) => (
            <figure
              key={g.id}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#C5A46D]/25 bg-[#25201F]"
            >
              <img
                src={g.image_url}
                alt={g.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <figcaption className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#25201F]/85 via-transparent to-transparent p-5 opacity-95">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#C5A46D]">
                  {g.category}
                </span>
                <span className="font-serif text-xl font-semibold text-white">{g.title}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS */}
      <section className="border-y border-[#C5A46D]/25 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
              Guest Reflections
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
              What Our Guests Say
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-[#C5A46D]/30 bg-[#F8F3EB]/70 p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#C5A46D]">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#25201F]/85 italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 border-t border-[#C5A46D]/25 pt-4">
                  <p className="font-serif text-lg font-semibold text-[#541E2B]">{t.guest_name}</p>
                  <p className="text-xs text-[#722F3E]">{t.occasion}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 9. EVENT BOOKING PROMOTION */}
      <section className="bg-gradient-to-br from-[#541E2B] via-[#541E2B] to-[#722F3E] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/50 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#C5A46D]">
                <Award className="h-3.5 w-3.5" />
                <span>Private Lounge &amp; Celebrations</span>
              </div>
              <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
                Host Your Next Celebration in Our Exclusive Lounge
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-[#F8F3EB]/85">
                From intimate birthday dinners and romantic anniversaries to corporate receptions
                and VIP private parties, choose from tailored Standard, Premium, and VIP Private
                Lounge packages with dedicated service.
              </p>
              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C5A46D] px-6 py-3.5 text-sm font-semibold text-[#25201F] transition hover:bg-[#d7b881]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Explore Lounge Packages</span>
                </Link>
                <Link
                  to="/menu#private-dining"
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
                >
                  <span>Private Dining Requests</span>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border-2 border-[#C5A46D]/50 shadow-2xl">
                <img
                  src="/images/private-dining.jpg"
                  alt="Celebration and private lounge table setting"
                  className="h-72 w-full object-cover sm:h-80"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. NEWSLETTER SUBSCRIPTION */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#C5A46D]/40 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#541E2B]/10 text-[#541E2B]">
            <Mail className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-serif text-3xl font-semibold text-[#541E2B]">
            Stay Connected with Just Eat
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#25201F]/75">
            Receive invitations to seasonal tasting evenings, lounge nights, holiday specials, and
            new menu additions.
          </p>

          {subscribed ? (
            <p className="mt-6 inline-block rounded-full bg-[#541E2B]/10 px-6 py-2.5 text-sm font-semibold text-[#541E2B]">
              You are subscribed. We look forward to welcoming you soon!
            </p>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-full border border-[#C5A46D]/50 bg-[#F8F3EB]/60 px-5 py-3 text-sm focus:border-[#541E2B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="rounded-full bg-[#541E2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#722F3E] disabled:opacity-60"
              >
                {subscribing ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>

      <TableReservationModal open={tableModalOpen} onClose={() => setTableModalOpen(false)} />
    </div>
  );
};
