import React from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectNotification?: (notif: AppNotification) => void;
}

function formatTime(ts: unknown): string {
  if (!ts) return 'Just now';
  try {
    const d =
      typeof (ts as { toDate?: () => Date }).toDate === 'function'
        ? (ts as { toDate: () => Date }).toDate()
        : new Date(String(ts));
    if (Number.isNaN(d.getTime())) return 'Recent';
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

export function NotificationDrawer({
  open,
  onClose,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onSelectNotification,
}: NotificationDrawerProps) {
  if (!open) return null;

  const sorted = [...notifications].sort((a, b) => {
    const aMs = (a.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
    const bMs = (b.createdAt as { toMillis?: () => number })?.toMillis?.() ?? 0;
    return bMs - aMs;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-md bg-white h-full border-l border-violet-100 flex flex-col shadow-xl">
        <div className="px-5 py-4 border-b border-violet-100 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Notifications</h2>
            <p className="text-xs text-slate-500">
              {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-violet-900 bg-violet-50 hover:bg-violet-100 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-500 hover:bg-violet-50 hover:text-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-violet-100">
          {sorted.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-800 flex items-center justify-center mx-auto mb-3">
                <Bell className="w-5 h-5" />
              </div>
              <p className="font-display text-sm font-semibold text-slate-900 mb-1">
                No notifications yet
              </p>
              <p className="text-xs text-slate-500">
                Booking confirmations, status updates, and listing approvals appear here.
              </p>
            </div>
          ) : (
            sorted.map((notif) => (
              <button
                key={notif.notificationId}
                type="button"
                onClick={() => {
                  if (!notif.read) onMarkRead(notif.notificationId);
                  if (onSelectNotification) onSelectNotification(notif);
                }}
                className={`w-full text-left px-5 py-4 transition-colors hover:bg-[#FAF8FF] ${
                  notif.read ? 'bg-white' : 'bg-violet-50/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-slate-900">{notif.title}</span>
                  {!notif.read && (
                    <span className="text-[11px] font-semibold text-violet-800 shrink-0">
                      New
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-1.5">{notif.message}</p>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {formatTime(notif.createdAt)}
                </span>
              </button>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
