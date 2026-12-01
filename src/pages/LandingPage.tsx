import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ServiceCard } from '../components/ServiceCard';
import { CategoryIcon } from '../components/ServiceVisual';
import { DEHRADUN_AREAS, HERO_IMAGE } from '../data/demoData';
import { ServiceCategory, ServiceListing } from '../types';

interface LandingPageProps {
  categories: ServiceCategory[];
  services: ServiceListing[];
  onExplore: (searchQuery?: string, categoryName?: string) => void;
  onSelectService: (service: ServiceListing) => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

export function LandingPage({
  categories,
  services,
  onExplore,
  onSelectService,
  onOpenAuth,
}: LandingPageProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExplore(searchQuery.trim());
  };

  const popularServices = services.slice(0, 6);
  const featuredProviders = Array.from(
    new Map(services.map((s) => [s.providerName, s])).values()
  ).slice(0, 4);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-violet-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-lg font-display font-extrabold tracking-tight text-violet-950 whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-8 h-8 shrink-0" />
            <span>Rajpriya</span>
          </a>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#popular-services"
              className="hover:text-violet-900 transition-colors whitespace-nowrap shrink-0"
            >
              Services
            </a>
            <a
              href="#categories"
              className="hover:text-violet-900 transition-colors whitespace-nowrap shrink-0"
            >
              Categories
            </a>
            <a
              href="#how-it-works"
              className="hover:text-violet-900 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#providers"
              className="hover:text-violet-900 transition-colors whitespace-nowrap shrink-0"
            >
              Providers
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-violet-900 text-white text-xs sm:text-sm font-semibold hover:bg-violet-800 transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="bg-gradient-to-b from-[#F5F3FF] via-[#FAF8FF] to-white border-b border-violet-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-violet-900 mb-3">
                Dehradun Campus Discovery · Local Services. Student-Friendly. Simplified.
              </p>

