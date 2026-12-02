import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatNaira } from '../lib/format';

export const CartDrawer: React.FC = () => {
  const { items, subtotal, isDrawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  if (!isDrawerOpen) return null;

  const handleCheckout = () => {
    setDrawerOpen(false);
    navigate('/order');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#25201F]/65 backdrop-blur-xs"
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F8F3EB] text-[#25201F] shadow-2xl"
        aria-label="Order Cart Summary"
      >
        <div className="flex items-center justify-between border-b border-[#C5A46D]/30 bg-[#541E2B] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#C5A46D]" />
            <h2 className="font-serif text-xl font-semibold">Your Order Summary</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Close Cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 rounded-full bg-[#541E2B]/10 p-5 text-[#541E2B]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#541E2B]">
                Your table order is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-[#25201F]/70">
                Explore our Nigerian delicacies, continental plates, desserts, and signature lounge
                drinks to begin your order.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/menu');
                }}
                className="mt-6 rounded-full bg-[#541E2B] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#722F3E]"
              >
                Explore Our Menu
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ menuItem, quantity }) => (
                <li
                  key={menuItem.id}
                  className="flex gap-3.5 rounded-xl border border-[#C5A46D]/25 bg-white p-3.5 shadow-xs"
                >
                  <img
                    src={menuItem.image_url}
                    alt={menuItem.name}
                    className="h-20 w-20 shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-serif text-base font-semibold text-[#25201F]">
                          {menuItem.name}
                        </h4>
                        <p className="text-xs text-[#722F3E] font-medium">
                          {formatNaira(menuItem.price_ngn)} each
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(menuItem.id)}
                        className="text-[#25201F]/40 hover:text-[#722F3E]"
                        aria-label={`Remove ${menuItem.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#C5A46D]/40 bg-[#F8F3EB]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                          className="p-1.5 text-[#541E2B] hover:text-[#722F3E]"
                          aria-label={`Decrease ${menuItem.name} quantity`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                          className="p-1.5 text-[#541E2B] hover:text-[#722F3E]"
                          aria-label={`Increase ${menuItem.name} quantity`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#541E2B]">
                        {formatNaira(menuItem.price_ngn * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#C5A46D]/30 bg-white px-6 py-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-[#25201F]/70">Food &amp; Drinks Subtotal</span>
              <span className="text-lg font-bold text-[#541E2B]">{formatNaira(subtotal)}</span>
            </div>
            <p className="mb-4 text-[11px] text-[#25201F]/60">
              Delivery fee (for home delivery) is calculated at checkout. Prices shown are sample
              demonstration prices until confirmed by management.
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#541E2B] px-6 py-3.5 text-sm font-semibold tracking-wide text-white transition hover:bg-[#722F3E]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
