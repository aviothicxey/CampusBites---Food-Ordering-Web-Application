import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, setCartOpen } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.items?.reduce((s, i) => s + i.quantity, 0) || 0;
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '';

  // Don't show on auth pages or admin pages
  if (['/login','/signup'].includes(pathname)) return null;
  if (pathname.startsWith('/admin') || pathname.startsWith('/superadmin')) return null;

  const isActive = (p) => pathname === p || (p !== '/' && pathname.startsWith(p));

  return (
    <>
      {/* Desktop / Top Nav */}
      <nav className="fixed top-0 w-full z-50 bg-surface/70 backdrop-blur-xl border-b border-outline-variant/20 shadow-[0_8px_32px_rgba(0,0,0,0.04)] h-16 flex justify-between items-center px-5 md:px-10">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <Link to="/" className="font-extrabold text-xl text-primary tracking-tight">CampusBites</Link>
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {[
            { to: '/', label: 'Home' },
            { to: '/outlets', label: 'Outlets' },
            ...(user ? [{ to: '/my-orders', label: 'Orders' }] : []),
          ].map(({ to, label }) => (
            <Link key={to} to={to}
              className={`font-bold text-xs tracking-wider uppercase transition-colors ${isActive(to) ? 'text-primary' : 'text-secondary hover:text-primary'}`}>
              {label}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <button onClick={() => navigate('/search')} className="p-2 rounded-full hover:bg-primary/10 transition-colors hidden md:flex">
            <span className="material-symbols-outlined text-secondary text-xl">search</span>
          </button>

          {user ? (
            <>
              {/* Notifications */}
              <button onClick={() => navigate('/notifications')} className="p-2 rounded-full hover:bg-primary/10 transition-colors hidden md:flex">
                <span className="material-symbols-outlined text-primary text-xl">notifications</span>
              </button>

              {/* Cart */}
              {user.role === 'student' && (
                <button onClick={() => setCartOpen(true)} className="relative p-2 rounded-full hover:bg-primary/10 transition-colors">
                  <span className="material-symbols-outlined text-secondary text-xl">shopping_cart</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-on-primary text-[10px] font-bold rounded-full flex items-center justify-center shadow">{cartCount}</span>
                  )}
                </button>
              )}

              {/* Avatar */}
              <div className="relative group hidden md:block">
                <button className="w-9 h-9 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center font-bold text-primary text-sm hover:border-primary/50 transition-all overflow-hidden">
                  {user.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover"/> : initials}
                </button>
                {/* Dropdown */}
                <div className="absolute right-0 top-full mt-2 w-52 glass-panel rounded-2xl shadow-xl border border-white/50 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <div className="px-4 py-3 border-b border-outline-variant/10">
                    <p className="font-bold text-sm text-on-surface truncate">{user.name}</p>
                    <p className="text-xs text-secondary capitalize">{user.role}</p>
                  </div>
                  {[
                    ...(user.role === 'student' ? [{ icon: 'receipt_long', label: 'My Orders', to: '/my-orders' }] : []),
                    ...(user.role === 'student' ? [{ icon: 'person', label: 'Profile', to: '/profile' }] : []),
                    ...(user.role === 'admin' || user.role === 'superadmin' ? [{ icon: 'admin_panel_settings', label: user.role === 'superadmin' ? 'Super Admin' : 'Admin Panel', to: user.role === 'superadmin' ? '/superadmin' : '/admin' }] : []),
                  ].map(item => (
                    <Link key={item.to} to={item.to} className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-container-low transition-colors text-on-surface text-sm font-medium">
                      <span className="material-symbols-outlined text-secondary text-lg">{item.icon}</span>{item.label}
                    </Link>
                  ))}
                  <div className="border-t border-outline-variant/10 mt-1">
                    <button onClick={() => { logout(); navigate('/'); }}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-error-container/20 transition-colors text-error text-sm font-medium w-full">
                      <span className="material-symbols-outlined text-lg">logout</span>Logout
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <button onClick={() => navigate('/login')}
              className="bg-primary text-on-primary px-5 py-2 rounded-full font-bold text-xs shadow-md hover:scale-105 active:scale-95 transition-all">
              Login
            </button>
          )}
        </div>
      </nav>

      {/* Bottom Nav (Mobile only) */}
      <footer className="md:hidden fixed bottom-0 w-full z-50 bg-surface/80 backdrop-blur-lg border-t border-outline-variant/30 shadow-[0_-4px_24px_rgba(153,71,0,0.08)] rounded-t-xl h-20 pb-safe px-4 flex justify-around items-center">
        {[
          { to: '/', icon: 'home', label: 'Home' },
          { to: '/outlets', icon: 'storefront', label: 'Outlets' },
        ].map(({ to, icon, label }) => (
          <Link key={to} to={to}
            className={`flex flex-col items-center justify-center gap-0.5 transition-all ${isActive(to) ? 'text-primary after:content-[""] after:w-1 after:h-1 after:bg-primary after:rounded-full after:mt-0.5' : 'text-secondary'}`}>
            <span className="material-symbols-outlined text-2xl">{icon}</span>
            <span className="font-bold text-[10px]">{label}</span>
          </Link>
        ))}

        {/* Cart FAB */}
        <div className="relative -mt-10">
          <button onClick={() => user ? (user.role === 'student' ? setCartOpen(true) : null) : navigate('/login')}
            className="w-14 h-14 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-[0_8px_24px_rgba(153,71,0,0.4)] border-4 border-background relative">
            <span className="material-symbols-outlined text-2xl">shopping_cart</span>
            {cartCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-on-error text-[9px] font-bold rounded-full flex items-center justify-center">{cartCount}</span>}
          </button>
        </div>

        <Link to={user ? '/my-orders' : '/login'}
          className={`flex flex-col items-center justify-center gap-0.5 transition-all ${isActive('/my-orders') ? 'text-primary' : 'text-secondary'}`}>
          <span className="material-symbols-outlined text-2xl">local_shipping</span>
          <span className="font-bold text-[10px]">Orders</span>
        </Link>

        <Link to={user ? '/profile' : '/login'}
          className={`flex flex-col items-center justify-center gap-0.5 transition-all ${isActive('/profile') ? 'text-primary' : 'text-secondary'}`}>
          <span className="material-symbols-outlined text-2xl">person</span>
          <span className="font-bold text-[10px]">Profile</span>
        </Link>
      </footer>
    </>
  );
}
