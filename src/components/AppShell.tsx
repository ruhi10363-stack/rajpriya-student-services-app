import React, { useState } from 'react';
import {
  Bell,
  Briefcase,
  CalendarCheck,
  Compass,
  FolderKanban,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  MailCheck,
  PlusCircle,
  Shield,
  User,
  Users,
} from 'lucide-react';
import { AppNotification, AppRoute, UserProfile } from '../types';
import { BrandMark } from './BrandMark';
import { NotificationDrawer } from './NotificationDrawer';

interface NavItem {
  route: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface AppShellProps {
  profile: UserProfile;
  emailVerified: boolean;
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onResendVerification: () => Promise<void>;
  onRefreshVerification: () => Promise<void>;
  onLogout: () => Promise<void>;
  children: React.ReactNode;
}

const CUSTOMER_NAV: NavItem[] = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'explore', label: 'Explore', icon: Compass },
  { route: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { route: 'favorites', label: 'Favorites', icon: Heart },
  { route: 'profile', label: 'Profile', icon: User },
];

const PROVIDER_NAV: NavItem[] = [
  { route: 'provider-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'provider-services', label: 'My Services', icon: Briefcase },
  { route: 'provider-add', label: 'Add Service', icon: PlusCircle },
  { route: 'provider-bookings', label: 'Bookings', icon: CalendarCheck },
  { route: 'profile', label: 'Profile', icon: User },
];

const ADMIN_NAV: NavItem[] = [
  { route: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'admin-users', label: 'Users', icon: Users },
  { route: 'admin-providers', label: 'Providers', icon: Shield },
  { route: 'admin-services', label: 'Services', icon: Briefcase },
  { route: 'admin-bookings', label: 'Bookings', icon: CalendarCheck },
  { route: 'admin-categories', label: 'Categories', icon: FolderKanban },
];

export function AppShell({
  profile,
  emailVerified,
  currentRoute,
  onNavigate,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onResendVerification,
  onRefreshVerification,
  onLogout,
  children,
}: AppShellProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  const navItems =
    profile.role === 'admin'
      ? ADMIN_NAV
      : profile.role === 'provider'
      ? PROVIDER_NAV
      : CUSTOMER_NAV;

  const mobileNavItems = navItems.slice(0, 5);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleResend = async () => {
    try {
      await onResendVerification();
      setVerifyMsg('Verification link sent to your email.');
    } catch (err) {
      setVerifyMsg(err instanceof Error ? err.message : 'Could not send email.');
    }
  };

  const handleRefreshVerify = async () => {
    await onRefreshVerification();
    setVerifyMsg('Checked verification status.');
  };

  return (
    <div className="min-h-screen bg-[#FAF8FF] text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-violet-100 z-30">
        <div className="px-6 py-5 border-b border-violet-100 flex items-center gap-3">
          <BrandMark className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <span className="font-display text-lg font-extrabold tracking-tight text-violet-950 block leading-none">
              Rajpriya
            </span>
            <span className="text-[11px] text-slate-500 capitalize">
              {profile.role === 'customer' ? 'Student Account' : `${profile.role} Portal`}
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              currentRoute === item.route ||
              (item.route === 'explore' && currentRoute === 'service-detail');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-violet-900 text-white'
                    : 'text-slate-600 hover:bg-violet-50 hover:text-violet-950'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-violet-100 space-y-2">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-9 h-9 rounded-full bg-violet-100 text-violet-900 font-display font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                profile.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 truncate">{profile.name}</p>
              <p className="text-xs text-slate-500 truncate">{profile.area || 'Dehradun'}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-violet-100 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 lg:hidden min-w-0">
            <BrandMark className="w-7 h-7 shrink-0" />
            <span className="font-display text-base font-extrabold text-violet-950 truncate">
              Rajpriya
            </span>
          </div>

          <div className="hidden lg:block text-sm text-slate-500">
            Dehradun Student Services ·{' '}
            <span className="text-slate-900 font-medium">{profile.area || 'All Campus Zones'}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Open notifications"
              className="relative min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-violet-100 bg-[#FAF8FF] text-slate-700 hover:text-violet-950 hover:border-violet-200 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] font-bold bg-violet-900 text-white px-1.5 py-0.5 rounded-md leading-none">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label="Open profile"
              className="min-h-[40px] px-2.5 rounded-xl border border-violet-100 bg-white hover:bg-violet-50 flex items-center gap-2 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-violet-900 text-white text-xs font-bold flex items-center justify-center overflow-hidden">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  profile.name.charAt(0).toUpperCase()
                )}
              </div>
              <span className="hidden sm:inline text-xs font-medium text-slate-800 max-w-[110px] truncate">
                {profile.name.split(' ')[0]}
              </span>
            </button>
          </div>
        </header>

        {/* Email verification reminder (non-blocking for students/providers) */}
        {!emailVerified && (
          <div className="bg-violet-50 border-b border-violet-200 px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-violet-950">
              <MailCheck className="w-4 h-4 text-violet-800 shrink-0" />
              <span>
                Verify your email ({profile.email}) to secure your account.{' '}
                {verifyMsg && <strong className="ml-1">{verifyMsg}</strong>}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResend}
                className="px-3 py-1 rounded-lg bg-white border border-violet-200 text-xs font-medium text-violet-950 hover:bg-violet-100 transition-colors whitespace-nowrap"
              >
                Resend Email
              </button>
              <button
                type="button"
                onClick={handleRefreshVerify}
                className="px-3 py-1 rounded-lg bg-violet-900 text-white text-xs font-medium hover:bg-violet-800 transition-colors whitespace-nowrap"
              >
                I Verified
              </button>
            </div>
          </div>
        )}

        {/* Viewport Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-violet-100 pb-safe"
      >
        <div
          className="grid h-16 items-center"
          style={{ gridTemplateColumns: `repeat(${mobileNavItems.length}, minmax(0, 1fr))` }}
        >
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active =
              currentRoute === item.route ||
              (item.route === 'explore' && currentRoute === 'service-detail');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-violet-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                <span className="text-[10px] font-medium tracking-tight leading-none truncate max-w-[64px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        onMarkRead={onMarkNotificationRead}
        onMarkAllRead={onMarkAllNotificationsRead}
        onSelectNotification={() => {
          setNotifOpen(false);
          if (profile.role === 'customer') onNavigate('bookings');
          if (profile.role === 'provider') onNavigate('provider-bookings');
          if (profile.role === 'admin') onNavigate('admin-bookings');
        }}
      />
    </div>
  );
}
