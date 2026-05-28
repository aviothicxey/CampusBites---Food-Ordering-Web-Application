import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createOrder } from '../api/services';
import toast from 'react-hot-toast';

const TIME_SLOTS = ['Now', '+15 min', '+30 min', '+45 min', '+1 hr'];
const PAYMENT_METHODS = [
  { id: 'COD',  icon: 'payments',                  label: 'Cash on Pickup', sub: 'Pay when you collect' },
  { id: 'UPI',  icon: 'account_balance_wallet',    label: 'UPI / Online',   sub: 'PhonePe, GPay, Paytm' },
  { id: 'CARD', icon: 'credit_card',               label: 'Card',           sub: 'Debit or Credit card' },
];

export default function CheckoutPage() {
  const { cart, clearCartItems } = useCart();
  const navigate = useNavigate();
  const [pickupMode, setPickupMode] = useState('asap');
  const [slotIdx, setSlotIdx] = useState(0);
  const [payMethod, setPayMethod] = useState('COD');
  const [loading, setLoading] = useState(false);

  const hasItems = cart.items?.length > 0;
  if (!hasItems) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5">
      <span className="material-symbols-outlined text-6xl text-primary/20">shopping_cart</span>
      <h2 className="font-bold text-xl text-on-surface">Cart is empty</h2>
      <button onClick={() => navigate('/outlets')} className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold shadow-md">Browse Outlets</button>
    </div>
  );

  const subtotal = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + gst;

  const handleOrder = async () => {
    setLoading(true);
    try {
      await createOrder({ paymentMethod: payMethod });
      await clearCartItems();
      toast.success('Order placed! 🎉');
      navigate('/order-success');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background min-h-screen pb-32">
      <main className="mt-20 px-5 md:px-10 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: selection */}
        <div className="md:col-span-7 space-y-5 pt-4">
          <h2 className="font-bold text-2xl text-on-surface">Checkout</h2>

          {/* Pickup Timing */}
          <section className="glass-card p-6 rounded-2xl border border-outline-variant/10 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
            <div className="flex items-center gap-3 mb-5">
              <span className="material-symbols-outlined text-primary text-xl">schedule</span>
              <h3 className="font-bold text-base text-on-surface">Pickup Timing</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button onClick={() => setPickupMode('asap')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${pickupMode === 'asap' ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant/30 text-secondary hover:border-primary/30'}`}>
                <span className="font-bold text-xs uppercase tracking-wider mb-1">ASAP</span>
                <span className="text-sm">~ 15-20 mins</span>
              </button>
              <button onClick={() => setPickupMode('schedule')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${pickupMode === 'schedule' ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant/30 text-secondary hover:border-primary/30'}`}>
                <span className="font-bold text-xs uppercase tracking-wider mb-1">Schedule</span>
                <span className="text-sm">Pick a slot</span>
              </button>
            </div>
            {pickupMode === 'schedule' && (
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {TIME_SLOTS.map((s, i) => (
                  <button key={s} onClick={() => setSlotIdx(i)}
                    className={`px-4 py-2 rounded-full font-bold text-xs whitespace-nowrap transition-all ${slotIdx === i ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-container text-on-surface-variant hover:border-primary/20 border border-transparent'}`}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="glass-card p-6 rounded-2xl border border-outline-variant/10 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
            <div className="flex items-center gap-3 mb-5">
              <span className="material-symbols-outlined text-primary text-xl">payments</span>
              <h3 className="font-bold text-base text-on-surface">Payment Method</h3>
            </div>
            <div className="space-y-3">
              {PAYMENT_METHODS.map(m => (
                <label key={m.id} onClick={() => setPayMethod(m.id)}
                  className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${payMethod === m.id ? 'border-primary bg-primary/5' : 'border-outline-variant/30 hover:border-primary/30'}`}>
                  <span className={`material-symbols-outlined mr-4 text-xl ${payMethod === m.id ? 'text-primary' : 'text-secondary'}`} style={payMethod===m.id?{fontVariationSettings:"'FILL' 1"}:{}}>{m.icon}</span>
                  <div className="flex-grow">
                    <p className="font-bold text-sm text-on-surface">{m.label}</p>
                    <p className="text-xs text-secondary">{m.sub}</p>
                  </div>
                  {payMethod === m.id && <span className="material-symbols-outlined text-primary">check_circle</span>}
                </label>
              ))}
            </div>
          </section>

          {/* Items */}
          <section className="glass-card p-6 rounded-2xl border border-outline-variant/10">
            <h3 className="font-bold text-sm text-on-surface mb-4">Order Items</h3>
            <div className="space-y-3">
              {cart.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/5 flex-shrink-0 overflow-hidden">
                    {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-primary/30 text-xl">lunch_dining</span></div>}
                  </div>
                  <div className="flex-grow">
                    <p className="font-bold text-sm text-on-surface">{item.name}</p>
                    <p className="text-xs text-secondary">x{item.quantity}</p>
                  </div>
                  <span className="font-bold text-sm text-primary">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: summary */}
        <div className="md:col-span-5">
          <div className="sticky top-24 glass-card p-6 rounded-2xl border border-outline-variant/10 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-5">
            <h3 className="font-bold text-base text-on-surface">Bill Details</h3>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-secondary">Subtotal</span>
                <span className="font-bold text-on-surface">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-secondary">GST (5%)</span>
                <span className="font-bold text-on-surface">₹{gst}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-secondary">Pickup Fee</span>
                <span className="font-bold text-green-600">FREE</span>
              </div>
              <div className="border-t border-outline-variant/20 pt-3 flex justify-between">
                <span className="font-bold text-on-surface">Total</span>
                <span className="font-extrabold text-xl text-primary">₹{total}</span>
              </div>
            </div>

            <div className="bg-primary/5 p-3 rounded-xl flex items-center gap-3 border border-primary/10">
              <span className="material-symbols-outlined text-primary text-lg">bolt</span>
              <div>
                <p className="font-bold text-xs text-primary">Fast Pickup</p>
                <p className="text-xs text-secondary">Ready in ~15 minutes</p>
              </div>
            </div>

            <button onClick={handleOrder} disabled={loading}
              className="w-full py-4 bg-primary text-on-primary rounded-2xl font-bold text-base shadow-[0_4px_12px_rgba(153,71,0,0.3)] hover:shadow-[0_8px_20px_rgba(153,71,0,0.4)] hover:-translate-y-0.5 active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                : <><span className="material-symbols-outlined">shopping_bag</span> Place Order · ₹{total}</>}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
