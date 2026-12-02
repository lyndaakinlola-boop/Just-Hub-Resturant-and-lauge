import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { FacebookIcon, InstagramIcon } from './SocialIcons';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { settings } = useSiteSettings();

  return (
    <footer className="border-t-2 border-[#C5A46D]/50 bg-[#541E2B] text-[#F8F3EB]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <BrandLogo variant="light" size="lg" />
            <p className="text-sm leading-relaxed text-[#F8F3EB]/80">
              Where authentic Nigerian flavours, refined continental cuisine, handcrafted cocktails,
              and warm hospitality come together in an inviting lounge atmosphere.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A46D]/40 text-[#C5A46D] transition hover:bg-[#C5A46D] hover:text-[#25201F]"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A46D]/40 text-[#C5A46D] transition hover:bg-[#C5A46D] hover:text-[#25201F]"
                aria-label="Instagram"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A46D]/40 text-[#C5A46D] transition hover:bg-[#C5A46D] hover:text-[#25201F]"
                aria-label="Facebook"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C5A46D] tracking-wide">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F8F3EB]/85">
              <li>
                <Link to="/" className="hover:text-[#C5A46D] transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C5A46D] transition">
                  About Us &amp; Our Story
                </Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-[#C5A46D] transition">
                  Services &amp; Full Menu
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-[#C5A46D] transition">
                  Events &amp; Lounge Booking
                </Link>
              </li>
              <li>
                <Link to="/order" className="hover:text-[#C5A46D] transition">
                  Order Food Online
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C5A46D] transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Dining & Lounge */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C5A46D] tracking-wide">
              Experiences
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F8F3EB]/85">
              <li>
                <Link to="/menu?category=nigerian-african-foods" className="hover:text-[#C5A46D]">
                  Nigerian &amp; African Delicacies
                </Link>
              </li>
              <li>
                <Link to="/menu?category=continental-meals" className="hover:text-[#C5A46D]">
                  Continental Kitchen
                </Link>
              </li>
              <li>
                <Link to="/menu?category=cocktails" className="hover:text-[#C5A46D]">
                  Signature Cocktails &amp; Wines
                </Link>
              </li>
              <li>
                <Link to="/menu#private-dining" className="hover:text-[#C5A46D]">
                  Private Dining Arrangements
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-[#C5A46D]">
                  VIP Lounge Packages
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C5A46D] tracking-wide">
              Visit &amp; Hours
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#F8F3EB]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                <span>{settings.address_placeholder}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                <span>{settings.phone_placeholder}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                <span className="break-all">{settings.email_placeholder}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" />
                <span>{settings.opening_hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#F8F3EB]/65 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.business_name}. All rights reserved.
          </p>
          <p>
            All menu &amp; lounge package prices shown are sample demonstration prices in ₦ until
            confirmed by management.
          </p>
        </div>
      </div>
    </footer>
  );
};
