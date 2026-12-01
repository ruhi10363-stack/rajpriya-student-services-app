import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, SlidersHorizontal } from 'lucide-react';
import { ServiceCard } from '../components/ServiceCard';
import { DEHRADUN_AREAS } from '../data/demoData';
import { Review, ServiceCategory, ServiceListing } from '../types';

interface ExploreServicesPageProps {
  services: ServiceListing[];
  categories: ServiceCategory[];
  reviews: Review[];
  favoriteIds: Set<string>;
  onToggleFavorite?: (serviceId: string) => void;
  onSelectService: (service: ServiceListing) => void;
  initialSearch?: string;
  initialCategory?: string;
  isPublicGuest?: boolean;
  onBackPublic?: () => void;
  onOpenAuth?: () => void;
}

export function ExploreServicesPage({
  services,
  categories,
  reviews,
  favoriteIds,
  onToggleFavorite,
  onSelectService,
  initialSearch = '',
  initialCategory = 'All',
  isPublicGuest = false,
  onBackPublic,
  onOpenAuth,
}: ExploreServicesPageProps) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All');
  const [selectedArea, setSelectedArea] = useState('All');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'rating_desc'>(
    'default'
  );

  const ratingMap = useMemo(() => {
    const map = new Map<string, { avg: number; count: number }>();
    for (const r of reviews) {
      const curr = map.get(r.serviceId) || { avg: 0, count: 0 };
      const total = curr.avg * curr.count + r.rating;
      const nextCount = curr.count + 1;
      map.set(r.serviceId, { avg: total / nextCount, count: nextCount });
    }
    return map;
  }, [reviews]);

  const hasAnyReviews = reviews.length > 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = services.filter((srv) => {
      if (selectedCategory !== 'All' && srv.category !== selectedCategory) return false;
      if (
        selectedArea !== 'All' &&
        !srv.location.toLowerCase().includes(selectedArea.toLowerCase())
      ) {
        return false;
      }
      if (availableOnly && !srv.isAvailable) return false;
      if (q) {
        const haystack = `${srv.title} ${srv.providerName} ${srv.category} ${srv.location} ${srv.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating_desc') {
      return [...list].sort((a, b) => {
        const ra = ratingMap.get(a.serviceId)?.avg ?? 0;
        const rb = ratingMap.get(b.serviceId)?.avg ?? 0;
        return rb - ra;
      });
    }
    return list;
  }, [services, search, selectedCategory, selectedArea, availableOnly, sortBy, ratingMap]);

  return (
    <div className={isPublicGuest ? 'min-h-screen bg-[#FAF8FF]' : ''}>
      {isPublicGuest && (
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-violet-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackPublic}
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-950 hover:text-violet-700"
            >
              <ArrowLeft className="w-4 h-4" />
              Rajpriya Home
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 transition-colors"
            >
              Sign In to Book
            </button>
          </div>
        </header>
      )}

      <div className={isPublicGuest ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8' : ''}>
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Explore Local Services
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse verified providers and Dehradun campus demo listings.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white border border-violet-100 rounded-2xl p-4 mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search service, provider, or campus area..."
                aria-label="Search listings"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                aria-label="Filter by area"
                className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
              >
                <option value="All">All Dehradun Areas</option>
                {DEHRADUN_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc' | 'rating_desc')
                }
                aria-label="Sort services"
                className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
              >
                <option value="default">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                {hasAnyReviews && <option value="rating_desc">Rating: Highest</option>}
              </select>
            </div>

            <div className="md:col-span-2 flex items-center">
              <label className="w-full min-h-[42px] px-3 rounded-xl border border-violet-200 flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer hover:bg-violet-50">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="rounded border-violet-300 text-violet-900 focus:ring-violet-700"
                />
                Available Now
              </label>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <SlidersHorizontal className="w-4 h-4 text-violet-700 shrink-0 mr-1" />
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'All'
                  ? 'bg-violet-900 text-white'
                  : 'bg-violet-50 text-slate-700 hover:bg-violet-100'
              }`}
            >
              All ({services.length})
            </button>
            {categories
              .filter((c) => c.active)
              .map((cat) => (
                <button
                  key={cat.categoryId}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat.name
                      ? 'bg-violet-900 text-white'
                      : 'bg-violet-50 text-slate-700 hover:bg-violet-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
          </div>
        </div>

        {/* Results */}
        <div className="mb-4 text-xs text-slate-500 tabular-nums">
          Showing {filtered.length} service{filtered.length === 1 ? '' : 's'}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-violet-100 rounded-3xl p-12 text-center">
            <p className="font-display text-lg font-bold text-slate-900 mb-1">
              No matching services found
            </p>
            <p className="text-sm text-slate-500 mb-5">
              Try clearing a category filter or searching another Dehradun campus area.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedArea('All');
                setAvailableOnly(false);
              }}
              className="px-4 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((srv) => (
              <ServiceCard
                key={srv.serviceId}
                service={srv}
                isFavorited={favoriteIds.has(srv.serviceId)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onSelectService}
                onBookNow={onSelectService}
                computedRating={ratingMap.get(srv.serviceId)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
