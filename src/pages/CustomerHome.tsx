import React, { useState } from 'react';
import { ArrowRight, CalendarCheck, MapPin, Search } from 'lucide-react';
import { ServiceCard } from '../components/ServiceCard';
import { CategoryIcon } from '../components/ServiceVisual';
import { Booking, Review, ServiceCategory, ServiceListing, UserProfile } from '../types';

interface CustomerHomeProps {
  profile: UserProfile;
  categories: ServiceCategory[];
  services: ServiceListing[];
  bookings: Booking[];
  reviews: Review[];
  favoriteIds: Set<string>;
  onToggleFavorite: (serviceId: string) => void;
  onExplore: (query?: string, categoryName?: string) => void;
  onSelectService: (service: ServiceListing) => void;
  onOpenBookings: () => void;
}

export function CustomerHome({
  profile,
  categories,
  services,
  bookings,
  reviews,
  favoriteIds,
  onToggleFavorite,
  onExplore,
  onSelectService,
  onOpenBookings,
}: CustomerHomeProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onExplore(searchTerm.trim());
  };

  const getRating = (serviceId: string) => {
    const matched = reviews.filter((r) => r.serviceId === serviceId);
    if (matched.length === 0) return { avg: 0, count: 0 };
    const sum = matched.reduce((acc, r) => acc + r.rating, 0);
    return { avg: sum / matched.length, count: matched.length };
  };

  const activeBookingsCount = bookings.filter(
    (b) => b.status === 'pending' || b.status === 'confirmed'
  ).length;

  const userArea = (profile.area || '').toLowerCase();
  const recommended = services
    .filter((s) => (userArea ? s.location.toLowerCase().includes(userArea) : true))
    .slice(0, 3);
  const featured = services.slice(0, 3);
  const popular = services.slice(3, 6);
  const recentlyAdded = [...services].reverse().slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Greeting & Search Header */}
      <section className="bg-white border border-violet-100 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-900 mb-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>{profile.area || 'Dehradun'}</span>
              {profile.college && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{profile.college}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
              Hello, {profile.name.split(' ')[0]}!
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Find student-friendly services near your hostel or apartment today.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenBookings}
            className="self-start lg:self-auto min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#F5F3FF] border border-violet-200 hover:bg-violet-100 transition-colors flex items-center gap-3 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-900 text-white flex items-center justify-center shrink-0">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-violet-950">My Bookings</p>
              <p className="text-[11px] text-slate-600 tabular-nums">
                {activeBookingsCount} active · {bookings.length} total
              </p>
            </div>
          </button>
        </div>

        <form
          onSubmit={handleSearch}
          className="mt-5 bg-[#FAF8FF] border border-violet-200 rounded-2xl p-1.5 flex flex-col sm:flex-row gap-2"
        >
          <div className="flex items-center gap-2.5 px-3 flex-1">
            <Search className="w-4 h-4 text-violet-800 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search services, areas (Bidholi, Clement Town, Prem Nagar)..."
              aria-label="Search services"
              className="w-full py-2 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-xl bg-violet-900 text-white text-xs sm:text-sm font-semibold hover:bg-violet-800 transition-colors whitespace-nowrap"
          >
            Search Services
          </button>
        </form>
      </section>

      {/* Promotional Student Banner */}
      <section className="bg-violet-950 text-white rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-violet-200 mb-1">
            Dehradun Semester Essentials
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight">
            Zero Convenience Fee on Direct Local Bookings
          </h2>
          <p className="text-xs sm:text-sm text-violet-200/90 mt-1 max-w-2xl">
            Book laundry pickups, exam printing, or PG repairs in seconds and settle directly with
            the service provider.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onExplore()}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-violet-950 text-xs font-bold hover:bg-violet-100 transition-colors whitespace-nowrap shrink-0"
        >
          Browse Catalogue
        </button>
      </section>

      {/* 12 Service Categories */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-950">
            Service Categories
          </h2>
          <button
            type="button"
            onClick={() => onExplore()}
            className="text-xs font-semibold text-violet-900 hover:underline inline-flex items-center gap-1"
          >
            All services
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {categories
            .filter((c) => c.active)
            .map((cat) => (
              <button
                key={cat.categoryId}
                type="button"
                onClick={() => onExplore('', cat.name)}
                className="group bg-white border border-violet-100 hover:border-violet-300 rounded-2xl overflow-hidden text-left transition-all flex flex-col"
              >
                {cat.image ? (
                  <div className="h-20 w-full bg-violet-50 overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="h-20 w-full bg-gradient-to-br from-violet-100 via-[#F5F3FF] to-white flex items-center justify-center text-violet-900">
                    <CategoryIcon iconName={cat.iconName} className="w-6 h-6" />
                  </div>
                )}
                <div className="p-3 flex items-center gap-2">
                  <CategoryIcon iconName={cat.iconName} className="w-3.5 h-3.5 text-violet-800 shrink-0" />
                  <span className="text-xs font-bold text-slate-900 truncate">{cat.name}</span>
                </div>
              </button>
            ))}
        </div>
      </section>

      {/* Recommended Near You */}
      {recommended.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-950">
                Recommended Near {profile.area || 'You'}
              </h2>
              <p className="text-xs text-slate-500">Matched to your Dehradun campus zone</p>
            </div>
            <button
              type="button"
              onClick={() => onExplore()}
              className="text-xs font-semibold text-violet-900 hover:underline"
            >
              See all
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recommended.map((srv) => (
              <ServiceCard
                key={srv.serviceId}
                service={srv}
                isFavorited={favoriteIds.has(srv.serviceId)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onSelectService}
                onBookNow={onSelectService}
                computedRating={getRating(srv.serviceId)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Featured & Popular Services */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-950">
            Featured & Popular Services
          </h2>
          <button
            type="button"
            onClick={() => onExplore()}
            className="text-xs font-semibold text-violet-900 hover:underline"
          >
            Explore all ({services.length})
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(popular.length > 0 ? [...featured, ...popular] : featured).slice(0, 6).map((srv) => (
            <ServiceCard
              key={srv.serviceId}
              service={srv}
              isFavorited={favoriteIds.has(srv.serviceId)}
              onToggleFavorite={onToggleFavorite}
              onViewDetails={onSelectService}
              onBookNow={onSelectService}
              computedRating={getRating(srv.serviceId)}
            />
          ))}
        </div>
      </section>

      {/* Recently Added */}
      {recentlyAdded.length > 0 && (
        <section>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-950 mb-4">
            Recently Added Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentlyAdded.map((srv) => (
              <ServiceCard
                key={`recent_${srv.serviceId}`}
                service={srv}
                isFavorited={favoriteIds.has(srv.serviceId)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onSelectService}
                onBookNow={onSelectService}
                computedRating={getRating(srv.serviceId)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
