import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import { createCustomerOrder, getMenuCategories, getMenuItems } from '../lib/api';
import { formatNaira } from '../lib/format';
import type { DeliveryType, MenuCategory, MenuItem, PaymentMethod } from '../types';

export const OrderPage: React.FC = () => {
  const { items, subtotal, addItem, updateQuantity, removeItem, clearCart } = useCart();
  const { settings } = useSiteSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeCatId, setActiveCatId] = useState<string>('all');
  const [search, setSearch] = useState('');

  const [deliveryType, setDeliveryType] = useState<DeliveryType>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_on_delivery');
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    delivery_address: '',
    delivery_location: '',
    order_instructions: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getMenuCategories(), getMenuItems()]).then(([cats, menu]) => {
      setCategories(cats);
      setMenuItems(menu.filter((m) => m.is_available));
    });
  }, []);

  const deliveryFee =
    deliveryType === 'delivery' && items.length > 0 ? settings.delivery_fee_ngn : 0;
  const totalAmount = subtotal + deliveryFee;

  const filteredMenu = menuItems.filter((m) => {
    if (activeCatId !== 'all' && m.category_id !== activeCatId) return false;
    if (search.trim() && !m.name.toLowerCase().includes(search.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (items.length === 0) {
      setErrorMsg('Please add at least one food or drink item to your order.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await createCustomerOrder({
        customer_name: form.customer_name,
        customer_phone: form.customer_phone,
        customer_email: form.customer_email,
        delivery_type: deliveryType,
        delivery_address: form.delivery_address,
        delivery_location: form.delivery_location,
        order_instructions: form.order_instructions,
        payment_method: paymentMethod,
        items: items.map((ci) => ({
          menu_item_id: ci.menuItem.id,
          quantity: ci.quantity,
        })),
      });
      clearCart();
      showToast(`Order ${order.order_number} received!`);
      navigate(`/order-confirmation/${order.order_number}`, { state: { order } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit order.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8F3EB] min-h-screen">
      {/* Banner */}
      <section className="bg-[#541E2B] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A46D]">
            Online Ordering &amp; Checkout
          </span>
          <h1 className="mt-2 font-serif text-4xl font-semibold">Order Food Online</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#F8F3EB]/85">
            Select dishes from our kitchen and bar, review your cart, choose home delivery or
            restaurant pickup, and place your order.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Quick Menu Selector */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-[#C5A46D]/30 bg-white p-5 shadow-xs">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[#541E2B]">
                  Add Items to Your Order
                </h2>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#541E2B]/50" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search dishes or drinks..."
                    className="w-full rounded-full border border-[#C5A46D]/40 bg-[#F8F3EB]/60 py-1.5 pl-9 pr-3 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveCatId('all')}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    activeCatId === 'all'
                      ? 'bg-[#541E2B] text-[#C5A46D]'
                      : 'bg-[#F8F3EB] text-[#25201F]'
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCatId(cat.id)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      activeCatId === cat.id
                        ? 'bg-[#541E2B] text-[#C5A46D]'
                        : 'bg-[#F8F3EB] text-[#25201F]'
                    }`}
                  >
                    {cat.section_code}. {cat.name}
                  </button>
                ))}
              </div>

              <div className="mt-5 grid max-h-[640px] grid-cols-1 gap-3.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredMenu.map((item) => {
                  const inCart = items.find((ci) => ci.menuItem.id === item.id)?.quantity ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="flex gap-3 rounded-xl border border-[#C5A46D]/25 bg-[#F8F3EB]/50 p-3"
                    >
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-lg object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <h3 className="font-serif text-base font-semibold text-[#25201F] leading-tight">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-xs font-bold text-[#541E2B]">
                            {formatNaira(item.price_ngn)}
                          </p>
                        </div>

                        <div className="mt-2">
                          {inCart === 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                addItem(item, 1);
                                showToast(`Added ${item.name} to cart.`);
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-[#541E2B] px-3.5 py-1 text-[11px] font-semibold text-white hover:bg-[#722F3E]"
                            >
                              <Plus className="h-3 w-3" />
                              Add
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#541E2B]/25 bg-white px-2 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, inCart - 1)}
                                className="text-[#541E2B] p-0.5"
                                aria-label={`Decrease ${item.name}`}
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-bold text-[#541E2B]">{inCart}</span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, inCart + 1)}
                                className="text-[#541E2B] p-0.5"
                                aria-label={`Increase ${item.name}`}
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Cart & Checkout Form */}
          <div className="lg:col-span-5 space-y-6">
            {/* Cart Summary Card */}
            <div className="rounded-2xl border border-[#C5A46D]/35 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#F8F3EB] pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-[#541E2B]" />
                  <h2 className="font-serif text-2xl font-semibold text-[#541E2B]">
                    Order Summary
                  </h2>
                </div>
                <span className="text-xs font-semibold text-[#722F3E]">
                  {items.reduce((s, i) => s + i.quantity, 0)} items
                </span>
              </div>

              {items.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#25201F]/65">
                  Your cart is currently empty. Add items from the menu on the left to continue.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[#F8F3EB] max-h-64 overflow-y-auto pr-1">
                  {items.map(({ menuItem, quantity }) => (
                    <li key={menuItem.id} className="flex items-center justify-between gap-2 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#25201F]">
                          {menuItem.name}
                        </p>
                        <p className="text-xs text-[#25201F]/60">
                          {formatNaira(menuItem.price_ngn)} × {quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center rounded-full border border-[#C5A46D]/40 bg-[#F8F3EB] px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                            className="p-1 text-[#541E2B]"
                            aria-label={`Remove one ${menuItem.name}`}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-5 text-center text-xs font-bold">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                            className="p-1 text-[#541E2B]"
                            aria-label={`Add one ${menuItem.name}`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="w-20 text-right text-xs font-bold text-[#541E2B]">
                          {formatNaira(menuItem.price_ngn * quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(menuItem.id)}
                          className="text-[#25201F]/40 hover:text-[#722F3E]"
                          aria-label={`Remove ${menuItem.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 space-y-2 border-t border-[#C5A46D]/30 pt-4 text-sm">
                <div className="flex justify-between text-[#25201F]/75">
                  <span>Food Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#25201F]/75">
                  <span>
                    {deliveryType === 'delivery' ? 'Delivery Fee (Sample)' : 'Restaurant Pickup'}
                  </span>
                  <span>{formatNaira(deliveryFee)}</span>
                </div>
                <div className="flex justify-between border-t border-[#F8F3EB] pt-2 text-base font-bold text-[#541E2B]">
                  <span>Total Amount</span>
                  <span>{formatNaira(totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <form
              onSubmit={handlePlaceOrder}
              className="rounded-2xl border border-[#C5A46D]/35 bg-white p-6 shadow-sm space-y-4"
            >
              <h2 className="font-serif text-2xl font-semibold text-[#541E2B]">
                Delivery &amp; Checkout Details
              </h2>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-[#722F3E] bg-[#541E2B]/10 p-3 text-xs font-medium text-[#541E2B]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Delivery vs Pickup Toggle */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryType('delivery')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-semibold transition ${
                    deliveryType === 'delivery'
                      ? 'border-[#541E2B] bg-[#541E2B] text-[#C5A46D]'
                      : 'border-[#C5A46D]/40 bg-[#F8F3EB]/60 text-[#25201F]'
                  }`}
                >
                  <Truck className="h-4 w-4" />
                  <span>Home Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType('pickup')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-semibold transition ${
                    deliveryType === 'pickup'
                      ? 'border-[#541E2B] bg-[#541E2B] text-[#C5A46D]'
                      : 'border-[#C5A46D]/40 bg-[#F8F3EB]/60 text-[#25201F]'
                  }`}
                >
                  <Store className="h-4 w-4" />
                  <span>Restaurant Pickup</span>
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-[#C5A46D]/40 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.customer_phone}
                    onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                    placeholder="+234 800 000 0000"
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.customer_email}
                    onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
              </div>

              {deliveryType === 'delivery' ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Delivery Address *</label>
                    <input
                      type="text"
                      required
                      value={form.delivery_address}
                      onChange={(e) => setForm({ ...form, delivery_address: e.target.value })}
                      placeholder="House/Flat number, Street name"
                      className="w-full rounded-lg border border-[#C5A46D]/40 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Location / Area</label>
                    <input
                      type="text"
                      value={form.delivery_location}
                      onChange={(e) => setForm({ ...form, delivery_location: e.target.value })}
                      placeholder="e.g., Victoria Island, Lekki, Ikeja, Maitama..."
                      className="w-full rounded-lg border border-[#C5A46D]/40 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#C5A46D]/35 bg-[#F8F3EB] p-3.5 text-xs text-[#541E2B]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#C5A46D] mt-0.5" />
                  <div>
                    <p className="font-semibold">Pickup Location</p>
                    <p className="mt-0.5 text-[#25201F]/75">{settings.address_placeholder}</p>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold">Order Instructions</label>
                <textarea
                  rows={2}
                  value={form.order_instructions}
                  onChange={(e) => setForm({ ...form, order_instructions: e.target.value })}
                  placeholder="Spice level, allergies, gate instructions, preferred pickup time..."
                  className="w-full rounded-lg border border-[#C5A46D]/40 bg-[#F8F3EB]/50 px-3.5 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Payment Method *</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full rounded-lg border border-[#C5A46D]/40 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                >
                  <option value="pay_on_delivery">
                    {deliveryType === 'delivery' ? 'Pay on Delivery (POS / Cash)' : 'Pay on Pickup'}
                  </option>
                  <option value="bank_transfer_pending">
                    Bank Transfer (Pending Verification)
                  </option>
                  <option value="card_at_restaurant">Card Payment at Restaurant</option>
                </select>
                <p className="mt-1.5 text-[11px] leading-snug text-[#25201F]/65">
                  Note: Orders are recorded as <strong>Unpaid / Pending Verification</strong> until
                  payment is settled or verified by our team. No online payment is automatically
                  marked paid without a live payment gateway confirmation.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full rounded-full bg-[#541E2B] py-4 text-sm font-semibold tracking-wide text-white shadow-md transition hover:bg-[#722F3E] disabled:opacity-50"
              >
                {submitting ? 'Submitting Order...' : `Submit Order • ${formatNaira(totalAmount)}`}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
