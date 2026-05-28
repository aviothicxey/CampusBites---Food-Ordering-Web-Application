import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserOrders } from '../api/services';
import { PageLoader } from '../components/common/UI';
import toast from 'react-hot-toast';

const ACTIVE_STATUSES = ['pending','accepted','preparing','ready'];

function normalizeStatus(order) {
  const status = order?.status || order?.orderStatus || 'pending';
  return String(status).toLowerCase();
}

const STATUS_CONFIG = {
  pending:   { label:'Pending',   color:'bg-yellow-100 text-yellow-700',     bar:'bg-yellow-400',     progress:10 },
  accepted:  { label:'Accepted',  color:'bg-blue-100 text-blue-700',         bar:'bg-blue-400',       progress:30 },
  preparing: { label:'Preparing', color:'bg-primary/10 text-primary',        bar:'bg-primary',        progress:60 },
  ready:     { label:'Ready',     color:'bg-green-100 text-green-700',       bar:'bg-green-500',      progress:90 },
  completed: { label:'Completed', color:'bg-purple-100 text-purple-700',     bar:'bg-purple-400',     progress:100 },
  cancelled: { label:'Cancelled', color:'bg-red-100 text-red-700',           bar:'bg-error',          progress:0 },
};

function OrderCard({ order, onTrack, isPast }) {
  const status = normalizeStatus(order);
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const eta = { pending:'~20 mins', accepted:'~15 mins', preparing:'~10 mins', ready:'Ready!', completed:'Done', cancelled:'—' }[status];

  return (
    <div className={`glass-card rounded-2xl overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.04)] group transition-all ${isPast ? 'opacity-80 hover:opacity-100' : 'hover:-translate-y-1'}`}>
      {/* Image area */}
      <div className="relative h-40 bg-gradient-to-br from-primary/10 to-tertiary/10">
        {order.outletImage
          ? <img src={order.outletImage} alt={order.outletName} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-5xl text-primary/20">storefront</span></div>}
        <div className="absolute top-3 left-3 glass-tag px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <span className="material-symbols-outlined text-sm text-tertiary-container" style={{fontVariationSettings:"'FILL' 1"}}>star</span>
          <span className="font-bold text-xs text-on-surface">4.8</span>
        </div>
        <div className={`absolute bottom-3 right-3 px-3 py-1 rounded-full font-bold text-xs shadow-md ${cfg.color}`}>
          {cfg.label}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-base text-on-surface">{order.outletName || 'Campus Outlet'}</h3>
          <span className="font-bold text-primary">₹{order.totalPrice}</span>
        </div>
        <p className="text-secondary text-sm mb-4">{order.items?.length || 0} Items • Order #{order._id?.slice(-4).toUpperCase()}</p>

        {/* Progress bar */}
        {!isPast && (
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 h-2 bg-surface-container rounded-full overflow-hidden">
              <div className={`h-full ${cfg.bar} rounded-full transition-all duration-700`} style={{width:`${cfg.progress}%`}} />
            </div>
            <span className={`font-bold text-xs whitespace-nowrap ${status === 'ready' ? 'text-green-600' : 'text-primary'}`}>{eta}</span>
          </div>
        )}

        <button
          onClick={() => onTrack(order._id)}
          className="w-full py-3 bg-white border border-outline-variant/50 rounded-xl font-bold text-sm text-on-surface hover:bg-surface-container-low transition-colors flex items-center justify-center gap-2 active:scale-95"
        >
          <span className="material-symbols-outlined text-lg">{isPast ? 'receipt_long' : 'map'}</span>
          {isPast ? 'View Details' : 'Track Order'}
        </button>
      </div>
    </div>
  );
}

export default function MyOrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  useEffect(() => {
    getUserOrders()
      .then(r => setOrders(r.data.data || r.data.orders || r.data || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const active = orders.filter(o => ACTIVE_STATUSES.includes(normalizeStatus(o)));
  const past = orders.filter(o => !ACTIVE_STATUSES.includes(normalizeStatus(o)));
  const displayed = tab === 'active' ? active : past;

  if (loading) return <PageLoader />;

  return (
    <div className="bg-background min-h-screen">
      <main className="pt-24 pb-32 px-5 md:px-10 max-w-screen-xl mx-auto">
        {/* Header & Tabs */}
        <div className="mb-6">
          <h2 className="font-bold text-3xl text-on-surface mb-4">My Orders</h2>
          <div className="flex gap-4 border-b border-outline-variant/20">
            {[['active', `Active ${active.length ? `(${active.length})` : ''}`], ['past', 'Past Orders']].map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)}
                className={`pb-3 px-2 font-bold text-sm transition-all ${tab === key ? 'text-primary border-b-2 border-primary' : 'text-secondary hover:text-primary'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {displayed.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl text-primary/30">receipt_long</span>
            </div>
            <h3 className="font-bold text-lg text-on-surface mb-2">
              {tab === 'active' ? 'No active orders' : 'No past orders'}
            </h3>
            <p className="text-secondary text-sm mb-6">
              {tab === 'active' ? "You don't have any orders in progress." : "Your order history will appear here."}
            </p>
            <button onClick={() => navigate('/outlets')} className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
              Browse Outlets
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayed.map(o => (
              <OrderCard key={o._id} order={o} isPast={!ACTIVE_STATUSES.includes(normalizeStatus(o))}
                onTrack={(id) => navigate(`/order/track/${id}`)} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
