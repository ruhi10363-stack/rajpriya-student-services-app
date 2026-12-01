import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Heart,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import { ServiceVisual } from '../components/ServiceVisual';
import { PRICING_SUFFIX, PRICING_TYPE_LABELS } from '../data/demoData';
import { createBookingWithNotifications, createReviewDoc } from '../services/firestoreService';
import { Booking, Review, ServiceListing, UserProfile } from '../types';

interface ServiceDetailPageProps {
  service: ServiceListing;
  profile: UserProfile | null;
  reviews: Review[];
  customerBookings: Booking[];
  isFavorited: boolean;
  onToggleFavorite?: (serviceId: string) => void;
  onBack: () => void;
  onRequireAuth: () => void;
  onViewBookings: () => void;
}

export function ServiceDetailPage({
  service,
  profile,
  reviews,
  customerBookings,
  isFavorited,
  onToggleFavorite,
  onBack,
  onRequireAuth,
  onViewBookings,
}: ServiceDetailPageProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Booking form state
  const [customerName, setCustomerName] = useState(profile?.name || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [bookingDate, setBookingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [bookingTime, setBookingTime] = useState(service.timeSlots?.[0] || '10:00 AM - 12:00 PM');
  const [customerLocation, setCustomerLocation] = useState(
    profile?.area ? `${profile.area}, Dehradun` : ''
  );
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);

  // Review state
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  const serviceReviews = useMemo(
    () => reviews.filter((r) => r.serviceId === service.serviceId),
    [reviews, service.serviceId]
  );

  const avgRating = useMemo(() => {
    if (serviceReviews.length === 0) return 0;
    return serviceReviews.reduce((s, r) => s + r.rating, 0) / serviceReviews.length;
  }, [serviceReviews]);

  const completedBookingForReview = useMemo(() => {
    if (!profile) return null;
    return customerBookings.find(
      (b) =>
        b.serviceId === service.serviceId &&
        b.status === 'completed' &&
        !serviceReviews.some((r) => r.bookingId === b.bookingId)
    );
  }, [profile, customerBookings, service.serviceId, serviceReviews]);

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      onRequireAuth();
      return;
    }

    setBookingError(null);
    if (customerName.trim().length < 2) {
      setBookingError('Please enter your name.');
      return;
    }
    if (customerPhone.trim().length < 7) {
      setBookingError('Please enter a valid phone number.');
      return;
    }
    if (!bookingDate) {
      setBookingError('Please choose a service date.');
      return;
    }
    if (customerLocation.trim().length < 3) {
      setBookingError('Please enter your hostel, PG, or apartment location.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await createBookingWithNotifications({
        customerId: profile.uid,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        providerId: service.providerId,
        providerName: service.providerName,
        serviceId: service.serviceId,
        serviceName: service.title,
        serviceImage: service.images?.[0] || '',
        bookingDate,
        bookingTime,
        customerLocation: customerLocation.trim(),
        instructions: instructions.trim(),
        amount: service.price,
      });
      setConfirmedBookingId(id);
      setInstructions('');
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Unable to submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !completedBookingForReview) return;
    if (commentInput.trim().length < 3) {
      setReviewMsg('Please write at least a short comment.');
      return;
    }

    setReviewSubmitting(true);
    setReviewMsg(null);
    try {
      await createReviewDoc({
        customerId: profile.uid,
        customerName: profile.name,
        providerId: service.providerId,
        serviceId: service.serviceId,
        bookingId: completedBookingForReview.bookingId,
        rating: ratingInput,
        comment: commentInput.trim(),
      });
      setCommentInput('');
      setReviewMsg('Thank you! Your review is now live.');
    } catch (err) {
      setReviewMsg(err instanceof Error ? err.message : 'Could not post review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-violet-950 hover:text-violet-700 mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to services
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Photos & Full Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-violet-100 rounded-3xl overflow-hidden">
            <ServiceVisual
              src={service.images?.[activeImageIdx]}
              alt={service.title}
              category={service.category}
              className="w-full h-64 sm:h-80"
            />
            {service.images && service.images.length > 1 && (
              <div className="p-3 bg-[#FAF8FF] border-t border-violet-100 flex items-center gap-2 overflow-x-auto">
                {service.images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}_${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-16 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIdx === idx ? 'border-violet-900' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${service.title} photo ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-violet-100 rounded-3xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-violet-900">{service.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {service.location}
                </span>
              </div>

              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(service.serviceId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-violet-200 text-xs font-semibold text-violet-950 hover:bg-violet-50 transition-colors"
                >
                  <Heart
                    className={`w-4 h-4 ${isFavorited ? 'fill-violet-700 text-violet-700' : ''}`}
                  />
                  {isFavorited ? 'Saved' : 'Save'}
                </button>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mb-3">
              {service.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-violet-100 text-sm">
              <div>
                <span className="font-mono tabular-nums text-2xl font-bold text-violet-950">
                  ₹{service.price}
                </span>
                <span className="text-xs text-slate-500 ml-1">
                  {PRICING_SUFFIX[service.pricingType] || ''} ({PRICING_TYPE_LABELS[service.pricingType]})
                </span>
              </div>

              {serviceReviews.length > 0 && (
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {avgRating.toFixed(1)} ({serviceReviews.length} review
                  {serviceReviews.length === 1 ? '' : 's'})
                </div>
              )}

              <span
                className={`text-xs font-semibold ${
                  service.isAvailable ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {service.isAvailable ? 'Currently Accepting Bookings' : 'Temporarily Unavailable'}
              </span>
            </div>

            <div className="py-5 space-y-4">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 mb-1.5">
                  Service Description
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {service.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-[#FAF8FF] border border-violet-100 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-violet-950 mb-1.5">
                    <Calendar className="w-4 h-4" />
                    Available Days
                  </div>
                  <p className="text-xs text-slate-700">
                    {service.availabilityDays?.join(' · ') || 'Mon - Sat'}
                  </p>
                </div>
                <div className="bg-[#FAF8FF] border border-violet-100 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-violet-950 mb-1.5">
                    <Clock className="w-4 h-4" />
                    Time Slots
                  </div>
                  <p className="text-xs text-slate-700">
                    {service.timeSlots?.join(' · ') || 'Flexible daytime slots'}
                  </p>
                </div>
              </div>

              {/* Provider Details */}
              <div className="pt-4 border-t border-violet-100 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">Service Provider</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="font-display text-base font-bold text-slate-900">
                      {service.providerName}
                    </p>
                    {service.isVerifiedProvider ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <ShieldCheck className="w-4 h-4" />
                        Verified Provider
                      </span>
                    ) : service.isDemo ? (
                      <span className="text-xs text-slate-500">Demo Example Provider</span>
                    ) : (
                      <span className="text-xs text-slate-500">Listed Provider</span>
                    )}
                  </div>
                </div>

                {profile && service.providerPhone && (
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-violet-950 bg-violet-50 border border-violet-200 px-3.5 py-2 rounded-xl tabular-nums">
                    <Phone className="w-3.5 h-3.5" />
                    {service.providerPhone}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Customer Reviews Section */}
          <div className="bg-white border border-violet-100 rounded-3xl p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold text-slate-950 mb-4">
              Student Reviews
            </h2>

            {completedBookingForReview && (
              <form
                onSubmit={handleReviewSubmit}
                className="mb-6 bg-[#FAF8FF] border border-violet-200 rounded-2xl p-4 space-y-3"
              >
                <p className="text-xs font-bold text-violet-950">
                  Leave a review for your completed booking
                </p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingInput(star)}
                      className="p-1"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= ratingInput
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Share how reliable, timely, and student-friendly the service was..."
                  className="w-full px-3 py-2 rounded-xl border border-violet-200 bg-white text-sm focus:outline-none focus:border-violet-700"
                />
                {reviewMsg && <p className="text-xs text-violet-900 font-medium">{reviewMsg}</p>}
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="px-4 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 transition-colors"
                >
                  {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}

            {serviceReviews.length === 0 ? (
              <p className="text-sm text-slate-500">
                No verified reviews yet for this listing. Reviews appear after a student completes
                a booking.
              </p>
            ) : (
              <div className="divide-y divide-violet-100">
                {serviceReviews.map((rev) => (
                  <div key={rev.reviewId} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-sm font-semibold text-slate-900">
                        {rev.customerName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Booking Form */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <div className="bg-white border border-violet-200 rounded-3xl p-6 shadow-xs">
            <h2 className="font-display text-xl font-bold text-slate-950 mb-1">
              Book This Service
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Payment arrangement: Pay directly to service provider (Cash / UPI on service).
            </p>

            {confirmedBookingId ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Booking Request Sent
                </h3>
                <p className="text-xs text-slate-600">
                  Booking reference:{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {confirmedBookingId}
                  </span>
                </p>
                <p className="text-xs text-slate-600">
                  Your booking is currently <strong>Pending</strong> confirmation from{' '}
                  {service.providerName}.
                </p>
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={onViewBookings}
                    className="w-full py-2.5 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 transition-colors"
                  >
                    View My Bookings
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmedBookingId(null)}
                    className="w-full py-2 rounded-xl border border-violet-200 bg-white text-xs font-semibold text-slate-700 hover:bg-violet-50 transition-colors"
                  >
                    Book Another Slot
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="space-y-4">
                {bookingError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Service Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={todayIso}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Preferred Time *
                    </label>
                    <select
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
                    >
                      {(service.timeSlots?.length
                        ? service.timeSlots
                        : ['09:00 AM - 12:00 PM', '03:00 PM - 06:00 PM']
                      ).map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hostel / PG / Flat Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerLocation}
                    onChange={(e) => setCustomerLocation(e.target.value)}
                    placeholder="e.g., Ganga Hostel Room 204, Bidholi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Additional Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Call on hostel gate arrival, ring bell twice..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
                  />
                </div>

                <div className="bg-[#FAF8FF] border border-violet-100 rounded-2xl p-3.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Wallet className="w-4 h-4 text-violet-800 shrink-0" />
                    <span>Payment directly to provider</span>
                  </div>
                  <span className="font-mono tabular-nums text-base font-bold text-violet-950">
                    ₹{service.price}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !service.isAvailable}
                  className="w-full min-h-[46px] py-3 rounded-xl bg-violet-900 text-white text-sm font-semibold hover:bg-violet-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {profile ? 'Book Service' : 'Sign In to Book Service'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
