import { Link } from 'react-router-dom';

// ── Spinner ─────────────────────────────────────────
export function Spinner({ size = 'md' }) {
  const s = { sm:'w-4 h-4 border-2', md:'w-8 h-8 border-4', lg:'w-12 h-12 border-4' };
  return <div className={`${s[size]} border-primary border-t-transparent rounded-full animate-spin`} />;
}

export function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-secondary font-label-bold text-sm tracking-wider animate-pulse">Loading...</p>
      </div>
    </div>
  );
}

// ── Status Badge ─────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    Pending:   'status-pending',
    Accepted:  'status-accepted',
    Preparing: 'status-preparing',
    Ready:     'status-ready',
    Completed: 'status-completed',
    Cancelled: 'status-cancelled',
  };
  const icons = {
    Pending:'schedule', Accepted:'thumb_up', Preparing:'soup_kitchen',
    Ready:'check_circle', Completed:'done_all', Cancelled:'cancel',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${map[status] || 'status-pending'}`}>
      <span className="material-symbols-outlined text-sm">{icons[status] || 'schedule'}</span>
      {status}
    </span>
  );
}

// ── Error ────────────────────────────────────────────
export function ErrorMessage({ message }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-error-container/30 border border-error/10 rounded-2xl text-error text-sm font-medium">
      <span className="material-symbols-outlined flex-shrink-0">error</span>
      {message}
    </div>
  );
}

// ── Empty State ──────────────────────────────────────
export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-5 text-center">
      <div className="w-24 h-24 rounded-3xl bg-primary/5 border border-primary/10 flex items-center justify-center">
        <span className="material-symbols-outlined text-4xl text-primary">{icon}</span>
      </div>
      <div>
        <p className="font-bold text-on-surface text-xl">{title}</p>
        {subtitle && <p className="text-secondary text-sm mt-1 font-medium">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ── Skeleton ─────────────────────────────────────────
export function SkeletonCard() {
  return (
    <div className="glass-card rounded-3xl overflow-hidden">
      <div className="h-48 shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-5 shimmer rounded-full w-3/4" />
        <div className="h-3 shimmer rounded-full w-1/2" />
        <div className="h-3 shimmer rounded-full w-2/3" />
        <div className="h-9 shimmer rounded-full mt-2" />
      </div>
    </div>
  );
}

// ── Input ────────────────────────────────────────────
export function Input({ label, error, icon, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-bold text-on-surface-variant tracking-wide">{label}</label>}
      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-secondary text-xl pointer-events-none">{icon}</span>
        )}
        <input
          className={`w-full ${icon ? 'pl-11' : 'pl-4'} pr-4 py-3.5 bg-white border border-outline-variant rounded-xl text-on-surface placeholder:text-secondary/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all font-medium text-sm ${error ? 'border-error focus:border-error focus:ring-error/10' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs font-medium text-error flex items-center gap-1"><span className="material-symbols-outlined text-sm">error</span>{error}</p>}
    </div>
  );
}

// ── Button ────────────────────────────────────────────
export function Button({ variant = 'primary', size = 'md', loading, children, className = '', ...props }) {
  const v = {
    primary: 'bg-primary text-on-primary hover:bg-primary/90 shadow-lg shadow-primary/20',
    secondary: 'bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80',
    outline: 'border-2 border-outline-variant text-on-surface hover:border-primary hover:text-primary bg-transparent',
    ghost: 'text-on-surface hover:bg-surface-container-high bg-transparent',
    error: 'bg-error text-white hover:bg-error/90',
  };
  const s = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };
  return (
    <button
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 font-bold rounded-full transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${v[variant]} ${s[size]} ${className}`}
      {...props}
    >
      {loading && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin flex-shrink-0" />}
      {children}
    </button>
  );
}

// ── Modal ─────────────────────────────────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="glass-card rounded-3xl shadow-2xl w-full max-w-md fade-up border border-white/50">
          <div className="flex items-center justify-between px-6 py-5 border-b border-outline-variant/20">
            <h3 className="font-bold text-on-surface text-lg">{title}</h3>
            <button onClick={onClose} className="w-9 h-9 rounded-full hover:bg-surface-container flex items-center justify-center transition-colors">
              <span className="material-symbols-outlined text-secondary text-xl">close</span>
            </button>
          </div>
          <div className="px-6 py-5">{children}</div>
        </div>
      </div>
    </>
  );
}

// ── Bottom Nav ────────────────────────────────────────
export function BottomNav({ active }) {
  const items = [
    { icon:'home', label:'Home', to:'/' },
    { icon:'storefront', label:'Outlets', to:'/' },
    { icon:'shopping_cart', label:'Cart', to:null, isCart:true },
    { icon:'receipt_long', label:'Orders', to:'/my-orders' },
    { icon:'person', label:'Profile', to:'/profile' },
  ];
  return (
    <nav className="md:hidden fixed bottom-0 w-full z-50 glass-nav border-t border-outline-variant/30 shadow-[0_-4px_24px_rgba(153,71,0,0.08)] rounded-t-2xl h-20 pb-safe px-4 flex justify-around items-center">
      {items.map(item => (
        item.isCart ? (
          <div key="cart" className="relative -mt-10">
            <button className="w-14 h-14 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-[0_8px_24px_rgba(153,71,0,0.4)] border-4 border-background pulse-glow">
              <span className="material-symbols-outlined text-2xl">shopping_cart</span>
            </button>
          </div>
        ) : (
          <Link key={item.label} to={item.to} className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${active === item.label ? 'text-primary' : 'text-secondary hover:text-on-surface'}`}>
            <span className={`material-symbols-outlined text-2xl ${active === item.label ? 'material-symbols-filled' : ''}`}>{item.icon}</span>
            <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
            {active === item.label && <span className="w-1 h-1 bg-primary rounded-full mt-0.5" />}
          </Link>
        )
      ))}
    </nav>
  );
}
