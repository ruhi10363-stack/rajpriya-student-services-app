import React, { useState } from 'react';
import {
  Home,
  Laptop,
  Layers,
  Printer,
  Scissors,
  Shirt,
  ShoppingBag,
  Sparkles,
  Truck,
  UtensilsCrossed,
  Wrench,
  Zap,
} from 'lucide-react';

export function CategoryIcon({
  iconName,
  className = 'w-5 h-5',
}: {
  iconName?: string;
  className?: string;
}) {
  switch (iconName) {
    case 'Shirt':
      return <Shirt className={className} />;
    case 'Scissors':
      return <Scissors className={className} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Wrench':
      return <Wrench className={className} />;
    case 'Laptop':
      return <Laptop className={className} />;
    case 'Printer':
      return <Printer className={className} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'Truck':
      return <Truck className={className} />;
    default:
      return <Layers className={className} />;
  }
}

export function categoryToIconName(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('laundry')) return 'Shirt';
  if (lower.includes('salon') || lower.includes('beauty')) return 'Scissors';
  if (lower.includes('food') || lower.includes('tiffin')) return 'UtensilsCrossed';
  if (lower.includes('clean')) return 'Sparkles';
  if (lower.includes('electric')) return 'Zap';
  if (lower.includes('plumb')) return 'Wrench';
  if (lower.includes('mobile') || lower.includes('laptop') || lower.includes('repair')) return 'Laptop';
  if (lower.includes('print') || lower.includes('photo')) return 'Printer';
  if (lower.includes('grocery') || lower.includes('essential')) return 'ShoppingBag';
  if (lower.includes('home')) return 'Home';
  if (lower.includes('moving') || lower.includes('transport')) return 'Truck';
  return 'Layers';
}

export function ServiceVisual({
  src,
  alt,
  category,
  className = 'w-full h-48',
}: {
  src?: string;
  alt: string;
  category: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const iconName = categoryToIconName(category);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-violet-50 ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 flex flex-col items-center justify-center p-5 text-center ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        viewBox="0 0 200 140"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="170" cy="24" r="46" stroke="#7C3AED" strokeWidth="1" />
        <circle cx="28" cy="122" r="34" stroke="#6D28D9" strokeWidth="1" />
      </svg>
      <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/90 border border-violet-200 text-violet-900 flex items-center justify-center shadow-xs mb-2">
        <CategoryIcon iconName={iconName} className="w-6 h-6" />
      </div>
      <span className="relative z-10 text-xs font-medium text-violet-950/80 line-clamp-1">
        {category}
      </span>
    </div>
  );
}
