import React, { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { BrandMark } from './components/BrandMark';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DEFAULT_CATEGORIES, DEMO_SERVICES } from './data/demoData';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthPage } from './pages/AuthPage';
import { CustomerBookingsPage } from './pages/CustomerBookingsPage';
import { CustomerHome } from './pages/CustomerHome';
import { ExploreServicesPage } from './pages/ExploreServicesPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { LandingPage } from './pages/LandingPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProviderDashboard } from './pages/ProviderDashboard';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import {
  markAllNotificationsRead,
  markNotificationRead,
  subscribeAllBookingsAdmin,
  subscribeAllReviews,
  subscribeAllServicesAdmin,
  subscribeAllUsersAdmin,
  subscribeApprovedServices,
  subscribeCategories,
  subscribeCustomerBookings,
  subscribeProviderBookings,
  subscribeProviderServices,
  subscribeUserFavorites,
  subscribeUserNotifications,
  toggleFavoriteDoc,
} from './services/firestoreService';
import {
  AppNotification,
  AppRoute,
  Booking,
  Favorite,
  Review,
  ServiceCategory,
  ServiceListing,
  UserProfile,
} from './types';

function RajpriyaRouter() {
  const {
    firebaseUser,
    profile,
    loading,
    resendVerification,
    refreshUserState,
    refreshProfile,
    logout,
  } = useAuth();

  const [route, setRoute] = useState<AppRoute>('landing');
  const [authInitialMode, setAuthInitialMode] = useState<'signin' | 'signup'>('signin');
  const [selectedService, setSelectedService] = useState<ServiceListing | null>(null);
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreCategory, setExploreCategory] = useState('All');

  // Shared Firestore state
  const [categories, setCategories] = useState<ServiceCategory[]>(DEFAULT_CATEGORIES);
  const [approvedServices, setApprovedServices] = useState<ServiceListing[]>(DEMO_SERVICES);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Authenticated User State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [customerBookings, setCustomerBookings] = useState<Booking[]>([]);
  const [providerServices, setProviderServices] = useState<ServiceListing[]>([]);
  const [providerBookings, setProviderBookings] = useState<Booking[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [adminServices, setAdminServices] = useState<ServiceListing[]>([]);
  const [adminBookings, setAdminBookings] = useState<Booking[]>([]);

  // Public real-time subscriptions
  useEffect(() => {
    const unsubCats = subscribeCategories(setCategories);
    const unsubServices = subscribeApprovedServices(setApprovedServices);
    const unsubReviews = subscribeAllReviews(setReviews);
    return () => {
      unsubCats();
      unsubServices();
      unsubReviews();
    };
  }, []);

  // Role-scoped real-time subscriptions
  useEffect(() => {
    if (!profile) {
      setNotifications([]);
      setFavorites([]);
      setCustomerBookings([]);
      setProviderServices([]);
      setProviderBookings([]);
      setAdminUsers([]);
      setAdminServices([]);
      setAdminBookings([]);
      return;
    }

    const unsubs: (() => void)[] = [];
    unsubs.push(subscribeUserNotifications(profile.uid, setNotifications));

    if (profile.role === 'customer') {
      unsubs.push(subscribeCustomerBookings(profile.uid, setCustomerBookings));
      unsubs.push(subscribeUserFavorites(profile.uid, setFavorites));
    } else if (profile.role === 'provider') {
      unsubs.push(subscribeProviderServices(profile.uid, setProviderServices));
      unsubs.push(subscribeProviderBookings(profile.uid, setProviderBookings));
    } else if (profile.role === 'admin') {
      unsubs.push(subscribeAllUsersAdmin(setAdminUsers));
      unsubs.push(subscribeAllServicesAdmin(setAdminServices));
      unsubs.push(subscribeAllBookingsAdmin(setAdminBookings));
    }

    return () => {
      for (const u of unsubs) u();
    };
  }, [profile?.uid, profile?.role]);

  // Redirect into role workspace upon login or keep valid route
  useEffect(() => {
    if (loading) return;
    if (!profile) {
      if (
        route !== 'landing' &&
        route !== 'auth' &&
        route !== 'explore' &&
        route !== 'service-detail'
      ) {
        setRoute('landing');
      }
      return;
    }

    if (route === 'landing' || route === 'auth') {
      if (profile.role === 'admin') setRoute('admin-dashboard');
      else if (profile.role === 'provider') setRoute('provider-dashboard');
      else setRoute('home');
      return;
    }

    // Role route protection
    if (profile.role === 'customer' && (route.startsWith('provider-') || route.startsWith('admin-'))) {
      setRoute('home');
    } else if (profile.role === 'provider' && (!route.startsWith('provider-') && route !== 'profile')) {
      setRoute('provider-dashboard');
    } else if (profile.role === 'admin' && (!route.startsWith('admin-') && route !== 'profile')) {
      setRoute('admin-dashboard');
    }
  }, [profile, loading, route]);

  const favoriteIds = useMemo(
    () => new Set(favorites.map((f) => f.serviceId)),
    [favorites]
  );

  const handleToggleFavorite = async (serviceId: string) => {
    if (!profile) {
      setAuthInitialMode('signin');
      setRoute('auth');
      return;
    }
    await toggleFavoriteDoc(profile.uid, serviceId, favoriteIds.has(serviceId));
  };

  const handleExplore = (searchQuery = '', categoryName = 'All') => {
    setExploreQuery(searchQuery);
    setExploreCategory(categoryName);
    setRoute('explore');
  };

  const handleSelectService = (service: ServiceListing) => {
    setSelectedService(service);
    setRoute('service-detail');
  };

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthInitialMode(mode);
    setRoute('auth');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8FF] flex flex-col items-center justify-center p-6">
        <BrandMark className="w-12 h-12 mb-4" />
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-violet-950">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading Rajpriya...
        </div>
      </div>
    );
  }

  // Unauthenticated Public Routes
  if (!profile) {
    if (route === 'auth') {
      return <AuthPage initialMode={authInitialMode} onBack={() => setRoute('landing')} />;
    }
    if (route === 'explore') {
      return (
        <ExploreServicesPage
          services={approvedServices}
          categories={categories}
          reviews={reviews}
          favoriteIds={favoriteIds}
          onSelectService={handleSelectService}
          initialSearch={exploreQuery}
          initialCategory={exploreCategory}
          isPublicGuest={true}
          onBackPublic={() => setRoute('landing')}
          onOpenAuth={() => handleOpenAuth('signin')}
        />
      );
    }
    if (route === 'service-detail' && selectedService) {
      return (
        <div className="min-h-screen bg-[#FAF8FF]">
          <ServiceDetailPage
            service={selectedService}
            profile={null}
            reviews={reviews}
            customerBookings={[]}
            isFavorited={false}
            onBack={() => setRoute('explore')}
            onRequireAuth={() => handleOpenAuth('signin')}
            onViewBookings={() => handleOpenAuth('signin')}
          />
        </div>
      );
    }
    return (
      <LandingPage
        categories={categories}
        services={approvedServices}
        onExplore={handleExplore}
        onSelectService={handleSelectService}
        onOpenAuth={handleOpenAuth}
      />
    );
  }

  // Authenticated Role-Based AppShell
  return (
    <AppShell
      profile={profile}
      emailVerified={Boolean(firebaseUser?.emailVerified)}
      currentRoute={route}
      onNavigate={(nextRoute) => {
        if (nextRoute === 'explore') {
          setExploreQuery('');
          setExploreCategory('All');
        }
        setRoute(nextRoute);
      }}
      notifications={notifications}
      onMarkNotificationRead={markNotificationRead}
      onMarkAllNotificationsRead={() => markAllNotificationsRead(notifications)}
      onResendVerification={resendVerification}
      onRefreshVerification={refreshUserState}
      onLogout={async () => {
        await logout();
        setRoute('landing');
      }}
    >
      {profile.role === 'customer' && (
        <>
          {route === 'home' && (
            <CustomerHome
              profile={profile}
              categories={categories}
              services={approvedServices}
              bookings={customerBookings}
              reviews={reviews}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onExplore={handleExplore}
              onSelectService={handleSelectService}
              onOpenBookings={() => setRoute('bookings')}
            />
          )}

          {route === 'explore' && (
            <ExploreServicesPage
              services={approvedServices}
              categories={categories}
              reviews={reviews}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onSelectService={handleSelectService}
              initialSearch={exploreQuery}
              initialCategory={exploreCategory}
            />
          )}

          {route === 'service-detail' && selectedService && (
            <ServiceDetailPage
              service={selectedService}
              profile={profile}
              reviews={reviews}
              customerBookings={customerBookings}
              isFavorited={favoriteIds.has(selectedService.serviceId)}
              onToggleFavorite={handleToggleFavorite}
              onBack={() => setRoute('explore')}
              onRequireAuth={() => handleOpenAuth('signin')}
              onViewBookings={() => setRoute('bookings')}
            />
          )}

          {route === 'bookings' && (
            <CustomerBookingsPage
              bookings={customerBookings}
              currentUserId={profile.uid}
              onExplore={() => handleExplore()}
            />
          )}

          {route === 'favorites' && (
            <FavoritesPage
              services={approvedServices}
              reviews={reviews}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onSelectService={handleSelectService}
              onExplore={() => handleExplore()}
            />
          )}

          {route === 'profile' && (
            <ProfilePage
              profile={profile}
              emailVerified={Boolean(firebaseUser?.emailVerified)}
              onRefreshProfile={refreshProfile}
              onNavigate={setRoute}
              onLogout={async () => {
                await logout();
                setRoute('landing');
              }}
            />
          )}
        </>
      )}

      {profile.role === 'provider' && (
        <>
          {route === 'profile' ? (
            <ProfilePage
              profile={profile}
              emailVerified={Boolean(firebaseUser?.emailVerified)}
              onRefreshProfile={refreshProfile}
              onNavigate={setRoute}
              onLogout={async () => {
                await logout();
                setRoute('landing');
              }}
            />
          ) : (
            <ProviderDashboard
              route={route}
              profile={profile}
              categories={categories}
              services={providerServices}
              bookings={providerBookings}
              onNavigate={setRoute}
            />
          )}
        </>
      )}

      {profile.role === 'admin' && (
        <>
          {route === 'profile' ? (
            <ProfilePage
              profile={profile}
              emailVerified={Boolean(firebaseUser?.emailVerified)}
              onRefreshProfile={refreshProfile}
              onNavigate={setRoute}
              onLogout={async () => {
                await logout();
                setRoute('landing');
              }}
            />
          ) : (
            <AdminDashboard
              route={route}
              adminProfile={profile}
              users={adminUsers}
              services={adminServices}
              bookings={adminBookings}
              categories={categories}
              onNavigate={setRoute}
            />
          )}
        </>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RajpriyaRouter />
      </AuthProvider>
    </ErrorBoundary>
  );
}
