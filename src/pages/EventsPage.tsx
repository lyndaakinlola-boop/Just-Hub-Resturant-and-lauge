import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  PartyPopper,
  Sparkles,
  Users,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { createLoungeBooking, getBookedLoungeSlots, getLoungePackages } from '../lib/api';
import { formatDateReadable, formatNaira, formatTimeReadable, todayIsoDate } from '../lib/format';
import type { LoungeBooking, LoungePackage } from '../types';

const EVENT_CATEGORIES = [
  'Birthday Celebrations',
  'Private Parties',
  'Corporate Events',
  'Anniversaries',
  'Family Gatherings',
  'Romantic Celebrations',
  'Private Lounge Reservations',
];

export const EventsPage: React.FC = () => {
  const { showToast } = useToast();
  const [packages, setPackages] = useState<LoungePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookedSlots, setBookedSlots] = useState<
    Array<{ space_key: string; preferred_time: string; duration_hours: number }>
  >([]);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    event_category: EVENT_CATEGORIES[0],
    preferred_date: todayIsoDate(),
    preferred_time: '18:00',
    guest_count: 10,
    package_id: '',
    additional_requests: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<LoungeBooking | null>(null);

  useEffect(() => {
    getLoungePackages()
      .then((pkgs) => {
        setPackages(pkgs);
        const firstAvailable = pkgs.find((p) => p.is_available);
        if (firstAvailable) {
          setForm((f) => ({ ...f, package_id: firstAvailable.id }));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!form.preferred_date) return;
    getBookedLoungeSlots(form.preferred_date).then(setBookedSlots);
  }, [form.preferred_date, confirmedBooking]);

  const selectedPkg = packages.find((p) => p.id === form.package_id);

  const handleBookPackage = (pkg: LoungePackage) => {
    setForm((f) => ({
      ...f,
      package_id: pkg.id,
      guest_count: Math.min(f.guest_count, pkg.max_guests),
    }));
    document.getElementById('event-booking-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const created = await createLoungeBooking({
        booking_type: 'lounge_event',
        full_name: form.full_name,
        phone: form.phone,
        email: form.email,
        event_category: form.event_category,
        preferred_date: form.preferred_date,
        preferred_time: form.preferred_time,
        guest_count: Number(form.guest_count),
        package_id: form.package_id || null,
        additional_requests: form.additional_requests,
      });
      setConfirmedBooking(created);
      showToast(
        `Reservation ${created.booking_reference} submitted! Management has been notified.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete booking.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const slotsForSelectedPkg = selectedPkg
    ? bookedSlots.filter((s) => s.space_key === selectedPkg.slug)
    : [];

  return (
    <div className="bg-[#F8F3EB]">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#541E2B] py-16 text-white sm:py-20">
        <img
          src="/images/lounge-vip.jpg"
          alt="Luxury VIP Lounge at Just Eat Restaurant & Lounge"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A46D]">
            <PartyPopper className="h-4 w-4" />
            <span>Events &amp; Lounge Booking</span>
          </span>
          <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">
            Reserve Our Exclusive Lounge &amp; Event Spaces
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F8F3EB]/85">
            Celebrate birthdays, private parties, corporate receptions, anniversaries, and romantic
            evenings in an atmosphere of warm sophistication and attentive hospitality.
          </p>
        </div>
      </section>

      {/* 7 Separate Booking Categories */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
            Tailored Occasions
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#541E2B]">
            Celebrations We Host
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {EVENT_CATEGORIES.map((cat) => {
            const active = form.event_category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setForm((f) => ({ ...f, event_category: cat }));
                  document
                    .getElementById('event-booking-form')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`rounded-2xl border p-4 text-center text-xs font-semibold leading-snug transition ${
                  active
                    ? 'border-[#541E2B] bg-[#541E2B] text-[#C5A46D] shadow-md'
                    : 'border-[#C5A46D]/35 bg-white text-[#541E2B] hover:border-[#C5A46D]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Lounge Packages */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
              Curated Spaces
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
              Lounge Packages
            </h2>
            <p className="mt-1.5 text-sm text-[#25201F]/75">
              Package rates shown below are sample demonstration prices subject to confirmation by
              restaurant management.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] animate-pulse rounded-3xl bg-[#541E2B]/10" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {packages.map((pkg) => {
              const isSelected = form.package_id === pkg.id;
              return (
                <article
                  key={pkg.id}
                  className={`flex flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition ${
                    isSelected
                      ? 'border-[#541E2B] ring-2 ring-[#C5A46D]'
                      : 'border-[#C5A46D]/30 hover:shadow-lg'
                  }`}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={pkg.image_url}
                      alt={pkg.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute right-3 top-3 rounded-full bg-[#25201F]/80 px-3 py-1 text-xs font-semibold text-[#C5A46D] backdrop-blur-xs">
                      {pkg.is_sample_price ? 'Sample Rate' : 'Confirmed Rate'}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-serif text-2xl font-semibold text-[#541E2B]">
                        {pkg.name}
                      </h3>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-[#541E2B]">
                          {formatNaira(pkg.price_ngn)}
                        </span>
                        <span className="text-xs text-[#25201F]/60">/ {pkg.duration_label}</span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-[#722F3E]">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F3EB] px-3 py-1">
                          <Users className="h-3.5 w-3.5 text-[#C5A46D]" />
                          {pkg.capacity_text}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F3EB] px-3 py-1">
                          <Clock className="h-3.5 w-3.5 text-[#C5A46D]" />
                          {pkg.duration_label}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#25201F]/75">
                        {pkg.description}
                      </p>

                      <ul className="mt-5 space-y-2 border-t border-[#F8F3EB] pt-4 text-xs text-[#25201F]/80">
                        {pkg.facilities.map((fac) => (
                          <li key={fac} className="flex items-start gap-2">
                            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C5A46D]" />
                            <span>{fac}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={!pkg.is_available}
                      onClick={() => handleBookPackage(pkg)}
                      className={`mt-6 w-full rounded-full py-3 text-sm font-semibold transition ${
                        !pkg.is_available
                          ? 'cursor-not-allowed bg-[#25201F]/10 text-[#25201F]/40'
                          : isSelected
                            ? 'bg-[#C5A46D] text-[#25201F]'
                            : 'bg-[#541E2B] text-white hover:bg-[#722F3E]'
                      }`}
                    >
                      {!pkg.is_available
                        ? 'Temporarily Unavailable'
                        : isSelected
                          ? 'Selected — Complete Form Below'
                          : 'Book Now'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Event & Lounge Booking Form */}
      <section
        id="event-booking-form"
        className="scroll-mt-24 border-t border-[#C5A46D]/25 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#C5A46D]/40 bg-[#F8F3EB] p-6 shadow-md sm:p-10">
            <div className="flex items-center gap-2.5 text-[#541E2B]">
              <Calendar className="h-6 w-6 text-[#C5A46D]" />
              <h2 className="font-serif text-3xl font-semibold">Event &amp; Lounge Reservation</h2>
            </div>
            <p className="mt-2 text-sm text-[#25201F]/75">
              Complete your reservation details below. Our system automatically prevents
              double-booking of the same lounge space during overlapping dates and hours.
            </p>

            {confirmedBooking ? (
              <div className="mt-8 rounded-2xl border border-[#C5A46D] bg-white p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#541E2B]" />
                <h3 className="mt-4 font-serif text-3xl font-semibold text-[#541E2B]">
                  Lounge Reservation Submitted!
                </h3>
                <p className="mt-2 text-sm text-[#25201F]/80">
                  Booking Reference:{' '}
                  <strong className="text-[#541E2B]">{confirmedBooking.booking_reference}</strong>
                </p>
                <div className="mx-auto mt-5 max-w-md rounded-xl bg-[#F8F3EB] p-4 text-left text-xs space-y-1.5 text-[#25201F]/85">
                  <p>
                    <strong>Space:</strong> {selectedPkg?.name ?? confirmedBooking.space_key}
                  </p>
                  <p>
                    <strong>Event Type:</strong> {confirmedBooking.event_category}
                  </p>
                  <p>
                    <strong>Date &amp; Time:</strong>{' '}
                    {formatDateReadable(confirmedBooking.preferred_date)} at{' '}
                    {formatTimeReadable(confirmedBooking.preferred_time)} (
                    {confirmedBooking.duration_hours} hrs)
                  </p>
                  <p>
                    <strong>Status:</strong> Pending Management Confirmation
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedBooking(null);
                    setForm((f) => ({ ...f, additional_requests: '' }));
                  }}
                  className="mt-6 rounded-full bg-[#541E2B] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#722F3E]"
                >
                  Make Another Reservation
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {errorMsg && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#722F3E] bg-[#541E2B]/10 p-4 text-xs font-medium text-[#541E2B]">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {slotsForSelectedPkg.length > 0 && (
                  <div className="rounded-xl border border-[#C5A46D] bg-white px-4 py-3 text-xs text-[#541E2B]">
                    <strong>Reserved Windows on {formatDateReadable(form.preferred_date)}:</strong>{' '}
                    {slotsForSelectedPkg
                      .map(
                        (s) =>
                          `${formatTimeReadable(s.preferred_time)} (${s.duration_hours} hrs)`
                      )
                      .join(', ')}
                    . Please choose a non-overlapping time.
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      placeholder="Full name"
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+234 800 000 0000"
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Type of Event *
                    </label>
                    <select
                      value={form.event_category}
                      onChange={(e) => setForm({ ...form, event_category: e.target.value })}
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    >
                      {EVENT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Selected Lounge Package *
                    </label>
                    <select
                      required
                      value={form.package_id}
                      onChange={(e) => setForm({ ...form, package_id: e.target.value })}
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    >
                      {packages.map((p) => (
                        <option key={p.id} value={p.id} disabled={!p.is_available}>
                          {p.name} — {formatNaira(p.price_ngn)} ({p.capacity_text})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={todayIsoDate()}
                      value={form.preferred_date}
                      onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Preferred Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={form.preferred_time}
                      onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Number of Guests *
                      {selectedPkg ? ` (max ${selectedPkg.max_guests})` : ''}
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={selectedPkg?.max_guests ?? 60}
                      value={form.guest_count}
                      onChange={(e) =>
                        setForm({ ...form, guest_count: Math.max(1, Number(e.target.value)) })
                      }
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                    Additional Requests
                  </label>
                  <textarea
                    rows={3}
                    value={form.additional_requests}
                    onChange={(e) => setForm({ ...form, additional_requests: e.target.value })}
                    placeholder="Menu preferences, cake arrangements, AV/music setup, custom decor..."
                    className="w-full rounded-lg border border-[#C5A46D]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-[#541E2B] py-4 text-sm font-semibold tracking-wide text-white shadow-md transition hover:bg-[#722F3E] disabled:opacity-60"
                >
                  {submitting ? 'Checking Availability & Saving...' : 'Confirm Lounge Reservation Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
