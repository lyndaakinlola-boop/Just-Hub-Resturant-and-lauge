import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShoppingBag, Sparkles, Utensils, Wine, ArrowRight } from 'lucide-react';
import { MenuItemCard } from '../components/MenuItemCard';
import { PrivateDiningSection } from '../components/PrivateDiningSection';
import { useCart } from '../context/CartContext';
import { getMenuCategories, getMenuItems } from '../lib/api';
import { formatNaira } from '../lib/format';
import type { MenuCategory, MenuItem } from '../types';

export const MenuPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSlug = searchParams.get('category') || 'all';

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlug, setSelectedSlug] = useState<string>(initialSlug);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPopular, setOnlyPopular] = useState(false);

  const { totalCount, subtotal, setDrawerOpen } = useCart();

  useEffect(() => {
    const paramSlug = searchParams.get('category');
    if (paramSlug) setSelectedSlug(paramSlug);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    Promise.all([getMenuCategories(), getMenuItems()])
      .then(([cats, menu]) => {
        if (!active) return;
        setCategories(cats);
        setItems(menu);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectCategory = (slug: string) => {
    setSelectedSlug(slug);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredCategories = useMemo(() => {
    if (selectedSlug === 'all') return categories;
    return categories.filter((c) => c.slug === selectedSlug);
  }, [categories, selectedSlug]);

  const queryLower = searchQuery.trim().toLowerCase();

  return (
    <div className="bg-[#F8F3EB]">
      {/* Page Banner */}
      <section className="bg-[#541E2B] py-14 text-white sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A46D]">
                Services &amp; Culinary Menu
              </span>
              <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
                Curated Nigerian, Continental &amp; Lounge Menu
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F8F3EB]/85 sm:text-base">
                Browse our kitchen specialities, desserts, cellar wines, spirits, and house-crafted
                cocktails. Add dishes directly to your order and proceed to checkout whenever
                you&apos;re ready.
              </p>
            </div>

            <div className="rounded-2xl border border-[#C5A46D]/40 bg-[#722F3E]/50 px-5 py-3.5 text-xs text-[#F8F3EB]/90 max-w-sm">
              <strong className="text-[#C5A46D]">Demonstration Pricing Notice:</strong> Prices shown
              in Nigerian Naira (₦) are editable sample prices until confirmed by restaurant
              management.
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Filter & Category Navigation Bar */}
      <section className="sticky top-[68px] z-30 border-b border-[#C5A46D]/30 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search & Popular Toggle */}
            <div className="flex flex-1 items-center gap-2.5 max-w-lg">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#541E2B]/50" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Jollof, Pepper Soup, Pasta, Mojito..."
                  className="w-full rounded-full border border-[#C5A46D]/40 bg-[#F8F3EB]/60 py-2 pl-10 pr-4 text-sm text-[#25201F] focus:border-[#541E2B] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setOnlyPopular((p) => !p)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  onlyPopular
                    ? 'border-[#541E2B] bg-[#541E2B] text-[#C5A46D]'
                    : 'border-[#C5A46D]/40 bg-white text-[#541E2B] hover:bg-[#F8F3EB]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Popular</span>
              </button>
            </div>

            {/* Quick Order Summary Pill */}
            <div className="hidden md:flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#541E2B] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#722F3E]"
              >
                <ShoppingBag className="h-4 w-4 text-[#C5A46D]" />
                <span>
                  {totalCount} {totalCount === 1 ? 'Item' : 'Items'} • {formatNaira(subtotal)}
                </span>
              </button>
              {totalCount > 0 && (
                <Link
                  to="/order"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C5A46D] px-4 py-2 text-xs font-bold text-[#25201F] hover:bg-[#d5b57e]"
                >
                  <span>Checkout</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          {/* Mobile-Friendly Horizontal Category Tabs */}
          <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => handleSelectCategory('all')}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedSlug === 'all'
                  ? 'bg-[#541E2B] text-[#C5A46D]'
                  : 'bg-[#F8F3EB] text-[#25201F] hover:bg-[#541E2B]/10'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.slug)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  selectedSlug === cat.slug
                    ? 'bg-[#541E2B] text-[#C5A46D]'
                    : 'bg-[#F8F3EB] text-[#25201F] hover:bg-[#541E2B]/10'
                }`}
              >
                {cat.is_drink_category ? (
                  <Wine className="h-3 w-3 opacity-75" />
                ) : (
                  <Utensils className="h-3 w-3 opacity-75" />
                )}
                <span>
                  {cat.section_code}. {cat.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Menu Sections */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-[#541E2B]/10" />
            ))}
          </div>
        ) : (
          <div className="space-y-14">
            {filteredCategories.map((cat) => {
              const catItems = items.filter((item) => {
                if (item.category_id !== cat.id) return false;
                if (onlyPopular && !item.is_popular) return false;
                if (
                  queryLower &&
                  !item.name.toLowerCase().includes(queryLower) &&
                  !item.description.toLowerCase().includes(queryLower)
                ) {
                  return false;
                }
                return true;
              });

              if (catItems.length === 0) return null;

              return (
                <div key={cat.id} id={cat.slug} className="scroll-mt-40">
                  <div className="mb-6 border-b border-[#C5A46D]/35 pb-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#722F3E]">
                          Section {cat.section_code}
                        </span>
                        <h2 className="mt-1 font-serif text-3xl font-semibold text-[#541E2B]">
                          {cat.name}
                        </h2>
                      </div>
                      <span className="text-xs font-medium text-[#25201F]/60">
                        {catItems.length} {catItems.length === 1 ? 'selection' : 'selections'}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="mt-1.5 max-w-2xl text-sm text-[#25201F]/75">
                        {cat.description}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {catItems.map((item) => (
                      <MenuItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              );
            })}

            {filteredCategories.every(
              (cat) =>
                items.filter((item) => {
                  if (item.category_id !== cat.id) return false;
                  if (onlyPopular && !item.is_popular) return false;
                  if (
                    queryLower &&
                    !item.name.toLowerCase().includes(queryLower) &&
                    !item.description.toLowerCase().includes(queryLower)
                  ) {
                    return false;
                  }
                  return true;
                }).length === 0
            ) && (
              <div className="rounded-2xl border border-[#C5A46D]/30 bg-white p-12 text-center">
                <h3 className="font-serif text-2xl font-semibold text-[#541E2B]">
                  No dishes matched your filter
                </h3>
                <p className="mt-2 text-sm text-[#25201F]/70">
                  Try clearing your search or switching back to all menu categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setOnlyPopular(false);
                    handleSelectCategory('all');
                  }}
                  className="mt-5 rounded-full bg-[#541E2B] px-6 py-2.5 text-xs font-semibold text-white"
                >
                  Reset Menu Filters
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Mobile Sticky Bottom Cart Bar */}
      {totalCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#C5A46D]/40 bg-[#541E2B] px-4 py-3 text-white shadow-2xl md:hidden">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2 text-left"
            >
              <ShoppingBag className="h-5 w-5 text-[#C5A46D]" />
              <div>
                <p className="text-xs text-[#F8F3EB]/80">
                  {totalCount} {totalCount === 1 ? 'item' : 'items'} in cart
                </p>
                <p className="text-sm font-bold text-white">{formatNaira(subtotal)}</p>
              </div>
            </button>
            <Link
              to="/order"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C5A46D] px-5 py-2.5 text-xs font-bold text-[#25201F]"
            >
              <span>Checkout</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Private Dining & Special Services Section */}
      <PrivateDiningSection />
    </div>
  );
};
