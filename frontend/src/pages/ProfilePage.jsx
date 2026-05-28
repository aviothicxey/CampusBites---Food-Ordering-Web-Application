import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function SettingRow({ icon, label, onClick, color = 'text-primary', bg = 'bg-primary/10', danger }) {
  return (
    <button onClick={onClick}
      className={`flex items-center justify-between p-4 rounded-xl hover:bg-surface-container-high/50 transition-all group w-full text-left ${danger ? 'hover:bg-error-container/20' : ''}`}>
      <div className="flex items-center gap-4">
        <span className={`material-symbols-outlined ${color} ${bg} p-2.5 rounded-xl text-xl`}>{icon}</span>
        <span className={`font-medium text-sm ${danger ? 'text-error' : 'text-on-surface'}`}>{label}</span>
      </div>
      <span className="material-symbols-outlined text-secondary group-hover:translate-x-1 transition-transform text-xl">chevron_right</span>
    </button>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || 'U';

  return (
    <div className="bg-background min-h-screen pb-32">
      <main className="pt-24 pb-8 px-5 md:px-10 max-w-4xl mx-auto">
        {/* Profile Hero */}
        <section className="mb-5 fade-up">
          <div className="glass-card rounded-3xl p-6 flex flex-col md:flex-row items-center gap-6 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
            <div className="relative">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-white shadow-lg bg-primary/10 flex items-center justify-center">
                {user?.avatar
                  ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  : <span className="font-extrabold text-3xl text-primary">{initials}</span>}
              </div>
              <button className="absolute bottom-0 right-0 bg-primary p-2 rounded-full text-on-primary shadow-md hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-lg">edit</span>
              </button>
            </div>

            <div className="text-center md:text-left flex-grow">
              <h2 className="font-bold text-2xl text-on-surface">{user?.name || 'Student'}</h2>
              <p className="text-secondary text-sm">{user?.email}</p>
              <div className="mt-3 flex flex-wrap justify-center md:justify-start gap-2">
                <span className="px-3 py-1 bg-primary/10 text-primary font-bold text-xs rounded-full border border-primary/20 capitalize">
                  {user?.role || 'Student'}
                </span>
                <span className="px-3 py-1 bg-tertiary-container/20 text-on-tertiary-container font-bold text-xs rounded-full border border-tertiary-container/20">
                  Premium Member
                </span>
              </div>
            </div>

            <div className="hidden md:block">
              <div className="bg-primary-container/10 p-4 rounded-2xl border border-primary-container/20 text-center">
                <p className="font-bold text-xs text-primary uppercase tracking-wider">Wallet</p>
                <p className="font-bold text-2xl text-primary">₹0</p>
              </div>
            </div>
          </div>
        </section>

        {/* Settings Bento */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Account Settings */}
          <div className="glass-card rounded-2xl p-4 flex flex-col gap-1">
            <h3 className="font-bold text-xs text-on-surface-variant px-2 mb-2 uppercase tracking-wider">Account Settings</h3>
            <SettingRow icon="payments" label="Payment Methods" onClick={() => {}} />
            <SettingRow icon="notifications" label="Notifications" onClick={() => navigate('/notifications')} />
            <SettingRow icon="lock" label="Security & Password" onClick={() => {}} color="text-secondary" bg="bg-secondary-container/30" />
          </div>

          {/* Activity */}
          <div className="glass-card rounded-2xl p-4 flex flex-col gap-1">
            <h3 className="font-bold text-xs text-on-surface-variant px-2 mb-2 uppercase tracking-wider">Activity</h3>
            <SettingRow icon="receipt_long" label="Order History" onClick={() => navigate('/my-orders')} />
            <SettingRow icon="favorite" label="Saved Items" onClick={() => {}} color="text-error" bg="bg-error-container/20" />
            <SettingRow icon="star" label="Ratings & Reviews" onClick={() => {}} color="text-tertiary" bg="bg-tertiary/10" />
          </div>

          {/* Support */}
          <div className="glass-card rounded-2xl p-4 flex flex-col gap-1">
            <h3 className="font-bold text-xs text-on-surface-variant px-2 mb-2 uppercase tracking-wider">Preferences & Support</h3>
            <SettingRow icon="help" label="Help Center" onClick={() => {}} color="text-secondary" bg="bg-secondary-container/30" />
            <SettingRow icon="info" label="About CampusBites" onClick={() => {}} color="text-secondary" bg="bg-secondary-container/30" />
          </div>

          {/* Danger zone */}
          <div className="glass-card rounded-2xl p-4 flex flex-col gap-1">
            <h3 className="font-bold text-xs text-on-surface-variant px-2 mb-2 uppercase tracking-wider">Account</h3>
            <SettingRow icon="logout" label="Logout" onClick={() => setShowLogoutConfirm(true)} color="text-error" bg="bg-error-container/20" danger />
          </div>
        </div>
      </main>

      {/* Logout confirm modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center px-5">
          <div className="glass-panel rounded-3xl p-8 max-w-sm w-full shadow-[0_20px_40px_rgba(0,0,0,0.15)]">
            <div className="w-16 h-16 bg-error-container/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-error text-3xl">logout</span>
            </div>
            <h3 className="font-bold text-xl text-on-surface text-center mb-2">Log out?</h3>
            <p className="text-secondary text-sm text-center mb-6">You'll need to log back in to place orders.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-3 border border-outline-variant/50 rounded-xl font-bold text-sm text-on-surface hover:bg-surface-container-low transition-colors">
                Cancel
              </button>
              <button onClick={handleLogout}
                className="flex-1 py-3 bg-error text-on-error rounded-xl font-bold text-sm shadow-md active:scale-95 transition-all">
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
