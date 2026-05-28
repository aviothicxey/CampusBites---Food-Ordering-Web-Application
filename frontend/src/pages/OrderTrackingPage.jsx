import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOrderById } from '../api/services';
import { PageLoader } from '../components/common/UI';
import toast from 'react-hot-toast';

const STEPS = [
  { key: 'pending',   icon: 'receipt_long',      label: 'Order Placed',       desc: "We've received your order" },
  { key: 'accepted',  icon: 'check_circle',       label: 'Accepted',           desc: 'Chef is reviewing the request' },
  { key: 'preparing', icon: 'restaurant',         label: 'Preparing',          desc: 'Your meal is being cooked now' },
  { key: 'ready',     icon: 'shopping_bag',       label: 'Ready for Pickup',   desc: 'Almost there — walk to the counter!' },
  { key: 'completed', icon: 'task_alt',           label: 'Completed',          desc: 'Enjoy your meal!' },
];
const ORDER_INDEX = { pending:0, accepted:1, preparing:2, ready:3, completed:4, cancelled:-1 };

function normalizeStatus(order) {
  const status = order?.status || order?.orderStatus || 'pending';
  return String(status).toLowerCase();
}

export default function OrderTrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    const load = () => getOrderById(id)
      .then(r => setOrder(r.data.data || r.data.order || r.data))
      .catch(() => toast.error('Failed to load order'));

    load().finally(() => setLoading(false));
    // Poll every 15s
    intervalRef.current = setInterval(load, 15000);
    return () => clearInterval(intervalRef.current);
  }, [id]);

  // Countdown timer
  useEffect(() => {
    if (!order) return;
    const etaMap = { pending:20, accepted:15, preparing:10, ready:2 };
    const mins = etaMap[normalizeStatus(order)] || 0;
    setTimer(mins * 60);
    const t = setInterval(() => setTimer(p => Math.max(0, p-1)), 1000);
    return () => clearInterval(t);
  }, [order?.status, order?.orderStatus]);

  const fmt = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const status = normalizeStatus(order);
  const curIdx = ORDER_INDEX[status] ?? 0;

  if (loading) return <PageLoader />;
  if (!order) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <p className="font-bold text-on-surface mb-4">Order not found</p>
        <button onClick={() => navigate('/my-orders')} className="text-primary font-bold text-sm hover:underline">← My Orders</button>
      </div>
    </div>
  );

  return (
    <div className="bg-background min-h-screen pb-28">
      <main className="pt-24 pb-8 px-5 max-w-lg mx-auto">
        {/* Header */}
        <section className="mb-6">
          <div className="flex justify-between items-end mb-4">
            <div>
              <h2 className="font-bold text-2xl text-on-surface">Tracking Order</h2>
              <p className="text-secondary text-sm">{order.outletName || 'Campus Outlet'}</p>
            </div>
            <div className="text-right">
              <span className="font-bold text-xs text-primary block uppercase tracking-wider">Token</span>
              <span className="font-extrabold text-3xl text-primary-container">#{order._id?.slice(-3).toUpperCase()}</span>
            </div>
          </div>

          {/* Map placeholder */}
          <div className="relative w-full h-44 rounded-2xl overflow-hidden shadow-sm mb-6 bg-gradient-to-br from-primary/10 to-tertiary-container/20">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg pulse-glow">
                <span className="material-symbols-outlined text-on-primary text-2xl" style={{fontVariationSettings:"'FILL' 1"}}>location_on</span>
              </div>
            </div>
            {/* Grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 400 200">
              {[0,50,100,150,200].map(y => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#994700" strokeWidth="1"/>)}
              {[0,80,160,240,320,400].map(x => <line key={x} x1={x} y1="0" x2={x} y2="200" stroke="#994700" strokeWidth="1"/>)}
            </svg>
            <div className="absolute bottom-4 left-4 glass-panel px-4 py-2 rounded-xl">
              <p className="font-bold text-xs text-on-surface flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                {status === 'ready' ? 'Ready for pickup!' : 'Arriving in ' + Math.ceil(timer/60) + ' mins'}
              </p>
            </div>
          </div>
        </section>

        {/* Progress Card */}
        <section className="glass-panel p-6 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-lg text-on-surface">Order Progress</h3>
            {status !== 'completed' && status !== 'cancelled' && (
              <div className="flex items-center gap-1 text-primary">
                <span className="material-symbols-outlined text-lg">timer</span>
                <span className="font-bold text-sm">{fmt(timer)}</span>
              </div>
            )}
          </div>

          {status === 'cancelled' ? (
            <div className="text-center py-6">
              <span className="material-symbols-outlined text-5xl text-error block mb-3">cancel</span>
              <p className="font-bold text-on-surface">Order Cancelled</p>
              <p className="text-secondary text-sm mt-1">This order was cancelled.</p>
            </div>
          ) : (
            <div className="space-y-0 relative">
              {/* Vertical line */}
              <div className="absolute left-[15px] top-4 bottom-4 w-1 bg-surface-container-high rounded-full">
                <div className="w-full bg-primary rounded-full transition-all duration-700"
                  style={{height:`${(curIdx / (STEPS.length-1)) * 100}%`}} />
              </div>

              {STEPS.map((step, i) => {
                const done = i < curIdx;
                const active = i === curIdx;
                const future = i > curIdx;
                return (
                  <div key={step.key} className={`relative flex items-start gap-6 pb-8 last:pb-0 ${future ? 'opacity-40' : ''}`}>
                    <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shadow-sm flex-shrink-0 ${
                      done ? 'bg-primary' : active ? 'bg-primary-container ring-4 ring-primary-container/20' : 'bg-surface-container-high'
                    }`}>
                      <span className={`material-symbols-outlined text-sm ${done || active ? 'text-white' : 'text-secondary'}`}
                        style={done ? {fontVariationSettings:"'FILL' 1"} : {}}>
                        {done ? 'check' : step.icon}
                      </span>
                    </div>
                    <div>
                      <h4 className={`font-bold text-sm ${active ? 'text-primary' : 'text-on-surface'}`}>{step.label}</h4>
                      <p className="text-secondary text-xs">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Order items summary */}
        {order.items?.length > 0 && (
          <section className="mt-4 glass-card p-5 rounded-2xl border border-outline-variant/10">
            <h3 className="font-bold text-sm text-on-surface mb-3">Order Summary</h3>
            <div className="space-y-2">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-sm">
                  <span className="text-on-surface font-medium">{item.name} × {item.quantity}</span>
                  <span className="font-bold text-primary">₹{(item.price * item.quantity).toFixed(0)}</span>
                </div>
              ))}
              <div className="border-t border-outline-variant/20 pt-2 mt-2 flex justify-between font-bold">
                <span className="text-on-surface">Total</span>
                <span className="text-primary">₹{order.totalPrice}</span>
              </div>
            </div>
          </section>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={() => navigate('/my-orders')}
            className="py-3 border border-outline-variant/50 rounded-xl font-bold text-sm text-on-surface hover:bg-surface-container-low transition-colors flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-lg">arrow_back</span> My Orders
          </button>
          {status === 'completed' && (
            <button onClick={() => navigate('/outlets')}
              className="py-3 bg-primary text-on-primary rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-95">
              <span className="material-symbols-outlined text-lg">add</span> Order Again
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
