import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, X } from 'lucide-react';
import { createLoungeBooking } from '../lib/api';
import { todayIsoDate } from '../lib/format';
import { useToast } from '../context/ToastContext';

interface TableReservationModalProps {
  open: boolean;
  onClose: () => void;
}

export const TableReservationModal: React.FC<TableReservationModalProps> = ({ open, onClose }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    event_category: 'Dinner Table Reservation',
    preferred_date: todayIsoDate(),
    preferred_time: '19:30',
    guest_count: 2,
    additional_requests: '',
  });
  const [loading, setLoading] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await createLoungeBooking({
        booking_type: 'table_reservation',
        full_name: form.full_name,
        phone: form.phone,
        email: form.email,
        event_category: form.event_category,
        preferred_date: form.preferred_date,
        preferred_time: form.preferred_time,
        guest_count: Number(form.guest_count),
        package_id: null,
        additional_requests: form.additional_requests,
      });
      setRefCode(result.booking_reference);
      showToast(`Table reservation ${result.booking_reference} submitted!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to book table.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#25201F]/70 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#C5A46D]/40 bg-[#F8F3EB] shadow-2xl">
        <div className="flex items-center justify-between bg-[#541E2B] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <CalendarCheck className="h-5 w-5 text-[#C5A46D]" />
            <h3 className="font-serif text-xl font-semibold">Book a Dining Table</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Close Reservation Modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {refCode ? (
            <div className="rounded-xl bg-white p-6 text-center border border-[#C5A46D]/40">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#541E2B]" />
              <h4 className="mt-3 font-serif text-2xl font-semibold text-[#541E2B]">
                Reservation Received
              </h4>
              <p className="mt-2 text-sm text-[#25201F]/75">
                Your table reservation reference is{' '}
                <strong className="text-[#541E2B]">{refCode}</strong>. Our host desk has received
                your request and will confirm shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRefCode(null);
                  onClose();
                }}
                className="mt-5 rounded-full bg-[#541E2B] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#722F3E]"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-[#722F3E] bg-[#541E2B]/10 px-3.5 py-2.5 text-xs font-medium text-[#541E2B]">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Occasion</label>
                  <select
                    value={form.event_category}
                    onChange={(e) => setForm({ ...form, event_category: e.target.value })}
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                  >
                    <option>Dinner Table Reservation</option>
                    <option>Romantic Dinner</option>
                    <option>Family Dining</option>
                    <option>Business Lunch</option>
                    <option>Birthday Dinner</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Date *</label>
                  <input
                    type="date"
                    required
                    min={todayIsoDate()}
                    value={form.preferred_date}
                    onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-2.5 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Time *</label>
                  <input
                    type="time"
                    required
                    value={form.preferred_time}
                    onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-2.5 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Guests *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={20}
                    value={form.guest_count}
                    onChange={(e) =>
                      setForm({ ...form, guest_count: Math.max(1, Number(e.target.value)) })
                    }
                    className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-2.5 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Special Requests</label>
                <textarea
                  rows={2}
                  value={form.additional_requests}
                  onChange={(e) => setForm({ ...form, additional_requests: e.target.value })}
                  placeholder="Window seat, quiet area, high chair..."
                  className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3 py-2 text-sm focus:border-[#541E2B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#541E2B] py-3 text-sm font-semibold text-white transition hover:bg-[#722F3E] disabled:opacity-60"
              >
                {loading ? 'Confirming Availability...' : 'Reserve My Table'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
