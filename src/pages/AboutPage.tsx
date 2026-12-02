import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Heart, Sparkles, Target, UserCheck } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const AboutPage: React.FC = () => {
  const { settings } = useSiteSettings();

  return (
    <div className="bg-[#F8F3EB]">
      {/* Page Header */}
      <section className="bg-[#541E2B] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A46D]">
            About Us
          </span>
          <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">
            Our Story, Hospitality &amp; Leadership
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F8F3EB]/85">
            Discover the heart behind {settings.business_name}—built to bring remarkable meals,
            calm relaxation, and unforgettable moments within reach.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#722F3E]">
              <Heart className="h-4 w-4 text-[#C5A46D]" />
              <span>Our Story</span>
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
              Born from a Passion for Delicious Food &amp; Welcoming Spaces
            </h2>
            <p className="text-base leading-relaxed text-[#25201F]/85">
              JUST EAT RESTAURANT &amp; LOUNGE was established with a clear and heartfelt desire: to
              make delicious, thoughtfully prepared food accessible to people everywhere while
              offering a comfortable, relaxing environment where guests can truly feel at home.
            </p>
            <p className="text-base leading-relaxed text-[#25201F]/80">
              We believe dining is more than a meal—it is where people unwind after a long day,
              share laughter with close friends, reconnect with family around a generous table, and
              celebrate life&apos;s treasured milestones. From authentic Nigerian classics rich with
              home-style warmth to refined continental favourites and handcrafted lounge drinks,
              every plate is prepared with care and genuine pride.
            </p>
            <p className="text-base leading-relaxed text-[#25201F]/80">
              At the centre of everything we do is customer satisfaction and gracious hospitality—
              creating a serene dinner and lounge atmosphere you will always look forward to
              returning to.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src="/images/hero-dining.jpg"
              alt="Warm evening dining setting"
              className="col-span-2 h-64 w-full rounded-2xl object-cover shadow-md sm:h-72"
            />
            <img
              src="/images/food-jollof.jpg"
              alt="Signature Nigerian Jollof Rice"
              className="h-44 w-full rounded-2xl object-cover shadow-sm"
            />
            <img
              src="/images/lounge-standard.jpg"
              alt="Relaxing lounge seating"
              className="h-44 w-full rounded-2xl object-cover shadow-sm"
            />
          </div>
        </div>
      </section>

      {/* Our Vision & Our Mission */}
      <section className="border-y border-[#C5A46D]/25 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Vision */}
            <div className="rounded-3xl border border-[#C5A46D]/40 bg-[#541E2B] p-8 text-white shadow-lg sm:p-10">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#C5A46D] text-[#25201F]">
                <Compass className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-serif text-3xl font-semibold text-[#C5A46D]">Our Vision</h2>
              <blockquote className="mt-4 font-serif text-xl italic leading-relaxed text-[#F8F3EB] sm:text-2xl">
                &ldquo;To make delicious food accessible everywhere while creating a welcoming
                atmosphere where everyone can relax, connect and enjoy memorable
                experiences.&rdquo;
              </blockquote>
            </div>

            {/* Mission */}
            <div className="rounded-3xl border border-[#C5A46D]/40 bg-[#F8F3EB] p-8 text-[#25201F] shadow-sm sm:p-10">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#541E2B] text-[#C5A46D]">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-serif text-3xl font-semibold text-[#541E2B]">Our Mission</h2>
              <p className="mt-4 text-base leading-relaxed text-[#25201F]/85">
                To serve delicious, quality meals, provide excellent hospitality and create a
                comfortable environment where individuals, families and groups can enjoy food,
                drinks and relaxation.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-[#541E2B] font-medium">
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#C5A46D]" />
                  <span>Consistent culinary quality &amp; fresh ingredients</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#C5A46D]" />
                  <span>Attentive, respectful hospitality for every guest</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#C5A46D]" />
                  <span>Spaces tailored for dining, drinks, and celebration</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Our CEO Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="rounded-3xl border border-[#C5A46D]/35 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border-2 border-[#C5A46D]/45 bg-[#25201F] shadow-lg">
                <img
                  src={settings.ceo_photo_url || '/images/ceo-portrait.jpg'}
                  alt="Chief Executive Officer of Just Eat Restaurant & Lounge"
                  className="aspect-[3/4] w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#541E2B]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#541E2B]">
                <UserCheck className="h-4 w-4 text-[#C5A46D]" />
                <span>Our Leadership</span>
              </div>

              <div>
                <h2 className="font-serif text-3xl font-semibold text-[#541E2B] sm:text-4xl">
                  {settings.ceo_name_placeholder}
                </h2>
                <p className="mt-1 text-sm font-semibold uppercase tracking-[0.2em] text-[#722F3E]">
                  {settings.ceo_position}
                </p>
              </div>

              <div className="rounded-2xl border border-[#C5A46D]/30 bg-[#F8F3EB]/70 p-6">
                <p className="text-base leading-relaxed text-[#25201F]/85 whitespace-pre-line">
                  {settings.ceo_bio_placeholder}
                </p>
              </div>

              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-full bg-[#541E2B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#722F3E]"
                >
                  <span>Explore Our Menu</span>
                  <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#541E2B]/40 px-6 py-3 text-sm font-semibold text-[#541E2B] transition hover:bg-[#541E2B]/5"
                >
                  <span>Contact Our Team</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
