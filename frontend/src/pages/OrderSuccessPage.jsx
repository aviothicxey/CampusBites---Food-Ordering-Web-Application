import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserOrders } from '../api/services';

export default function OrderSuccessPage() {
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    getUserOrders().then(r => {
      const orders = r.data.data || r.data.orders || r.data || [];
      if (orders.length > 0) setOrder(orders[0]);
    }).catch(() => {});
  }, []);

  const tokenNum = order?._id?.slice(-3).toUpperCase() || '---';

  return (
    <div className="bg-background min-h-screen flex flex-col items-center">
      {/* Confetti decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="absolute w-3 h-3 rounded-sm animate-bounce"
            style={{
              top: `${Math.random()*60+5}%`,
              left: `${Math.random()*90+5}%`,
              background: ['#994700','#e7892f','#ffb68b','#ffdbc8'][i%4],
              animationDelay: `${i*0.2}s`,
              animationDuration: `${2+Math.random()*2}s`,
              opacity: 0.6,
              borderRadius: i%3===0 ? '50%' : '4px',
            }}
          />
        ))}
      </div>

      <main className="relative z-10 flex-grow w-full max-w-lg mt-24 mb-32 px-5 flex flex-col items-center gap-5">
        {/* Success animation */}
        <section className="flex flex-col items-center text-center gap-3 py-6">
          <div className="w-24 h-24 bg-primary-container rounded-full flex items-center justify-center shadow-lg shadow-primary/20 mb-2 pulse-glow">
            <span className="material-symbols-outlined text-on-primary text-5xl" style={{fontVariationSettings:"'FILL' 1"}}>check_circle</span>
          </div>
          <h1 className="font-bold text-3xl text-on-surface">Order Confirmed!</h1>
          <p className="text-secondary text-base">Your meal is being prepared fresh for you.</p>
        </section>

        {/* Token number */}
        <div className="w-full bg-white p-6 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.04)] border border-outline-variant/10 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-primary-container" />
          <p className="font-bold text-xs text-secondary uppercase tracking-widest mb-2">Token Number</p>
          <h2 className="font-extrabold text-6xl text-primary mb-2">#{tokenNum}</h2>
          <div className="inline-flex items-center gap-2 bg-primary/5 px-4 py-2 rounded-full">
            <span className="material-symbols-outlined text-primary text-sm">schedule</span>
            <span className="font-bold text-xs text-primary">Est. prep: 12-15 mins</span>
          </div>
        </div>

        {/* QR Code placeholder */}
        <div className="w-full bg-white p-8 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.04)] flex flex-col items-center gap-4">
          <p className="font-bold text-base text-on-surface">Scan for Pickup</p>
          <div className="p-4 bg-white border-4 border-primary/10 rounded-2xl">
            {/* QR grid placeholder */}
            <svg width="160" height="160" viewBox="0 0 160 160">
              <rect width="160" height="160" fill="white"/>
              {/* Simplified QR pattern */}
              <rect x="10" y="10" width="50" height="50" rx="4" fill="none" stroke="#994700" strokeWidth="4"/>
              <rect x="22" y="22" width="26" height="26" rx="2" fill="#994700"/>
              <rect x="100" y="10" width="50" height="50" rx="4" fill="none" stroke="#994700" strokeWidth="4"/>
              <rect x="112" y="22" width="26" height="26" rx="2" fill="#994700"/>
              <rect x="10" y="100" width="50" height="50" rx="4" fill="none" stroke="#994700" strokeWidth="4"/>
              <rect x="22" y="112" width="26" height="26" rx="2" fill="#994700"/>
              {/* Center dots */}
              {[70,80,90].flatMap(x => [70,80,90].map(y => (
                <rect key={`${x}-${y}`} x={x} y={y} width="8" height="8" rx="1" fill="#994700" opacity="0.7"/>
              )))}
            </svg>
          </div>
          <p className="text-secondary text-xs text-center">Show this to the outlet staff when collecting</p>
        </div>

        {/* CTA buttons */}
        <div className="w-full grid grid-cols-2 gap-3 mt-2">
          <button onClick={() => navigate('/my-orders')}
            className="py-4 border border-outline-variant/50 rounded-2xl font-bold text-sm text-on-surface hover:bg-surface-container-low transition-colors flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-lg">receipt_long</span> My Orders
          </button>
          <button onClick={() => navigate('/outlets')}
            className="py-4 bg-primary text-on-primary rounded-2xl font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-lg">add</span> Order More
          </button>
        </div>
      </main>
    </div>
  );
}