              <h1
                className="font-display font-extrabold tracking-tight text-slate-950 leading-[1.08] mb-4"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                Find Trusted Services Near Your Campus.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-6">
                Affordable, reliable and convenient services for students. Compare laundry, tiffin,
                printing, salon, and repair providers across Prem Nagar, Clement Town, Bidholi, and
                Rajpur Road.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="bg-white border border-violet-200 rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-xs mb-5"
              >
                <div className="flex items-center gap-2.5 px-3 flex-1 min-w-0">
                  <Search className="w-4 h-4 text-violet-700 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search laundry, tiffin, laptop repair, printing..."
                    aria-label="Search local services"
                    className="w-full py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-violet-900 text-white text-sm font-semibold hover:bg-violet-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Services
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-violet-100 text-violet-950 text-sm font-semibold hover:bg-violet-200 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  Create Student / Provider Account
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-violet-200 bg-white text-slate-800 text-sm font-semibold hover:bg-violet-50 transition-colors whitespace-nowrap"
                >
                  Sign In
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-3xl overflow-hidden border border-violet-200 bg-violet-100 min-h-[280px] lg:min-h-[420px]">
                <img
                  src={HERO_IMAGE}
                  alt="Students walking along a local service street in Dehradun with Himalayan foothills behind"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent text-white">
                  <p className="text-xs font-medium text-violet-200 mb-1">
                    Active across Dehradun student belts
                  </p>
                  <p className="text-sm font-semibold">
                    UPES Bidholi · Graphic Era Clement Town · Prem Nagar · Karanpur · Rajpur Road
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
              Essential Student Categories
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Every daily hostel and apartment service organized in one place.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExplore()}
            className="text-sm font-semibold text-violet-900 hover:text-violet-700 inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
          >
            Browse all 12 categories
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.slice(0, 12).map((cat) => (
            <button
              key={cat.categoryId}
              type="button"
              onClick={() => onExplore('', cat.name)}
              className="group text-left bg-[#FAF8FF] hover:bg-violet-50 border border-violet-100 hover:border-violet-300 rounded-2xl p-4 transition-all flex flex-col justify-between min-h-[112px]"
            >
              <div className="w-9 h-9 rounded-xl bg-white border border-violet-100 text-violet-900 flex items-center justify-center mb-3 group-hover:bg-violet-900 group-hover:text-white transition-colors">
                <CategoryIcon iconName={cat.iconName} className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 leading-snug">
                  {cat.name}
                </h3>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Services */}
      <section
        id="popular-services"
        className="bg-[#FAF8FF] border-y border-violet-100 py-12 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                Popular Services in Dehradun
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Student-friendly rates with transparent pricing and direct provider settlement.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onExplore()}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-violet-900 text-white text-sm font-semibold hover:bg-violet-800 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              View All Services
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularServices.map((srv) => (
              <ServiceCard
                key={srv.serviceId}
                service={srv}
                isFavorited={false}
                onViewDetails={onSelectService}
                onBookNow={onSelectService}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How Rajpriya Works & Why Students Choose Rajpriya */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight mb-3">
              How Rajpriya Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mb-6">
              Built for busy semester schedules—no middleman markups or endless phone calls.
            </p>

            <div className="divide-y divide-violet-100 border-t border-b border-violet-100">
              <div className="py-5">
                <h3 className="font-display text-base font-bold text-violet-950 mb-1">
                  01. Discover Near Your Hostel or PG
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Filter local providers across Bidholi, Clement Town, Prem Nagar, Karanpur, and
                  Rajpur Road by category, price, and availability.
                </p>
              </div>
              <div className="py-5">
                <h3 className="font-display text-base font-bold text-violet-950 mb-1">
                  02. Compare Clear Student Pricing
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Inspect per-kg laundry rates, per-meal tiffin prices, available time slots, and
                  real student reviews before booking.
                </p>
              </div>
              <div className="py-5">
                <h3 className="font-display text-base font-bold text-violet-950 mb-1">
                  03. Book & Settle Directly With Provider
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Submit your preferred date and hostel gate address. Pay directly to the service
                  provider upon service completion with zero platform surcharges.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-violet-950 text-white rounded-3xl p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-3">
                Why Students Choose Rajpriya
              </h2>
              <p className="text-sm text-violet-200 mb-7">
                Designed specifically for students living away from home in Dehradun.
              </p>

              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Wallet className="w-5 h-5 text-violet-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Zero Gateway Fees</p>
                    <p className="text-xs text-violet-200/90 mt-0.5">
                      Arrange payment directly with the local provider via cash or UPI after
                      service delivery.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-violet-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Hyperlocal Campus Zones</p>
                    <p className="text-xs text-violet-200/90 mt-0.5">
                      Covering {DEHRADUN_AREAS.slice(0, 6).join(', ')}, and nearby student hubs.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-violet-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Honest Verification Labels</p>
                    <p className="text-xs text-violet-200/90 mt-0.5">
                      Genuinely verified businesses carry an admin-approved Verified mark, while
                      example listings are clearly marked as Demo Examples.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-violet-800 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-violet-200">
                Are you a local business serving students in Dehradun?
              </span>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="px-4 py-2 rounded-xl bg-white text-violet-950 text-xs font-bold hover:bg-violet-100 transition-colors whitespace-nowrap"
              >
                Register as Provider
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Providers */}
      <section id="providers" className="bg-[#FAF8FF] border-t border-violet-100 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
              Featured Service Providers
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Local shops and campus vendors serving Dehradun hostels and student apartments.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredProviders.map((p) => (
              <div
                key={p.serviceId}
                className="bg-white border border-violet-100 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-violet-900">{p.category}</span>
                    {p.isVerifiedProvider ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Demo Listing</span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 mb-1">
                    {p.providerName}
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">{p.location}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectService(p)}
                  className="text-xs font-semibold text-violet-900 hover:text-violet-700 inline-flex items-center gap-1"
                >
                  View service & slots
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-violet-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <BrandMark className="w-8 h-8" />
            <div>
              <p className="font-display font-bold text-slate-950 text-sm">Rajpriya</p>
              <p className="text-xs text-slate-500">
                Local Services. Student-Friendly. Simplified. · Dehradun, Uttarakhand
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
            <button
              type="button"
              onClick={() => onExplore()}
              className="hover:text-violet-900 transition-colors"
            >
              Explore Services
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="hover:text-violet-900 transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="hover:text-violet-900 transition-colors"
            >
              Sign Up
            </button>
            <span className="text-slate-400">
              Payment directly to service provider · MBA Venture Prototype
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
