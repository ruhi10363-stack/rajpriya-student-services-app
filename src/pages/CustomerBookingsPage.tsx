import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Loader2, MapPin, XCircle } from 'lucide-react';
import { ServiceVisual } from '../components/ServiceVisual';
import { updateBookingStatusWithNotification } from '../services/firestoreService';
import { Booking, BookingStatus } from '../types';

interface CustomerBookingsPageProps {
  bookings: Booking[];
  currentUserId: string;
  onExplore: () => void;
}

type BookingTab = 'upcoming' | 'pending' | 'confirmed' | 'completed' | 'cancelled';

const STATUS_LABELS: Record<BookingStatus, { label: string; colorClass: string }> = {
  pending: { label: 'Pending Confirmation', colorClass: 'text-amber-700' },
  confirmed: { label: 'Confirmed', colorClass: 'text-emerald-700' },
  completed: { label: 'Completed', colorClass: 'text-violet-900' },
  cancelled: { label: 'Cancelled', colorClass: 'text-slate-500' },
  rejected: { label: 'Declined by Provider', colorClass: 'text-rose-700' },
};

export function CustomerBookingsPage({
  bookings,
  currentUserId,
  onExplore,
}: CustomerBookingsPageProps) {
  const [tab, setTab] = useState<BookingTab>('upcoming');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelBooking, setConfirmCancelBooking] = useState<Booking | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const aMs = (a.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
      const bMs = (b.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
  }, [bookings]);

  const filtered = useMemo(() => {
    if (tab === 'upcoming') {
      return sortedBookings.filter((b) => b.status === 'pending' || b.status === 'confirmed');
    }
    if (tab === 'cancelled') {
      return sortedBookings.filter((b) => b.status === 'cancelled' || b.status === 'rejected');
    }
    return sortedBookings.filter((b) => b.status === tab);
  }, [sortedBookings, tab]);

  const handleCancelConfirm = async () => {
    if (!confirmCancelBooking) return;
    setErrorMsg(null);
    setCancellingId(confirmCancelBooking.bookingId);
    try {
      await updateBookingStatusWithNotification(confirmCancelBooking, 'cancelled', currentUserId);
      setConfirmCancelBooking(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const tabs: { id: BookingTab; label: string; count: number }[] = [
    {
      id: 'upcoming',
      label: 'Upcoming',
      count: bookings.filter((b) => b.status === 'pending' || b.status === 'confirmed').length,
    },
    {
      id: 'pending',
      label: 'Pending',
      count: bookings.filter((b) => b.status === 'pending').length,
    },
    {
      id: 'confirmed',
      label: 'Confirmed',
      count: bookings.filter((b) => b.status === 'confirmed').length,
    },
    {
      id: 'completed',
      label: 'Completed',
      count: bookings.filter((b) => b.status === 'completed').length,
    },
    {
      id: 'cancelled',
      label: 'Cancelled',
      count: bookings.filter((b) => b.status === 'cancelled' || b.status === 'rejected').length,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
          My Bookings
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Track active service requests, schedules, and booking history.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Segmented Tab Filter */}
      <div className="flex items-center gap-1.5 p-1 bg-violet-100/70 rounded-xl overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              tab === t.id
                ? 'bg-white text-violet-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-violet-100 rounded-3xl p-12 text-center">
          <p className="font-display text-lg font-bold text-slate-900 mb-1">
            No {tab} bookings
          </p>
          <p className="text-sm text-slate-500 mb-5">
            Explore nearby Dehradun services to schedule your next laundry, tiffin, or repair slot.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="px-5 py-2.5 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 transition-colors"
          >
            Explore Services
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const statusMeta = STATUS_LABELS[b.status];
            const canCancel = b.status === 'pending' || b.status === 'confirmed';
            return (
              <article
                key={b.bookingId}
                className="bg-white border border-violet-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
              >
                <div className="w-full sm:w-36 h-32 sm:h-28 rounded-xl overflow-hidden shrink-0">
                  <ServiceVisual
                    src={b.serviceImage}
                    alt={b.serviceName}
                    category={b.serviceName}
                    className="w-full h-full"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {b.bookingId}
                      </span>
                      <span className={`text-xs font-bold ${statusMeta.colorClass}`}>
                        {statusMeta.label}
                      </span>
                    </div>

                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-950 truncate">
                      {b.serviceName}
                    </h2>
                    <p className="text-xs text-slate-600 mb-2">Provider: {b.providerName}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-violet-700" />
                        {b.bookingDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-violet-700" />
                        {b.bookingTime}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-violet-700" />
                        {b.customerLocation}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-violet-100 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono tabular-nums text-base font-bold text-violet-950">
                        ₹{b.amount}
                      </span>
                      <span className="text-xs text-slate-500 ml-2">{b.paymentMethod}</span>
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelBooking(b)}
                        disabled={cancellingId === b.bookingId}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Custom Cancel Confirmation Modal */}
      {confirmCancelBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
          <div className="bg-white border border-violet-200 rounded-3xl max-w-md w-full p-6 shadow-xl">
            <h3 className="font-display text-lg font-bold text-slate-950 mb-2">
              Cancel this booking?
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              Are you sure you want to cancel{' '}
              <strong>{confirmCancelBooking.serviceName}</strong> scheduled for{' '}
              {confirmCancelBooking.bookingDate}?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmCancelBooking(null)}
                className="px-4 py-2 rounded-xl border border-violet-200 text-xs font-semibold text-slate-700 hover:bg-violet-50"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancellingId !== null}
                onClick={handleCancelConfirm}
                className="px-4 py-2 rounded-xl bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 inline-flex items-center gap-1.5"
              >
                {cancellingId && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
