import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Receipt, Utensils } from 'lucide-react';
import { getOrderReceiptByNumber } from '../lib/api';
import { formatNaira } from '../lib/format';
import type { OrderRecord } from '../types';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const stateOrder = (location.state as { order?: OrderRecord } | null)?.order ?? null;
  const [order, setOrder] = useState<OrderRecord | null>(stateOrder);
  const [loading, setLoading] = useState(!stateOrder);

  useEffect(() => {
    if (stateOrder || !orderNumber) return;
    getOrderReceiptByNumber(orderNumber)
      .then((found) => setOrder(found))
      .finally(() => setLoading(false));
  }, [orderNumber, stateOrder]);

  return (
    <div className="bg-[#F8F3EB] py-14 sm:py-20">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#C5A46D]/45 bg-white p-7 shadow-md sm:p-10">
          <div className="text-center">
            <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#541E2B]/10 text-[#541E2B]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <span className="mt-4 block text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
              Order Received
            </span>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
              Thank You for Your Order
            </h1>
            <p className="mt-2 text-sm text-[#25201F]/75">
              Order Reference:{' '}
              <strong className="text-[#541E2B]">{order?.order_number || orderNumber}</strong>
            </p>
          </div>

          {loading ? (
            <div className="mt-8 h-32 animate-pulse rounded-xl bg-[#F8F3EB]" />
          ) : order ? (
            <div className="mt-8 space-y-6">
              <div className="rounded-2xl border border-[#C5A46D]/30 bg-[#F8F3EB]/70 p-5 text-sm">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <span className="text-xs text-[#25201F]/60">Customer</span>
                    <p className="font-semibold text-[#25201F]">{order.customer_name}</p>
                    <p className="text-xs text-[#25201F]/75">{order.customer_phone}</p>
                  </div>
                  <div>
                    <span className="text-xs text-[#25201F]/60">Fulfilment</span>
                    <p className="font-semibold capitalize text-[#25201F]">
                      {order.delivery_type === 'delivery' ? 'Home Delivery' : 'Restaurant Pickup'}
                    </p>
                    {order.delivery_address && (
                      <p className="text-xs text-[#25201F]/75">
                        {order.delivery_address}
                        {order.delivery_location ? `, ${order.delivery_location}` : ''}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#C5A46D]/25 pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#541E2B]">
                    <Clock className="h-3.5 w-3.5 text-[#C5A46D]" />
                    Order Status: <span className="uppercase">{order.order_status}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#722F3E]">
                    <Receipt className="h-3.5 w-3.5 text-[#C5A46D]" />
                    Payment Status:{' '}
                    <span className="uppercase">
                      {order.payment_status.replace(/_/g, ' ')}
                    </span>
                  </span>
                </div>
              </div>

              <div>
                <h2 className="font-serif text-xl font-semibold text-[#541E2B]">Items Ordered</h2>
                <ul className="mt-3 divide-y divide-[#F8F3EB] rounded-xl border border-[#C5A46D]/25 px-4">
                  {order.items?.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between py-3 text-sm">
                      <span>
                        <strong>{item.quantity}×</strong> {item.item_name}
                      </span>
                      <span className="font-semibold text-[#541E2B]">
                        {formatNaira(item.line_total_ngn)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#25201F]/75">
                    <span>Subtotal</span>
                    <span>{formatNaira(order.subtotal_ngn)}</span>
                  </div>
                  <div className="flex justify-between text-[#25201F]/75">
                    <span>Delivery Fee</span>
                    <span>{formatNaira(order.delivery_fee_ngn)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#C5A46D]/30 pt-2 text-base font-bold text-[#541E2B]">
                    <span>Total Due</span>
                    <span>{formatNaira(order.total_ngn)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#C5A46D]/40 bg-[#541E2B]/5 p-4 text-xs leading-relaxed text-[#541E2B]">
                <strong>Payment Notice:</strong> Your order has been saved in our kitchen queue.
                Payment remains marked as{' '}
                <strong>{order.payment_status.replace(/_/g, ' ')}</strong> until settled on
                delivery/pickup or confirmed by our team.
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl bg-[#F8F3EB] p-6 text-center text-sm text-[#25201F]/75">
              Your order <strong>{orderNumber}</strong> has been submitted to our kitchen. Please
              keep your order number for reference.
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 rounded-full bg-[#541E2B] px-6 py-3 text-xs font-semibold text-white hover:bg-[#722F3E]"
            >
              <Utensils className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>Browse Menu</span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-[#541E2B]/40 px-6 py-3 text-xs font-semibold text-[#541E2B] hover:bg-[#541E2B]/5"
            >
              <span>Back to Home</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
