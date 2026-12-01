import React from 'react';
import { Heart } from 'lucide-react';
import { ServiceCard } from '../components/ServiceCard';
import { Review, ServiceListing } from '../types';

interface FavoritesPageProps {
  services: ServiceListing[];
  reviews: Review[];
  favoriteIds: Set<string>;
  onToggleFavorite: (serviceId: string) => void;
  onSelectService: (service: ServiceListing) => void;
  onExplore: () => void;
}

export function FavoritesPage({
  services,
  reviews,
  favoriteIds,
  onToggleFavorite,
  onSelectService,
  onExplore,
}: FavoritesPageProps) {
  const favoritedServices = services.filter((s) => favoriteIds.has(s.serviceId));

  const getRating = (serviceId: string) => {
    const matched = reviews.filter((r) => r.serviceId === serviceId);
    if (matched.length === 0) return { avg: 0, count: 0 };
    const sum = matched.reduce((acc, r) => acc + r.rating, 0);
    return { avg: sum / matched.length, count: matched.length };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
          Saved Favorites
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Quick access to the local services you rely on every week.
        </p>
      </div>

      {favoritedServices.length === 0 ? (
        <div className="bg-white border border-violet-100 rounded-3xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-900 flex items-center justify-center mx-auto mb-3">
            <Heart className="w-5 h-5" />
          </div>
          <p className="font-display text-lg font-bold text-slate-900 mb-1">
            No favorite services saved yet
          </p>
          <p className="text-sm text-slate-500 mb-5">
            Tap the heart icon on any service card to save it here for quick re-booking.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="px-5 py-2.5 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 transition-colors"
          >
            Discover Services
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {favoritedServices.map((srv) => (
            <ServiceCard
              key={srv.serviceId}
              service={srv}
              isFavorited={true}
              onToggleFavorite={onToggleFavorite}
              onViewDetails={onSelectService}
              onBookNow={onSelectService}
              computedRating={getRating(srv.serviceId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
