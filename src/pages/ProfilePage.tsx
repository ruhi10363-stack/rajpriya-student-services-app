import React, { useState } from 'react';
import { CalendarCheck, Camera, CheckCircle2, Heart, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { DEHRADUN_AREAS, DEHRADUN_COLLEGES } from '../data/demoData';
import { uploadImageToStorage } from '../lib/storage';
import { updateUserProfileDoc } from '../services/firestoreService';
import { AppRoute, UserProfile } from '../types';

interface ProfilePageProps {
  profile: UserProfile;
  emailVerified: boolean;
  onRefreshProfile: () => Promise<void>;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => Promise<void>;
}

export function ProfilePage({
  profile,
  emailVerified,
  onRefreshProfile,
  onNavigate,
  onLogout,
}: ProfilePageProps) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [college, setCollege] = useState(profile.college || '');
  const [area, setArea] = useState(profile.area || 'Prem Nagar');
  const [bio, setBio] = useState(profile.bio || '');
  const [profileImage, setProfileImage] = useState(profile.profileImage || '');
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg(null);
    setUploadPct(0);
    try {
      const res = await uploadImageToStorage('profiles', profile.uid, file, (pct) =>
        setUploadPct(pct)
      );
      setProfileImage(res.url);
      await updateUserProfileDoc(profile.uid, { profileImage: res.url });
      await onRefreshProfile();
      setStatusMsg({ type: 'ok', text: 'Profile photo updated.' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Photo upload failed.',
      });
    } finally {
      setUploadPct(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (name.trim().length < 2) {
      setStatusMsg({ type: 'err', text: 'Full name is required.' });
      return;
    }
    if (phone.trim().length < 5) {
      setStatusMsg({ type: 'err', text: 'Valid phone number is required.' });
      return;
    }

    setSaving(true);
    try {
      await updateUserProfileDoc(profile.uid, {
        name: name.trim(),
        phone: phone.trim(),
        college: college.trim(),
        area: area.trim(),
        bio: bio.trim(),
        profileImage,
      });
      await onRefreshProfile();
      setStatusMsg({ type: 'ok', text: 'Profile saved to Firestore.' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Account Profile
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your personal details, Dehradun hostel area, and preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Summary & Quick Shortcuts */}
      <div className="bg-white border border-violet-100 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-violet-100 text-violet-950 font-display text-xl font-bold flex items-center justify-center overflow-hidden border border-violet-200">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                profile.name.charAt(0).toUpperCase()
              )}
            </div>
            <label
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-lg bg-violet-900 text-white flex items-center justify-center cursor-pointer hover:bg-violet-800 shadow-xs"
              title="Upload profile photo"
            >
              <Camera className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-slate-950">{profile.name}</h2>
              {profile.isVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                  Verified
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600">{profile.email}</p>
            <p className="text-xs text-slate-500 mt-0.5 capitalize">
              Role: {profile.role} · {emailVerified ? 'Email Verified' : 'Verification Pending'}
            </p>
            {uploadPct !== null && (
              <p className="text-xs font-semibold text-violet-900 mt-1 tabular-nums">
                Uploading photo: {uploadPct}%
              </p>
            )}
          </div>
        </div>

        {profile.role === 'customer' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className="px-3.5 py-2 rounded-xl bg-violet-50 border border-violet-200 text-violet-950 text-xs font-semibold hover:bg-violet-100 inline-flex items-center gap-1.5"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              My Bookings
            </button>
            <button
              type="button"
              onClick={() => onNavigate('favorites')}
              className="px-3.5 py-2 rounded-xl bg-violet-50 border border-violet-200 text-violet-950 text-xs font-semibold hover:bg-violet-100 inline-flex items-center gap-1.5"
            >
              <Heart className="w-3.5 h-3.5" />
              Favorites
            </button>
          </div>
        )}
      </div>

      {/* Edit Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-violet-100 rounded-3xl p-6 space-y-4"
      >
        <h3 className="font-display text-base font-bold text-slate-950">Edit Details</h3>

        {statusMsg && (
          <div
            className={`p-3.5 rounded-xl text-xs border flex items-center gap-2 ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {statusMsg.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{statusMsg.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              College / Institution
            </label>
            <select
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
            >
              <option value="">Not specified</option>
              {DEHRADUN_COLLEGES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Hostel / Dehradun Area
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm bg-white focus:outline-none focus:border-violet-700"
            >
              {DEHRADUN_AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Bio / Hostel Landmark Note
          </label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Hostel block, landmark, or service bio..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-violet-200 text-sm focus:outline-none focus:border-violet-700"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[42px] px-5 py-2.5 rounded-xl bg-violet-900 text-white text-xs font-semibold hover:bg-violet-800 disabled:opacity-60 transition-colors inline-flex items-center gap-2"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Changes
        </button>
      </form>
    </div>
  );
}
