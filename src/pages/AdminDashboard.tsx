import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Loader2,
  Plus,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from 'lucide-react';
import {
  adminModerateService,
  adminUpdateUserVerification,
  deleteCategoryDoc,
  deleteServiceListing,
  saveCategory,
  seedDemoCatalogueToFirestore,
  updateBookingStatusWithNotification,
} from '../services/firestoreService';
import {
  AppRoute,
  Booking,
  BookingStatus,
  ServiceCategory,
  ServiceListing,
  UserProfile,
} from '../types';

interface AdminDashboardProps {
  route: AppRoute;
  adminProfile: UserProfile;
  users: UserProfile[];
  services: ServiceListing[];
  bookings: Booking[];
  categories: ServiceCategory[];
  onNavigate: (route: AppRoute) => void;
}

export function AdminDashboard({
  route,
  adminProfile,
  users,
  services,
  bookings,
  categories,
  onNavigate,
}: AdminDashboardProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Layers');
  const [catOrder, setCatOrder] = useState(String(categories.length + 1));

  const providers = users.filter((u) => u.role === 'provider');
  const pendingServices = services.filter((s) => s.status === 'pending');

  const handleSeedDemo = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      const res = await seedDemoCatalogueToFirestore();
      setFeedback({
        type: 'ok',
        text: `Seeded ${res.categoriesCount} categories and ${res.servicesCount} Dehradun demo services to Firestore.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Seeding failed.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleModerateService = async (
    srv: ServiceListing,
    status: 'approved' | 'rejected' | 'disabled',
    verified: boolean
  ) => {
    setBusyId(srv.serviceId);
    setFeedback(null);
    try {
      await adminModerateService(srv, status, verified, adminProfile.uid);
      setFeedback({ type: 'ok', text: `Updated "${srv.title}" -> ${status}.` });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Action failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleProviderVerify = async (user: UserProfile) => {
    setBusyId(user.uid);
    setFeedback(null);
    try {
      await adminUpdateUserVerification(user.uid, !user.isVerified);
      setFeedback({
        type: 'ok',
        text: `${user.name} verification set to ${!user.isVerified ? 'Verified' : 'Unverified'}.`,
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const slug = catName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setBusyId('new_cat');
    try {
      await saveCategory(
        {
          categoryId: slug || `cat_${Date.now()}`,
          name: catName.trim(),
          slug: slug || `cat_${Date.now()}`,
          description: catDesc.trim(),
          iconName: catIcon,
          active: true,
          sortOrder: Number(catOrder) || 99,
        },
        true
      );
      setCatName('');
      setCatDesc('');
      setFeedback({ type: 'ok', text: 'Category added to Firestore.' });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleCategory = async (cat: ServiceCategory) => {
    setBusyId(cat.categoryId);
    try {
      await saveCategory({ ...cat, active: !cat.active }, false);
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs border flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Overview Dashboard */}
      {route === 'admin-dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                Admin Operations Console
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Platform-wide moderation, provider verification, and Dehradun catalogue controls.
              </p>
            </div>

            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDemo}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 inline-flex items-center gap-2 transition-colors"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Database className="w-4 h-4" />
              )}
              Seed Dehradun Demo Catalogue
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Total Users', value: users.length },
              { label: 'Service Providers', value: providers.length },
              { label: 'Total Services', value: services.length },
              { label: 'Total Bookings', value: bookings.length },
              { label: 'Pending Approvals', value: pendingServices.length },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-violet-100 rounded-2xl p-4">
                <p className="text-xs text-slate-500 mb-1">{kpi.label}</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-violet-950">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white border border-violet-100 rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-bold text-slate-950">
                  Pending Service Approvals ({pendingServices.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('admin-services')}
                  className="text-xs font-semibold text-violet-900 hover:underline"
                >
                  All services
                </button>
              </div>
              {pendingServices.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No services awaiting approval.</p>
              ) : (
                <div className="divide-y divide-violet-100">
                  {pendingServices.map((srv) => (
                    <div key={srv.serviceId} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{srv.title}</p>
                        <p className="text-xs text-slate-500">
                          {srv.providerName} · {srv.category} · ₹{srv.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={busyId === srv.serviceId}
                          onClick={() => handleModerateService(srv, 'approved', true)}
                          className="px-3 py-1.5 rounded-lg bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === srv.serviceId}
                          onClick={() => handleModerateService(srv, 'rejected', false)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-violet-100 rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-bold text-slate-950">Recent Users</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('admin-users')}
                  className="text-xs font-semibold text-violet-900 hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="divide-y divide-violet-100">
                {users.slice(0, 5).map((u) => (
                  <div key={u.uid} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                      <p className="text-xs text-slate-500 truncate">{u.email}</p>
                    </div>
                    <span className="text-xs font-semibold capitalize text-violet-900 shrink-0">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Users & Providers Views */}
      {(route === 'admin-users' || route === 'admin-providers') && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-extrabold text-slate-950">
            {route === 'admin-providers' ? 'Service Providers' : 'Registered Users'}
          </h1>

          <div className="bg-white border border-violet-100 rounded-3xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-violet-100 text-xs text-slate-500">
                  <th className="py-3.5 px-4 font-semibold">Name</th>
                  <th className="py-3.5 px-4 font-semibold">Email & Phone</th>
                  <th className="py-3.5 px-4 font-semibold">Area / College</th>
                  <th className="py-3.5 px-4 font-semibold">Role</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-100 text-sm">
                {(route === 'admin-providers' ? providers : users).map((u) => (
                  <tr key={u.uid} className="hover:bg-[#FAF8FF]">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {u.name}
                      {u.isVerified && (
                        <span className="ml-2 text-xs text-emerald-700 font-medium">Verified</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <div>{u.email}</div>
                      <div className="font-mono tabular-nums">{u.phone}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {u.area || 'Dehradun'} {u.college ? `· ${u.college}` : ''}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold capitalize text-violet-900">
                      {u.role}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {u.role === 'provider' && (
                        <button
                          type="button"
                          disabled={busyId === u.uid}
                          onClick={() => handleToggleProviderVerify(u)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-violet-200 text-xs font-semibold text-violet-950 hover:bg-violet-50"
                        >
                          {u.isVerified ? (
                            <>
                              <ShieldOff className="w-3.5 h-3.5" />
                              Revoke
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Verify
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Services Moderation View */}
      {route === 'admin-services' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-extrabold text-slate-950">
              All Service Listings ({services.length})
            </h1>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDemo}
              className="px-4 py-2 rounded-xl bg-violet-100 text-violet-950 text-xs font-semibold hover:bg-violet-200"
            >
              Seed Demo Listings
            </button>
          </div>

          <div className="space-y-3">
            {services.map((srv) => (
              <div
                key={srv.serviceId}
                className="bg-white border border-violet-100 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-semibold text-violet-900">{srv.category}</span>
                    <span>·</span>
                    <span className="capitalize font-semibold">{srv.status}</span>
                    {srv.isDemo && <span>· Demo Data</span>}
                    {srv.isVerifiedProvider && (
                      <span className="text-emerald-700 font-semibold">· Verified Provider</span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">{srv.title}</h3>
                  <p className="text-xs text-slate-600">
                    {srv.providerName} · {srv.location} ·{' '}
                    <span className="font-mono tabular-nums font-bold">₹{srv.price}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === srv.serviceId}
                    onClick={() =>
                      handleModerateService(srv, 'approved', !srv.isDemo)
                    }
                    className="px-3 py-1.5 rounded-lg bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === srv.serviceId}
                    onClick={() => handleModerateService(srv, 'rejected', false)}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 text-amber-800 text-xs font-semibold hover:bg-amber-50"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={busyId === srv.serviceId}
                    onClick={() => handleModerateService(srv, 'disabled', false)}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
                  >
                    Disable
                  </button>
                  <button
                    type="button"
                    disabled={busyId === srv.serviceId}
                    onClick={() => deleteServiceListing(srv.serviceId)}
                    aria-label="Delete listing"
                    className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Bookings View */}
      {route === 'admin-bookings' && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-extrabold text-slate-950">
            Booking Records ({bookings.length})
          </h1>

          <div className="bg-white border border-violet-100 rounded-3xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-violet-100 text-xs text-slate-500">
                  <th className="py-3.5 px-4 font-semibold">Booking</th>
                  <th className="py-3.5 px-4 font-semibold">Customer</th>
                  <th className="py-3.5 px-4 font-semibold">Provider</th>
                  <th className="py-3.5 px-4 font-semibold">Amount</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-100 text-sm">
                {bookings.map((b) => (
                  <tr key={b.bookingId} className="hover:bg-[#FAF8FF]">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{b.serviceName}</div>
                      <div className="font-mono text-xs text-slate-500">
                        {b.bookingDate} · {b.bookingTime}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      <div>{b.customerName}</div>
                      <div className="text-slate-500">{b.customerLocation}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{b.providerName}</td>
                    <td className="py-3 px-4 font-mono tabular-nums font-bold text-violet-950">
                      ₹{b.amount}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          updateBookingStatusWithNotification(
                            b,
                            e.target.value as BookingStatus,
                            adminProfile.uid
                          )
                        }
                        className="px-2.5 py-1 rounded-lg border border-violet-200 text-xs font-semibold bg-white"
                      >
                        {(['pending', 'confirmed', 'completed', 'cancelled', 'rejected'] as const).map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories Management */}
      {route === 'admin-categories' && (
        <div className="space-y-6">
          <h1 className="font-display text-2xl font-extrabold text-slate-950">
            Manage Categories
          </h1>

          <form
            onSubmit={handleCreateCategory}
            className="bg-white border border-violet-100 rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g., Bike Rental"
                className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description
              </label>
              <input
                type="text"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short student description"
                className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Order</label>
              <input
                type="number"
                value={catOrder}
                onChange={(e) => setCatOrder(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-violet-200 text-sm font-mono tabular-nums"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={busyId === 'new_cat'}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <div
                key={cat.categoryId}
                className="bg-white border border-violet-100 rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-slate-900 truncate">
                    {cat.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    Order #{cat.sortOrder} · {cat.active ? 'Active' : 'Hidden'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className="px-2.5 py-1 rounded-lg border border-violet-200 text-xs font-semibold text-violet-950 hover:bg-violet-50"
                  >
                    {cat.active ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategoryDoc(cat.categoryId)}
                    aria-label={`Delete ${cat.name}`}
                    className="p-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
