import React from 'react';
import { Heart, MapPin, ShieldCheck, Star } from 'lucide-react';
import { PRICING_SUFFIX } from '../data/demoData';
import { ServiceListing } from '../types';
import { ServiceVisual } from './ServiceVisual';

interface ServiceCardProps {
  service: ServiceListing;
  isFavorited: boolean;
  onToggleFavorite?: (serviceId: string) => void;
  onViewDetails: (service: ServiceListing) => void;
  onBookNow: (service: ServiceListing) => void;
  computedRating?: { avg: number; count: number };
}

export function ServiceCard({
  service,
  isFavorited,
  onToggleFavorite,
  onViewDetails,
  onBookNow,
  computedRating,
}: ServiceCardProps) {
  const avg = computedRating ? computedRating.avg : service.ratingAvg;
  const count = computedRating ? computedRating.count : service.ratingCount;

  return (
    <article className="group bg-white border border-violet-100 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:border-violet-300 hover:shadow-sm">
      <div className="relative">
        <button
          type="button"
          onClick={() => onViewDetails(service)}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-violet-700"
        >
          <ServiceVisual
            src={service.images?.[0]}
            alt={service.title}
            category={service.category}
            className="w-full h-44"
          />
        </button>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(service.serviceId);
            }}
            aria-label={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
            className="absolute top-3 right-3 min-h-[40px] min-w-[40px] rounded-xl bg-white/95 backdrop-blur-xs border border-violet-100 flex items-center justify-center text-slate-700 hover:text-violet-900 transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${isFavorited ? 'fill-violet-700 text-violet-700' : ''}`}
            />
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        {/* Zero-pill clean unboxed metadata */}
        <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-xs text-slate-500 mb-1.5">
          <span className="font-medium text-violet-900">{service.category}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
            <span className="truncate max-w-[140px]">{service.location}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(service)}
          className="text-left font-display text-base font-bold text-slate-900 hover:text-violet-900 transition-colors line-clamp-2 mb-1"
        >
          {service.title}
        </button>

        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-2">
          <span className="truncate">{service.providerName}</span>
          {service.isVerifiedProvider ? (
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified
            </span>
          ) : service.isDemo ? (
            <span className="text-slate-400 shrink-0">· Demo Example</span>
          ) : null}
        </div>

        <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">
          {service.description}
        </p>

        <div className="pt-3 border-t border-violet-100 flex items-center justify-between gap-3 mb-3">
          <div>
            <span className="font-mono tabular-nums text-lg font-bold text-violet-950">
              ₹{service.price}
            </span>
            <span className="text-xs text-slate-500 ml-0.5">
              {PRICING_SUFFIX[service.pricingType] || ''}
            </span>
          </div>

          <div className="text-right text-xs">
            {count > 0 ? (
              <span className="inline-flex items-center gap-1 font-medium text-slate-800 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {avg.toFixed(1)} ({count})
              </span>
            ) : (
              <span
                className={
                  service.isAvailable ? 'text-emerald-700 font-medium' : 'text-slate-400 font-medium'
                }
              >
                {service.isAvailable ? 'Available' : 'Currently Busy'}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(service)}
            className="min-h-[40px] px-3 py-2 rounded-xl border border-violet-200 bg-[#FAF8FF] text-violet-950 text-xs font-semibold hover:bg-violet-100 transition-colors whitespace-nowrap"
          >
            View Details
          </button>
          <button
            type="button"
            onClick={() => onBookNow(service)}
            disabled={!service.isAvailable}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            Book Now
          </button>
        </div>
      </div>
    </article>
  );
}
