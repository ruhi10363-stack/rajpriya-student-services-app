export type UserRole = 'customer' | 'provider' | 'admin';

export type PricingType =
  | 'fixed'
  | 'per_hour'
  | 'per_kg'
  | 'per_meal'
  | 'per_page'
  | 'starting_at';

export type ServiceStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'unpublished'
  | 'disabled';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type NotificationType =
  | 'booking_submitted'
  | 'booking_confirmed'
  | 'booking_rejected'
  | 'booking_cancelled'
  | 'booking_completed'
  | 'service_approved'
  | 'service_rejected'
  | 'system';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  college?: string;
  area?: string;
  role: UserRole;
  profileImage?: string;
  bio?: string;
  isVerified: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface ServiceCategory {
  categoryId: string;
  name: string;
  slug: string;
  description?: string;
  iconName: string;
  image?: string;
  active: boolean;
  sortOrder: number;
  createdAt?: unknown;
}

export interface ServiceListing {
  serviceId: string;
  providerId: string;
  providerName: string;
  providerPhone?: string;
  title: string;
  category: string;
  description: string;
  price: number;
  pricingType: PricingType;
  images: string[];
  location: string;
  availabilityDays: string[];
  timeSlots: string[];
  isAvailable: boolean;
  status: ServiceStatus;
  isDemo: boolean;
  isVerifiedProvider: boolean;
  ratingAvg: number;
  ratingCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Booking {
  bookingId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  providerId: string;
  providerName: string;
  serviceId: string;
  serviceName: string;
  serviceImage: string;
  bookingDate: string;
  bookingTime: string;
  customerLocation: string;
  instructions: string;
  amount: number;
  paymentMethod: string;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  reviewId: string;
  customerId: string;
  customerName: string;
  providerId: string;
  serviceId: string;
  bookingId: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
}

export interface Favorite {
  favoriteId: string;
  userId: string;
  serviceId: string;
  createdAt?: unknown;
}

export interface AppNotification {
  notificationId: string;
  userId: string;
  actorId: string;
  title: string;
  message: string;
  type: NotificationType;
  relatedBookingId?: string;
  read: boolean;
  createdAt?: unknown;
}

export type AppRoute =
  | 'landing'
  | 'auth'
  | 'home'
  | 'explore'
  | 'service-detail'
  | 'bookings'
  | 'favorites'
  | 'profile'
  | 'provider-dashboard'
  | 'provider-services'
  | 'provider-add'
  | 'provider-bookings'
  | 'admin-dashboard'
  | 'admin-users'
  | 'admin-providers'
  | 'admin-services'
  | 'admin-bookings'
  | 'admin-categories';
