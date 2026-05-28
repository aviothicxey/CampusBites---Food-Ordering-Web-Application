import { useState, useEffect } from 'react';
import { getUserNotifications, markNotificationRead } from '../api/services';

const FILTERS = ['All', 'Order Updates', 'Offers', 'Announcements'];

const TYPE_CONFIG = {
  order:    { icon: 'local_shipping',              label: 'Order Updates',    color: 'text-primary',   bg: 'bg-primary-fixed',   border: 'border-primary' },
  offer:    { icon: 'featured_seasonal_and_gifts', label: 'Offers',           color: 'text-tertiary',  bg: 'bg-tertiary-fixed',  border: 'border-tertiary' },
  announce: { icon: 'campaign',                    label: 'Announcement',     color: 'text-secondary', bg: 'bg-secondary-fixed', border: 'border-secondary' },
  system:   { icon: 'info',                        label: 'System',           color: 'text-secondary', bg: 'bg-secondary-fixed', border: 'border-secondary' },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff/60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.floor(m/60)}h ago`;
  return `${Math.floor(m/1440)}d ago`;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    getUserNotifications()
      .then(r => setNotifications(r.data.data || r.data.notifications || r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? {...n, isRead: true} : n));
    } catch {}
  };

  const displayed = notifications; // Filter by type when BE provides type field

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="bg-background min-h-screen pb-32">
      <main className="pt-24 pb-8 px-5 md:px-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-bold text-3xl text-on-surface">Notifications</h2>
              <p className="text-on-surface-variant text-sm mt-1">Stay updated with your campus cravings</p>
            </div>
            {unreadCount > 0 && (
              <span className="bg-primary text-on-primary text-xs font-bold px-3 py-1 rounded-full">{unreadCount} unread</span>
            )}
          </div>
        </div>

        {/* Filter chips */}
        <div className="flex gap-3 overflow-x-auto pb-3 mb-6 no-scrollbar">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-6 py-2 rounded-full font-bold text-xs whitespace-nowrap transition-all ${filter === f ? 'bg-primary text-on-primary shadow-md' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'}`}>
              {f}
            </button>
          ))}
        </div>

        {/* Notifications list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 flex gap-4">
                <div className="w-12 h-12 rounded-xl shimmer flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 shimmer rounded-full w-1/3" />
                  <div className="h-3 shimmer rounded-full w-full" />
                  <div className="h-3 shimmer rounded-full w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl text-primary/30">notifications_off</span>
            </div>
            <p className="font-bold text-on-surface">No notifications yet</p>
            <p className="text-secondary text-sm mt-1">We'll notify you when your order status changes.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map(n => {
              const type = n.type || 'system';
              const cfg = TYPE_CONFIG[type] || TYPE_CONFIG.system;
              return (
                <div key={n._id} onClick={() => !n.isRead && handleRead(n._id)}
                  className={`glass-card p-5 rounded-2xl flex gap-5 items-start transition-all cursor-pointer relative overflow-hidden ${!n.isRead ? 'shadow-md' : 'opacity-70'}`}>
                  {!n.isRead && <div className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.border} bg-current`} style={{background: 'var(--tw-shadow-color)', backgroundColor: 'currentColor'}} />}
                  <div className={`w-12 h-12 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                    <span className={`material-symbols-outlined ${cfg.color}`}>{cfg.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className={`font-bold text-xs ${cfg.color} uppercase tracking-wider`}>{cfg.label}</span>
                      <span className="text-xs text-on-surface-variant flex-shrink-0 ml-2">{timeAgo(n.createdAt)}</span>
                    </div>
                    <h3 className="font-bold text-sm text-on-surface mb-0.5">{n.title || 'Notification'}</h3>
                    <p className="text-secondary text-xs leading-relaxed line-clamp-2">{n.message}</p>
                  </div>
                  {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
