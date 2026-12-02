import React from 'react';
import { Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatNaira } from '../lib/format';
import type { MenuItem } from '../types';

interface MenuItemCardProps {
  item: MenuItem;
  categoryName?: string;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, categoryName }) => {
  const { addItem, updateQuantity, getItemQuantity } = useCart();
  const { showToast } = useToast();
  const qty = getItemQuantity(item.id);

  const handleAdd = () => {
    addItem(item, 1);
    showToast(`Added ${item.name} to your order.`);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#C5A46D]/25 bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#25201F]/5">
        <img
          src={item.image_url}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#25201F]/60 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {item.is_popular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#541E2B]/90 px-2.5 py-1 text-[11px] font-semibold text-[#C5A46D] backdrop-blur-xs">
              <Sparkles className="h-3 w-3" />
              Popular
            </span>
          )}
          {categoryName && (
            <span className="rounded-full bg-[#25201F]/75 px-2.5 py-1 text-[11px] font-medium text-[#F8F3EB] backdrop-blur-xs">
              {categoryName}
            </span>
          )}
        </div>
        {!item.is_available && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#25201F]/70">
            <span className="rounded-full border border-white/30 bg-[#541E2B] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white">
              Currently Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-xl font-semibold text-[#25201F] leading-snug">
              {item.name}
            </h3>
            <div className="text-right shrink-0">
              <span className="block text-base font-bold text-[#541E2B]">
                {formatNaira(item.price_ngn)}
              </span>
              {item.is_sample_price && (
                <span className="block text-[10px] font-medium uppercase tracking-wider text-[#722F3E]/70">
                  Sample
                </span>
              )}
            </div>
          </div>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#25201F]/75">
            {item.description}
          </p>
        </div>

        <div className="mt-5 pt-3 border-t border-[#F8F3EB]">
          {!item.is_available ? (
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-full bg-[#25201F]/10 py-2.5 text-xs font-semibold text-[#25201F]/40"
            >
              Unavailable
            </button>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={handleAdd}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#541E2B] px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#722F3E]"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>Add to Order</span>
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-full border border-[#541E2B]/20 bg-[#F8F3EB] px-2 py-1">
              <button
                type="button"
                onClick={() => updateQuantity(item.id, qty - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#541E2B] shadow-xs hover:bg-[#541E2B] hover:text-white transition"
                aria-label={`Decrease quantity of ${item.name}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-bold text-[#541E2B]">{qty} in cart</span>
              <button
                type="button"
                onClick={() => updateQuantity(item.id, qty + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#541E2B] text-white shadow-xs hover:bg-[#722F3E] transition"
                aria-label={`Increase quantity of ${item.name}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
