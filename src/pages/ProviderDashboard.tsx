import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  EyeOff,
  Loader2,
  PlusCircle,
  Power,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { ServiceVisual } from '../components/ServiceVisual';
import { DEHRADUN_AREAS, PRICING_SUFFIX, PRICING_TYPE_LABELS } from '../data/demoData';
import { deleteImageFromStorage, uploadImageToStorage } from '../lib/storage';
import {
  createServiceListing,
  deleteServiceListing,
  updateBookingStatusWithNotification,
  updateServiceListing,
} from '../services/firestoreService';
import {
  AppRoute,
  Booking,
  BookingStatus,
  PricingType,
  ServiceCategory,
  ServiceListing,
  UserProfile,
} from '../types';

interface ProviderDashboardProps {
  route: AppRoute;
  profile: UserProfile;
  categories: ServiceCategory[];
  services: ServiceListing[];
  bookings: Booking[];
  onNavigate: (route: AppRoute) => void;
}

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PRESET_SLOTS = [
  '08:00 AM - 11:00 AM',
  '10:00 AM - 01:00 PM',
  '12:30 PM - 02:30 PM',
  '02:00 PM - 05:00 PM',
  '04:00 PM - 07:00 PM',
  '07:00 PM - 09:30 PM',
];

export function ProviderDashboard({
  route,
  profile,
  categories,
  services,
  bookings,
  onNavigate,
}: ProviderDashboardProps) {
  const [editingService, setEditingService] = useState<ServiceListing | null>(null);
  const [confirmDeleteService, setConfirmDeleteService] = useState<ServiceListing | null>(null);
  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add/Edit Service Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Laundry');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('99');
  const [pricingType, setPricingType] = useState<PricingType>('fixed');
  const [location, setLocation] = useState(profile.area ? `${profile.area}, Dehradun` : 'Prem Nagar, Dehradun');
  const [availabilityDays, setAvailabilityDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [timeSlots, setTimeSlots] = useState<string[]>(['09:00 AM - 12:00 PM', '04:00 PM - 07:00 PM']);
  const [customSlot, setCustomSlot] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [savingService, setSavingService] = useState(false);

  useEffect(() => {
    if (route === 'provider-add' && !editingService) {
      resetForm();
    }
  }, [route]);

  const resetForm = () => {
    setTitle('');
    setCategory(categories[0]?.name || 'Laundry');
    setDescription('');
    setPrice('99');
    setPricingType('fixed');
    setLocation(profile.area ? `${profile.area}, Dehradun` : 'Prem Nagar, Dehradun');
    setAvailabilityDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    setTimeSlots(['10:00 AM - 01:00 PM', '04:00 PM - 07:00 PM']);
    setIsAvailable(true);
    setImages([]);
    setUploadError(null);
    setUploadProgress({});
  };

  const startEdit = (srv: ServiceListing) => {
    setEditingService(srv);
    setTitle(srv.title);
    setCategory(srv.category);
    setDescription(srv.description);
    setPrice(String(srv.price));
    setPricingType(srv.pricingType);
    setLocation(srv.location);
    setAvailabilityDays(srv.availabilityDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
    setTimeSlots(srv.timeSlots || ['10:00 AM - 01:00 PM']);
    setIsAvailable(srv.isAvailable);
    setImages(srv.images || []);
    setUploadError(null);
    onNavigate('provider-add');
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadError(null);
    if (images.length + files.length > 6) {
      setUploadError('Maximum 6 photos allowed per service listing.');
      return;
    }

    for (const file of files) {
      const key = `${file.name}_${Date.now()}`;
      setUploadProgress((prev) => ({ ...prev, [key]: 1 }));
      try {
        const res = await uploadImageToStorage('services', profile.uid, file, (pct) => {
          setUploadProgress((prev) => ({ ...prev, [key]: pct }));
        });
        setImages((prev) => [...prev, res.url]);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Upload failed.');
      } finally {
        setUploadProgress((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    }
    e.target.value = '';
  };

  const handleRemoveImage = async (idx: number) => {
    const url = images[idx];
    setImages((prev) => prev.filter((_, i) => i !== idx));
    await deleteImageFromStorage(url);
  };

  const toggleDay = (day: string) => {
    setAvailabilityDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const toggleSlot = (slot: string) => {
    setTimeSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const addCustomSlot = () => {
    const trimmed = customSlot.trim();
    if (!trimmed) return;
    if (!timeSlots.includes(trimmed)) {
      setTimeSlots((prev) => [...prev, trimmed]);
    }
    setCustomSlot('');
  };

  const handlePublishService = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (title.trim().length < 3) {
      setFeedback({ type: 'err', text: 'Service title must be at least 3 characters.' });
      return;
    }
    if (description.trim().length < 10) {
      setFeedback({ type: 'err', text: 'Description must be at least 10 characters.' });
      return;
    }
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setFeedback({ type: 'err', text: 'Enter a valid price (₹0 or greater).' });
      return;
    }
    if (availabilityDays.length === 0) {
      setFeedback({ type: 'err', text: 'Select at least one available day.' });
      return;
    }
    if (timeSlots.length === 0) {
      setFeedback({ type: 'err', text: 'Select or add at least one time slot.' });
      return;
    }

    setSavingService(true);
    try {
      if (editingService) {
        await updateServiceListing(editingService.serviceId, {
          title: title.trim(),
          category,
          description: description.trim(),
          price: parsedPrice,
          pricingType,
          images,
          location: location.trim(),
          availabilityDays,
          timeSlots,
          isAvailable,
          providerName: profile.name,
          providerPhone: profile.phone,
          status: editingService.status === 'unpublished' ? 'unpublished' : 'pending',
        });
        setFeedback({
          type: 'ok',
          text: 'Service listing updated and submitted for verification.',
        });
        setEditingService(null);
      } else {
        await createServiceListing({
          providerId: profile.uid,
          providerName: profile.name,
          providerPhone: profile.phone,
          title: title.trim(),
          category,
          description: description.trim(),
          price: parsedPrice,
          pricingType,
          images,
          location: location.trim(),
          availabilityDays,
          timeSlots,
          isAvailable,
        });
        setFeedback({
          type: 'ok',
          text: 'Service published! It is now awaiting Admin approval to go live.',
        });
      }
      resetForm();
      onNavigate('provider-services');
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not save service.',
      });
    } finally {
      setSavingService(false);
    }
  };

  const handleTogglePublish = async (srv: ServiceListing) => {
    setActionBusyId(srv.serviceId);
    setFeedback(null);
    try {
      const nextStatus = srv.status === 'unpublished' ? 'pending' : 'unpublished';
      await updateServiceListing(srv.serviceId, { status: nextStatus });
      setFeedback({
        type: 'ok',
        text:
          nextStatus === 'unpublished'
            ? `"${srv.title}" has been unpublished.`
            : `"${srv.title}" resubmitted for approval.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteService = async () => {
    if (!confirmDeleteService) return;
    setActionBusyId(confirmDeleteService.serviceId);
    try {
      await deleteServiceListing(confirmDeleteService.serviceId);
      setConfirmDeleteService(null);
      setFeedback({ type: 'ok', text: 'Service listing deleted.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed.' });
    } finally {
      setActionBusyId(null);
    }
  };

  const handleBookingAction = async (booking: Booking, nextStatus: BookingStatus) => {
    setActionBusyId(booking.bookingId);
    setFeedback(null);
    try {
      await updateBookingStatusWithNotification(booking, nextStatus, profile.uid);
      setFeedback({ type: 'ok', text: `Booking ${booking.bookingId} marked as ${nextStatus}.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not update booking status.',
      });
    } finally {
      setActionBusyId(null);
    }
  };

  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const aMs = (a.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
      const bMs = (b.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
      return bMs - aMs;
    });
  }, [bookings]);

  const activeListingsCount = services.filter((s) => s.status === 'approved' && s.isAvailable).length;
  const pendingBookingsCount = bookings.filter((b) => b.status === 'pending').length;
  const completedBookingsCount = bookings.filter((b) => b.status === 'completed').length;

  const filteredBookings =
    bookingFilter === 'all'
      ? sortedBookings
      : sortedBookings.filter((b) => b.status === bookingFilter);

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs border ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Overview Dashboard */}
      {route === 'provider-dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Welcome, {profile.name}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Manage your Dehradun service listings and student booking requests.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingService(null);
                resetForm();
                onNavigate('provider-add');
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 inline-flex items-center gap-2 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Add New Service
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Total Services', value: services.length },
              { label: 'Active Listings', value: activeListingsCount },
              { label: 'Total Requests', value: bookings.length },
              { label: 'Pending Bookings', value: pendingBookingsCount },
              { label: 'Completed', value: completedBookingsCount },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white border border-violet-100 rounded-2xl p-4"
              >
                <p className="text-xs text-slate-500 mb-1">{kpi.label}</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-violet-950">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <section className="bg-white border border-violet-100 rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-slate-950">
                Recent Booking Requests
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('provider-bookings')}
                className="text-xs font-semibold text-violet-900 hover:underline"
              >
                Manage all ({bookings.length})
              </button>
            </div>

            {sortedBookings.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No student bookings received yet. Publish a service listing to start receiving requests.
              </p>
            ) : (
              <div className="divide-y divide-violet-100">
                {sortedBookings.slice(0, 5).map((b) => (
                  <div
                    key={b.bookingId}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {b.serviceName} · <span className="font-mono tabular-nums">₹{b.amount}</span>
                      </p>
                      <p className="text-xs text-slate-600">
                        {b.customerName} ({b.customerPhone}) · {b.bookingDate} at {b.bookingTime}
                      </p>
                      <p className="text-xs text-slate-500">{b.customerLocation}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold capitalize text-violet-900 mr-2">
                        {b.status}
                      </span>
                      {b.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            disabled={actionBusyId === b.bookingId}
                            onClick={() => handleBookingAction(b, 'confirmed')}
                            className="px-3 py-1.5 rounded-lg bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            disabled={actionBusyId === b.bookingId}
                            onClick={() => handleBookingAction(b, 'rejected')}
                            className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {b.status === 'confirmed' && (
                        <button
                          type="button"
                          disabled={actionBusyId === b.bookingId}
                          onClick={() => handleBookingAction(b, 'completed')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* My Services List */}
      {route === 'provider-services' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-950">My Services</h1>
              <p className="text-sm text-slate-600">
                Edit details, toggle visibility, or add photos to your listings.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingService(null);
                resetForm();
                onNavigate('provider-add');
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 inline-flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              Add Service
            </button>
          </div>

          {services.length === 0 ? (
            <div className="bg-white border border-violet-100 rounded-3xl p-12 text-center">
              <p className="font-display text-lg font-bold text-slate-900 mb-1">
                No services published yet
              </p>
              <p className="text-sm text-slate-500 mb-5">
                Create your first student-friendly service listing with photos and pricing.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('provider-add')}
                className="px-5 py-2.5 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800"
              >
                Create Service Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {services.map((srv) => (
                <article
                  key={srv.serviceId}
                  className="bg-white border border-violet-100 rounded-2xl overflow-hidden flex flex-col"
                >
                  <ServiceVisual
                    src={srv.images?.[0]}
                    alt={srv.title}
                    category={srv.category}
                    className="w-full h-40"
                  />
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs mb-1">
                      <span className="font-semibold text-violet-900">{srv.category}</span>
                      <span
                        className={`font-semibold capitalize ${
                          srv.status === 'approved'
                            ? 'text-emerald-700'
                            : srv.status === 'pending'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {srv.status}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                      {srv.title}
                    </h2>
                    <p className="text-xs text-slate-500 mb-3">
                      {srv.location} ·{' '}
                      <span className="font-mono tabular-nums font-bold text-slate-900">
                        ₹{srv.price}
                        {PRICING_SUFFIX[srv.pricingType]}
                      </span>
                    </p>

                    <div className="mt-auto pt-3 border-t border-violet-100 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(srv)}
                        className="flex-1 py-2 px-3 rounded-xl border border-violet-200 text-xs font-semibold text-violet-950 hover:bg-violet-50 inline-flex items-center justify-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>

                      {srv.status !== 'disabled' && (
                        <button
                          type="button"
                          disabled={actionBusyId === srv.serviceId}
                          onClick={() => handleTogglePublish(srv)}
                          className="py-2 px-3 rounded-xl border border-violet-200 text-xs font-semibold text-slate-700 hover:bg-violet-50 inline-flex items-center gap-1"
                        >
                          {srv.status === 'unpublished' ? (
                            <>
                              <Power className="w-3.5 h-3.5" />
                              Publish
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              Unpublish
                            </>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteService(srv)}
                        aria-label={`Delete ${srv.title}`}
                        className="p-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Service Form */}
      {route === 'provider-add' && (
        <form
          onSubmit={handlePublishService}
          className="max-w-3xl bg-white border border-violet-100 rounded-3xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-950">
                {editingService ? 'Edit Service Listing' : 'Add New Service'}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Listings are reviewed by Admin before appearing on student discovery feeds.
              </p>
            </div>
            {editingService && (
              <button
                type="button"
                onClick={() => {
                  setEditingService(null);
                  resetForm();
                  onNavigate('provider-services');
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Service Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Express Steam Iron & Wash"
                className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
              >
                {categories.map((c) => (
                  <option key={c.categoryId} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what is included, pickup/visit policy, and student benefits..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Price (INR) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm font-mono tabular-nums focus:outline-none focus:border-violet-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pricing Type *
              </label>
              <select
                value={pricingType}
                onChange={(e) => setPricingType(e.target.value as PricingType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
              >
                {(Object.keys(PRICING_TYPE_LABELS) as PricingType[]).map((pt) => (
                  <option key={pt} value={pt}>
                    {PRICING_TYPE_LABELS[pt]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Service Area (Dehradun) *
              </label>
              <input
                type="text"
                required
                list="dehradun-areas"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
              />
              <datalist id="dehradun-areas">
                {DEHRADUN_AREAS.map((a) => (
                  <option key={a} value={`${a}, Dehradun`} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Availability Days & Time Slots */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Available Days *
            </span>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((day) => {
                const active = availabilityDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-violet-900 border-violet-900 text-white'
                        : 'bg-white border-violet-200 text-slate-700 hover:bg-violet-50'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Available Time Slots *
            </span>
            <div className="flex flex-wrap gap-2 mb-2.5">
              {PRESET_SLOTS.map((slot) => {
                const active = timeSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => toggleSlot(slot)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-violet-100 border-violet-700 text-violet-950 font-semibold'
                        : 'bg-white border-violet-200 text-slate-600 hover:bg-violet-50'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customSlot}
                onChange={(e) => setCustomSlot(e.target.value)}
                placeholder="Add custom slot (e.g., 06:00 PM - 08:00 PM)"
                className="flex-1 px-3 py-2 rounded-xl border border-violet-200 text-xs focus:outline-none focus:border-violet-700"
              />
              <button
                type="button"
                onClick={addCustomSlot}
                className="px-3.5 py-2 rounded-xl bg-violet-100 text-violet-950 text-xs font-semibold hover:bg-violet-200"
              >
                Add Slot
              </button>
            </div>
          </div>

          {/* Multi-Photo Upload via Firebase Storage */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Service Photos (Firebase Storage · Up to 6 images, max 5MB each)
            </span>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-violet-200 hover:border-violet-500 rounded-2xl p-6 bg-[#FAF8FF] cursor-pointer transition-colors">
              <UploadCloud className="w-7 h-7 text-violet-800 mb-2" />
              <span className="text-xs font-semibold text-violet-950">
                Click to select photos (JPEG, PNG, WebP)
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5">
                Photos upload directly to Firebase Storage and preview below
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFilesSelected}
                className="sr-only"
              />
            </label>

            {uploadError && (
              <p className="mt-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                {uploadError}
              </p>
            )}

            {Object.entries(uploadProgress).map(([key, pct]) => (
              <div key={key} className="mt-2.5">
                <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                  <span>Uploading photo...</span>
                  <span className="font-mono tabular-nums">{pct}%</span>
                </div>
                <div className="h-1.5 bg-violet-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-violet-900 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}

            {images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mt-3">
                {images.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}_${idx}`}
                    className="relative aspect-square rounded-xl overflow-hidden border border-violet-200 bg-violet-50"
                  >
                    <img
                      src={imgUrl}
                      alt={`Uploaded service ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      aria-label="Remove photo"
                      className="absolute top-1 right-1 w-6 h-6 rounded-lg bg-slate-950/75 text-white flex items-center justify-center hover:bg-rose-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="rounded border-violet-300 text-violet-900 focus:ring-violet-700"
            />
            Listing is currently available for new bookings
          </label>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingService || Object.keys(uploadProgress).length > 0}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-violet-900 text-white text-sm font-semibold hover:bg-violet-800 disabled:opacity-60 inline-flex items-center gap-2"
            >
              {savingService && <Loader2 className="w-4 h-4 animate-spin" />}
              {editingService ? 'Save Service Changes' : 'Publish Service'}
            </button>
          </div>
        </form>
      )}

      {/* Provider Bookings Management */}
      {route === 'provider-bookings' && (
        <div className="space-y-5">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-slate-950">
              Booking Requests
            </h1>
            <p className="text-sm text-slate-600">
              Accept, decline, or complete student service bookings.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-violet-100/70 rounded-xl overflow-x-auto">
            {(['all', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setBookingFilter(st)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize whitespace-nowrap ${
                    bookingFilter === st
                      ? 'bg-white text-violet-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="bg-white border border-violet-100 rounded-3xl p-10 text-center text-sm text-slate-500">
              No {bookingFilter === 'all' ? '' : bookingFilter} booking requests found.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((b) => (
                <div
                  key={b.bookingId}
                  className="bg-white border border-violet-100 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono">{b.bookingId}</span>
                      <span>·</span>
                      <span className="font-semibold capitalize text-violet-900">{b.status}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-950">
                      {b.serviceName}
                    </h3>
                    <p className="text-xs text-slate-700">
                      Student: <strong>{b.customerName}</strong> ({b.customerPhone})
                    </p>
                    <p className="text-xs text-slate-600 tabular-nums">
                      Schedule: {b.bookingDate} · {b.bookingTime} · Location: {b.customerLocation}
                    </p>
                    {b.instructions && (
                      <p className="text-xs text-slate-500">Note: {b.instructions}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="font-mono tabular-nums text-base font-bold text-violet-950 mr-2">
                      ₹{b.amount}
                    </span>

                    {b.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          disabled={actionBusyId === b.bookingId}
                          onClick={() => handleBookingAction(b, 'confirmed')}
                          className="px-3.5 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === b.bookingId}
                          onClick={() => handleBookingAction(b, 'rejected')}
                          className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {b.status === 'confirmed' && (
                      <>
                        <button
                          type="button"
                          disabled={actionBusyId === b.bookingId}
                          onClick={() => handleBookingAction(b, 'completed')}
                          className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                        >
                          Mark Completed
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === b.bookingId}
                          onClick={() => handleBookingAction(b, 'cancelled')}
                          className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete Service Confirmation Modal */}
      {confirmDeleteService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
          <div className="bg-white border border-violet-200 rounded-3xl max-w-md w-full p-6 shadow-xl">
            <h3 className="font-display text-lg font-bold text-slate-950 mb-2">
              Delete service listing?
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              This will permanently remove <strong>{confirmDeleteService.title}</strong> from
              Rajpriya.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteService(null)}
                className="px-4 py-2 rounded-xl border border-violet-200 text-xs font-semibold text-slate-700 hover:bg-violet-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusyId !== null}
                onClick={handleDeleteService}
                className="px-4 py-2 rounded-xl bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800"
              >
                Delete Listing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
