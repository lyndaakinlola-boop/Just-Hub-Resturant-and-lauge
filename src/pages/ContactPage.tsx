import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { FacebookIcon, InstagramIcon } from '../components/SocialIcons';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import { submitContactEnquiry } from '../lib/api';

export const ContactPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await submitContactEnquiry(form);
      setSubmitted(true);
      setForm({ full_name: '', email: '', phone: '', subject: '', message: '' });
      showToast('Thank you! Your enquiry has been saved and sent to our team.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send enquiry.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8F3EB]">
      {/* Page Header */}
      <section className="bg-[#541E2B] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A46D]">
            Get in Touch
          </span>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">Contact Us</h1>
          <p className="mt-3 max-w-2xl text-base text-[#F8F3EB]/85">
            Have a question about dining reservations, private lounge events, catering, or food
            orders? We would love to hear from you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Contact Info + Socials + Map Placeholder */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-[#C5A46D]/35 bg-white p-7 shadow-sm space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#541E2B]">
                Hospitality Desk &amp; Details
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#541E2B]/10 p-2.5 text-[#541E2B]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#722F3E]">
                      Restaurant Address
                    </p>
                    <p className="mt-0.5 text-[#25201F]">{settings.address_placeholder}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#541E2B]/10 p-2.5 text-[#541E2B]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#722F3E]">
                      Phone Number
                    </p>
                    <p className="mt-0.5 text-[#25201F]">{settings.phone_placeholder}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#541E2B]/10 p-2.5 text-[#541E2B]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#722F3E]">
                      Business Email
                    </p>
                    <p className="mt-0.5 break-all text-[#25201F]">{settings.email_placeholder}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[#541E2B]/10 p-2.5 text-[#541E2B]">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#722F3E]">
                      Business Opening Hours
                    </p>
                    <p className="mt-0.5 text-[#25201F]">{settings.opening_hours}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[#F8F3EB] pt-4">
                <a
                  href={`https://wa.me/${settings.whatsapp_number.replace(/[^\d]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#541E2B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#722F3E]"
                >
                  <MessageCircle className="h-4 w-4 text-[#C5A46D]" />
                  <span>WhatsApp Us</span>
                </a>
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/60 px-4 py-2.5 text-xs font-semibold text-[#541E2B] hover:bg-[#F8F3EB]"
                >
                  <InstagramIcon className="h-4 w-4" />
                  <span>Instagram</span>
                </a>
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/60 px-4 py-2.5 text-xs font-semibold text-[#541E2B] hover:bg-[#F8F3EB]"
                >
                  <FacebookIcon className="h-4 w-4" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>

            {/* Google Maps Integration Placeholder */}
            <div className="overflow-hidden rounded-3xl border border-[#C5A46D]/35 bg-white shadow-sm">
              <div className="relative flex h-64 flex-col items-center justify-center bg-gradient-to-br from-[#541E2B]/10 via-[#F8F3EB] to-[#C5A46D]/20 p-6 text-center">
                <div className="rounded-full bg-[#541E2B] p-3.5 text-[#C5A46D] shadow-md">
                  <MapPin className="h-6 w-6" />
                </div>
                <h3 className="mt-3 font-serif text-xl font-semibold text-[#541E2B]">
                  Google Maps Location Placeholder
                </h3>
                <p className="mt-1.5 max-w-xs text-xs text-[#25201F]/75">
                  {settings.address_placeholder}
                </p>
                <span className="mt-3 rounded-full border border-[#C5A46D]/60 bg-white px-3.5 py-1 text-[11px] font-medium text-[#722F3E]">
                  Ready for Confirmed Google Maps Embed Coordinates
                </span>
              </div>
            </div>
          </div>

          {/* Right: Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#C5A46D]/35 bg-white p-7 shadow-sm sm:p-10">
              <h2 className="font-serif text-3xl font-semibold text-[#541E2B]">
                Send Us an Enquiry
              </h2>
              <p className="mt-1.5 text-sm text-[#25201F]/75">
                All messages are saved directly for our hospitality management team to review and
                respond.
              </p>

              {submitted ? (
                <div className="mt-8 rounded-2xl border border-[#C5A46D] bg-[#F8F3EB] p-8 text-center">
                  <CheckCircle2 className="mx-auto h-11 w-11 text-[#541E2B]" />
                  <h3 className="mt-3 font-serif text-2xl font-semibold text-[#541E2B]">
                    Message Received
                  </h3>
                  <p className="mt-2 text-sm text-[#25201F]/80">
                    Thank you for reaching out to {settings.business_name}. Our hospitality desk
                    will reply shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-5 rounded-full bg-[#541E2B] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#722F3E]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {errorMsg && (
                    <div className="rounded-xl border border-[#722F3E] bg-[#541E2B]/10 px-4 py-3 text-xs font-medium text-[#541E2B]">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full rounded-lg border border-[#C5A46D]/45 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+234 800 000 0000"
                        className="w-full rounded-lg border border-[#C5A46D]/45 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-[#C5A46D]/45 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Subject *</label>
                      <input
                        type="text"
                        required
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="Reservations, Catering, Feedback..."
                        className="w-full rounded-lg border border-[#C5A46D]/45 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">Message *</label>
                    <textarea
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="How may our hospitality team assist you?"
                      className="w-full rounded-lg border border-[#C5A46D]/45 bg-[#F8F3EB]/50 px-3.5 py-2.5 text-sm focus:border-[#541E2B] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#541E2B] py-3.5 text-sm font-semibold text-white transition hover:bg-[#722F3E] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4 text-[#C5A46D]" />
                    <span>{submitting ? 'Sending Message...' : 'Send Enquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
