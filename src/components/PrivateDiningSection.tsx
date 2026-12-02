import React, { useState } from 'react';
import { Calendar, CheckCircle2, Heart, Users, Briefcase, Cake, Sparkles, Utensils } from 'lucide-react';
import { createLoungeBooking } from '../lib/api';
import { todayIsoDate } from '../lib/format';
import { useToast } from '../context/ToastContext';

const PRIVATE_EXPERIENCES = [
  {
    title: 'Private Dining Arrangements',
    desc: 'Bespoke table styling, linen settings, and curated multi-course hospitality for intimate groups.',
    icon: Utensils,
  },
  {
    title: 'Romantic Dinners',
    desc: 'Candlelit corner tables, soft evening melodies, and complimentary rose-petal ambiance on request.',
    icon: Heart,
  },
  {
    title: 'Family Dining',
    desc: 'Spacious warm tables where generations gather comfortably over generous Nigerian & continental platters.',
    icon: Users,
  },
  {
    title: 'Birthday Dinners',
    desc: 'Custom celebration table setup, dessert presentation, and attentive service for memorable milestones.',
    icon: Cake,
  },
  {
    title: 'Business Meetings',
    desc: 'Quiet, refined dining nooks tailored for executive lunches, client hosting, and discreet discussions.',
    icon: Briefcase,
  },
  {
    title: 'Special Celebrations',
    desc: 'Anniversaries, engagements, promotions, and private toasts elevated by attentive hospitality.',
    icon: Sparkles,
  },
];

export const PrivateDiningSection: React.FC = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    event_category: 'Romantic Dinner',
    preferred_date: todayIsoDate(),
    preferred_time: '19:00',
    guest_count: 4,
    additional_requests: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const booking = await createLoungeBooking({
        booking_type: 'private_dining',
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
      setConfirmedRef(booking.booking_reference);
      showToast(`Private dining request ${booking.booking_reference} submitted!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit request.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="private-dining"
      className="scroll-mt-24 border-y border-[#C5A46D]/25 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Showcase */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
                Private Dining &amp; Special Services
              </span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
                Crafted Settings for Every Meaningful Occasion
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#25201F]/75">
                Whether you are planning an intimate candlelit dinner for two, a joyful family
                reunion, or a polished business luncheon, our hospitality team arranges every table
                with warmth and quiet sophistication.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#C5A46D]/30 shadow-md">
              <img
                src="/images/private-dining.jpg"
                alt="Elegantly set private dining table at Just Eat Restaurant & Lounge"
                className="h-64 w-full object-cover sm:h-72"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PRIVATE_EXPERIENCES.map((exp) => {
                const Icon = exp.icon;
                return (
                  <div
                    key={exp.title}
                    className="rounded-xl border border-[#C5A46D]/25 bg-[#F8F3EB]/70 p-4"
                  >
                    <div className="flex items-center gap-2.5 text-[#541E2B]">
                      <Icon className="h-4 w-4 text-[#C5A46D]" />
                      <h3 className="font-serif text-lg font-semibold">{exp.title}</h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#25201F]/75">{exp.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#C5A46D]/35 bg-[#F8F3EB] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2.5 text-[#541E2B]">
                <Calendar className="h-5 w-5 text-[#C5A46D]" />
                <h3 className="font-serif text-2xl font-semibold">Request Private Dining</h3>
              </div>
              <p className="mt-1.5 text-sm text-[#25201F]/70">
                Tell us about your gathering and preferred timing. Our concierge checks availability
                and confirms promptly.
              </p>

              {confirmedRef ? (
                <div className="mt-6 rounded-xl border border-[#C5A46D] bg-white p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#541E2B]" />
                  <h4 className="mt-3 font-serif text-2xl font-semibold text-[#541E2B]">
                    Private Dining Request Received
                  </h4>
                  <p className="mt-2 text-sm text-[#25201F]/75">
                    Reference: <strong className="text-[#541E2B]">{confirmedRef}</strong>. Our
                    hospitality coordinator has been notified and will confirm your arrangement.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedRef(null);
                      setForm((f) => ({ ...f, additional_requests: '' }));
                    }}
                    className="mt-5 rounded-full bg-[#541E2B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#722F3E]"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {errorMsg && (
                    <div className="rounded-lg border border-[#722F3E] bg-[#541E2B]/10 px-4 py-3 text-xs font-medium text-[#541E2B]">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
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
                        className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                        className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                        Dining Experience *
                      </label>
                      <select
                        value={form.event_category}
                        onChange={(e) => setForm({ ...form, event_category: e.target.value })}
                        className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      >
                        <option>Private Dining Arrangement</option>
                        <option>Romantic Dinner</option>
                        <option>Family Dining</option>
                        <option>Birthday Dinner</option>
                        <option>Business Meeting</option>
                        <option>Special Celebration</option>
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
                        className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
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
                        className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                        Guests *
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={40}
                        value={form.guest_count}
                        onChange={(e) =>
                          setForm({ ...form, guest_count: Math.max(1, Number(e.target.value)) })
                        }
                        className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#25201F]">
                      Special Preferences / Notes
                    </label>
                    <textarea
                      rows={3}
                      value={form.additional_requests}
                      onChange={(e) => setForm({ ...form, additional_requests: e.target.value })}
                      placeholder="Floral setup, cake arrangement, dietary notes, seating preference..."
                      className="w-full rounded-lg border border-[#C5A46D]/40 bg-white px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-[#541E2B] px-6 py-3.5 text-sm font-semibold tracking-wide text-white transition hover:bg-[#722F3E] disabled:opacity-60"
                  >
                    {submitting ? 'Submitting Request...' : 'Submit Private Dining Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
