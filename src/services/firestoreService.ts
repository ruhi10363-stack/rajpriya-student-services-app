import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_CATEGORIES, DEMO_SERVICES } from '../data/demoData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AppNotification,
  Booking,
  BookingStatus,
  Favorite,
  NotificationType,
  Review,
  ServiceCategory,
  ServiceListing,
  ServiceStatus,
  UserProfile,
} from '../types';

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

// --- Users ---
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfileDoc(
  uid: string,
  updates: Partial<Pick<UserProfile, 'name' | 'phone' | 'college' | 'area' | 'profileImage' | 'bio'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateUserVerification(uid: string, isVerified: boolean): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      isVerified,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeAllUsersAdmin(
  onData: (users: UserProfile[]) => void
): Unsubscribe {
  const path = 'users';
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as UserProfile));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

// --- Categories ---
export function subscribeCategories(
  onData: (categories: ServiceCategory[]) => void
): Unsubscribe {
  const path = 'categories';
  const q = query(collection(db, 'categories'), orderBy('sortOrder', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as ServiceCategory);
      onData(items.length > 0 ? items : DEFAULT_CATEGORIES);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function saveCategory(
  category: Omit<ServiceCategory, 'createdAt'>,
  isNew: boolean
): Promise<void> {
  const path = `categories/${category.categoryId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'categories', category.categoryId), {
        ...category,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'categories', category.categoryId), {
        name: category.name,
        slug: category.slug,
        description: category.description || '',
        iconName: category.iconName,
        image: category.image || '',
        active: category.active,
        sortOrder: category.sortOrder,
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCategoryDoc(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Services ---
export function subscribeApprovedServices(
  onData: (services: ServiceListing[]) => void
): Unsubscribe {
  const path = 'services';
  const q = query(collection(db, 'services'), where('status', '==', 'approved'));
  return onSnapshot(
    q,
    (snapshot) => {
      const firestoreServices = snapshot.docs.map((d) => d.data() as ServiceListing);
      // Merge Firestore approved services with unseeded demo services if none exist yet
      const firestoreIds = new Set(firestoreServices.map((s) => s.serviceId));
      const fallbackDemos = DEMO_SERVICES.filter((d) => !firestoreIds.has(d.serviceId));
      onData([...firestoreServices, ...fallbackDemos]);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeProviderServices(
  providerId: string,
  onData: (services: ServiceListing[]) => void
): Unsubscribe {
  const path = 'services';
  const q = query(collection(db, 'services'), where('providerId', '==', providerId));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as ServiceListing);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeAllServicesAdmin(
  onData: (services: ServiceListing[]) => void
): Unsubscribe {
  const path = 'services';
  const q = query(collection(db, 'services'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as ServiceListing));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function createServiceListing(
  input: Omit<
    ServiceListing,
    'serviceId' | 'status' | 'isDemo' | 'isVerifiedProvider' | 'ratingAvg' | 'ratingCount' | 'createdAt' | 'updatedAt'
  >
): Promise<string> {
  const serviceId = makeId('srv');
  const path = `services/${serviceId}`;
  try {
    await setDoc(doc(db, 'services', serviceId), {
      ...input,
      serviceId,
      providerPhone: input.providerPhone || '',
      images: input.images.slice(0, 6),
      status: 'pending',
      isDemo: false,
      isVerifiedProvider: false,
      ratingAvg: 0,
      ratingCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return serviceId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateServiceListing(
  serviceId: string,
  updates: Partial<
    Pick<
      ServiceListing,
      | 'title'
      | 'category'
      | 'description'
      | 'price'
      | 'pricingType'
      | 'images'
      | 'location'
      | 'availabilityDays'
      | 'timeSlots'
      | 'isAvailable'
      | 'status'
      | 'providerName'
      | 'providerPhone'
    >
  >
): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await updateDoc(doc(db, 'services', serviceId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminModerateService(
  service: ServiceListing,
  status: ServiceStatus,
  isVerifiedProvider: boolean,
  adminUid: string
): Promise<void> {
  const path = `services/${service.serviceId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'services', service.serviceId), {
      status,
      isVerifiedProvider,
      updatedAt: serverTimestamp(),
    });

    if (service.providerId && service.providerId !== 'demo_provider') {
      const notifId = makeId('ntf');
      const isApproved = status === 'approved';
      batch.set(doc(db, 'notifications', notifId), {
        notificationId: notifId,
        userId: service.providerId,
        actorId: adminUid,
        title: isApproved ? 'Service Listing Approved' : 'Service Listing Updated',
        message: isApproved
          ? `Your service "${service.title}" is now live for Dehradun students.`
          : `Your service "${service.title}" status was updated to ${status}.`,
        type: isApproved ? 'service_approved' : 'service_rejected',
        read: false,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteServiceListing(serviceId: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDemoCatalogueToFirestore(): Promise<{ categoriesCount: number; servicesCount: number }> {
  const path = 'services';
  try {
    const batch = writeBatch(db);
    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(
        doc(db, 'categories', cat.categoryId),
        {
          ...cat,
          description: cat.description || '',
          image: cat.image || '',
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
    for (const srv of DEMO_SERVICES) {
      batch.set(
        doc(db, 'services', srv.serviceId),
        {
          ...srv,
          providerPhone: srv.providerPhone || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
    await batch.commit();
    return { categoriesCount: DEFAULT_CATEGORIES.length, servicesCount: DEMO_SERVICES.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Bookings ---
export async function checkDuplicateBooking(
  customerId: string,
  serviceId: string,
  bookingDate: string,
  bookingTime: string
): Promise<boolean> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, 'bookings'),
      where('customerId', '==', customerId),
      where('serviceId', '==', serviceId)
    );
    const snap = await getDocs(q);
    return snap.docs.some((d) => {
      const b = d.data() as Booking;
      return (
        b.bookingDate === bookingDate &&
        b.bookingTime === bookingTime &&
        (b.status === 'pending' || b.status === 'confirmed')
      );
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBookingWithNotifications(input: {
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
}): Promise<string> {
  const bookingId = makeId('bkg');
  const path = `bookings/${bookingId}`;

  const isDuplicate = await checkDuplicateBooking(
    input.customerId,
    input.serviceId,
    input.bookingDate,
    input.bookingTime
  );
  if (isDuplicate) {
    throw new Error(
      'You already have an active booking for this service at the selected date and time slot.'
    );
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'bookings', bookingId), {
      ...input,
      bookingId,
      paymentMethod: 'Pay directly to service provider',
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Customer notification
    const custNotifId = makeId('ntf');
    batch.set(doc(db, 'notifications', custNotifId), {
      notificationId: custNotifId,
      userId: input.customerId,
      actorId: input.customerId,
      title: 'Booking Request Submitted',
      message: `Your booking for "${input.serviceName}" on ${input.bookingDate} (${input.bookingTime}) is pending confirmation.`,
      type: 'booking_submitted' as NotificationType,
      relatedBookingId: bookingId,
      read: false,
      createdAt: serverTimestamp(),
    });

    // Provider notification (when real provider)
    if (input.providerId && input.providerId !== 'demo_provider' && input.providerId !== input.customerId) {
      const provNotifId = makeId('ntf');
      batch.set(doc(db, 'notifications', provNotifId), {
        notificationId: provNotifId,
        userId: input.providerId,
        actorId: input.customerId,
        title: 'New Booking Request',
        message: `${input.customerName} requested "${input.serviceName}" for ${input.bookingDate} (${input.bookingTime}) at ${input.customerLocation}.`,
        type: 'booking_submitted' as NotificationType,
        relatedBookingId: bookingId,
        read: false,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return bookingId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBookingStatusWithNotification(
  booking: Booking,
  newStatus: BookingStatus,
  actorId: string
): Promise<void> {
  const path = `bookings/${booking.bookingId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'bookings', booking.bookingId), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });

    const notifMap: Record<
      Exclude<BookingStatus, 'pending'>,
      { title: string; message: string; type: NotificationType; recipient: string }
    > = {
      confirmed: {
        title: 'Booking Confirmed',
        message: `${booking.providerName} confirmed "${booking.serviceName}" for ${booking.bookingDate} (${booking.bookingTime}).`,
        type: 'booking_confirmed',
        recipient: booking.customerId,
      },
      rejected: {
        title: 'Booking Declined',
        message: `${booking.providerName} could not accept "${booking.serviceName}" for ${booking.bookingDate}. Please choose another slot.`,
        type: 'booking_rejected',
        recipient: booking.customerId,
      },
      completed: {
        title: 'Service Completed',
        message: `Your "${booking.serviceName}" booking is marked completed. Share a review to help fellow students!`,
        type: 'booking_completed',
        recipient: booking.customerId,
      },
      cancelled: {
        title: 'Booking Cancelled',
        message:
          actorId === booking.customerId
            ? `${booking.customerName} cancelled "${booking.serviceName}" (${booking.bookingDate}).`
            : `Your booking for "${booking.serviceName}" on ${booking.bookingDate} was cancelled.`,
        type: 'booking_cancelled',
        recipient:
          actorId === booking.customerId && booking.providerId !== 'demo_provider'
            ? booking.providerId
            : booking.customerId,
      },
    };

    if (newStatus !== 'pending') {
      const cfg = notifMap[newStatus];
      const notifId = makeId('ntf');
      batch.set(doc(db, 'notifications', notifId), {
        notificationId: notifId,
        userId: cfg.recipient,
        actorId,
        title: cfg.title,
        message: cfg.message,
        type: cfg.type,
        relatedBookingId: booking.bookingId,
        read: false,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeCustomerBookings(
  customerId: string,
  onData: (bookings: Booking[]) => void
): Unsubscribe {
  const path = 'bookings';
  const q = query(collection(db, 'bookings'), where('customerId', '==', customerId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as Booking));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeProviderBookings(
  providerId: string,
  onData: (bookings: Booking[]) => void
): Unsubscribe {
  const path = 'bookings';
  const q = query(collection(db, 'bookings'), where('providerId', '==', providerId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as Booking));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeAllBookingsAdmin(
  onData: (bookings: Booking[]) => void
): Unsubscribe {
  const path = 'bookings';
  const q = query(collection(db, 'bookings'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as Booking));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

// --- Reviews ---
export function subscribeAllReviews(onData: (reviews: Review[]) => void): Unsubscribe {
  const path = 'reviews';
  const q = query(collection(db, 'reviews'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as Review));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function createReviewDoc(input: Omit<Review, 'reviewId' | 'createdAt'>): Promise<string> {
  const reviewId = makeId('rev');
  const path = `reviews/${reviewId}`;
  try {
    await setDoc(doc(db, 'reviews', reviewId), {
      ...input,
      reviewId,
      createdAt: serverTimestamp(),
    });
    return reviewId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Favorites ---
export function subscribeUserFavorites(
  userId: string,
  onData: (favorites: Favorite[]) => void
): Unsubscribe {
  const path = 'favorites';
  const q = query(collection(db, 'favorites'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as Favorite));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function toggleFavoriteDoc(
  userId: string,
  serviceId: string,
  currentlyFavorited: boolean
): Promise<void> {
  const favoriteId = `${userId}_${serviceId}`;
  const path = `favorites/${favoriteId}`;
  try {
    if (currentlyFavorited) {
      await deleteDoc(doc(db, 'favorites', favoriteId));
    } else {
      await setDoc(doc(db, 'favorites', favoriteId), {
        favoriteId,
        userId,
        serviceId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      currentlyFavorited ? OperationType.DELETE : OperationType.CREATE,
      path
    );
  }
}

// --- Notifications ---
export function subscribeUserNotifications(
  userId: string,
  onData: (notifications: AppNotification[]) => void
): Unsubscribe {
  const path = 'notifications';
  const q = query(collection(db, 'notifications'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as AppNotification));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(notifications: AppNotification[]): Promise<void> {
  const unread = notifications.filter((n) => !n.read);
  if (unread.length === 0) return;
  const path = 'notifications';
  try {
    const batch = writeBatch(db);
    for (const n of unread) {
      batch.update(doc(db, 'notifications', n.notificationId), { read: true });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
