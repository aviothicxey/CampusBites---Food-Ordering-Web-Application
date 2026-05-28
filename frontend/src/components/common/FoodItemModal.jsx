import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function FoodItemModal({ item, onClose }) {
  const { user, isAdmin } = useAuth();
  const { addToCart, setCartOpen } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [spice, setSpice] = useState('Medium');
  const [addons, setAddons] = useState([]);

  if (!item) return null;

  const ADDONS = [
    { id: 'extra-cheese', label: 'Extra Cheese', price: 20 },
    { id: 'sauce', label: 'Extra Sauce', price: 10 },
    { id: 'herbs', label: 'Fresh Herbs', price: 0 },
  ];

  const toggleAddon = (id) => setAddons(a => a.includes(id) ? a.filter(x => x !== id) : [...a, id]);
  const addonsTotal = ADDONS.filter(a => addons.includes(a.id)).reduce((s, a) => s + a.price, 0);
  const total = (parseFloat(item.price) + addonsTotal) * qty;

  const handleAdd = async () => {
    if (!user) { onClose(); navigate('/login'); return; }
    if (isAdmin) { toast.error('Admins cannot place orders'); return; }
    setAdding(true);
    const ok = await addToCart(item._id, qty);
    setAdding(false);
    if (ok) { onClose(); setCartOpen(true); }
  };

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-inverse-surface/40 backdrop-blur-md" onClick={onClose} />
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <div className="relative w-full max-w-lg bg-white rounded-[2rem] overflow-hidden shadow-2xl max-h-[90vh] flex flex-col fade-up">
          {/* Close */}
          <button onClick={onClose} className="absolute top-4 right-4 z-10 w-10 h-10 glass-card rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors border border-white/30">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>

          {/* Scrollable content */}
          <div className="overflow-y-auto flex-1 no-scrollbar">
            {/* Hero image */}
            <div className="relative h-64 w-full bg-primary/5">
              {item.image
                ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-7xl text-primary/20">lunch_dining</span>
                  </div>}
              <div className="absolute bottom-4 left-4 flex gap-2">
                <span className="glass-card px-3 py-1 rounded-full font-bold text-xs text-primary flex items-center gap-1 border border-white/30">
                  <span className="material-symbols-outlined text-sm material-symbols-filled text-tertiary-container">star</span>4.8
                </span>
                <span className="px-3 py-1 bg-green-500/10 backdrop-blur-md border border-green-500/20 rounded-full font-bold text-xs text-green-700 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500" />Veg
                </span>
              </div>
            </div>

            {/* Details */}
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h1 className="font-extrabold text-xl text-on-surface mb-1">{item.name}</h1>
                  <div className="flex items-center gap-2 text-xs text-secondary font-bold">
                    <span className="material-symbols-outlined text-sm text-tertiary">local_fire_department</span>
                    <span className="text-tertiary">350 kcal</span>
                    <span className="text-outline">•</span>
                    <span>15-20 mins</span>
                  </div>
                </div>
                <span className="font-extrabold text-2xl text-primary">₹{item.price}</span>
              </div>

              {item.description && (
                <p className="text-secondary text-sm font-medium mb-5 leading-relaxed">{item.description}</p>
              )}

              {/* Spice level */}
              <div className="mb-5">
                <h3 className="font-bold text-base text-on-surface mb-3">Spice Level</h3>
                <div className="flex gap-3">
                  {['Mild', 'Medium', 'Extra Hot'].map(s => (
                    <button key={s} onClick={() => setSpice(s)}
                      className={`flex-1 py-2.5 rounded-xl border-2 font-bold text-xs transition-all ${
                        spice === s ? 'border-primary bg-primary/5 text-primary' : 'border-outline-variant text-secondary hover:bg-surface-container-high'
                      }`}>{s}</button>
                  ))}
                </div>
              </div>

              {/* Add-ons */}
              <div className="mb-2">
                <h3 className="font-bold text-base text-on-surface mb-3">Extra Toppings</h3>
                <div className="space-y-2">
                  {ADDONS.map(addon => (
                    <label key={addon.id} onClick={() => toggleAddon(addon.id)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all ${
                        addons.includes(addon.id) ? 'bg-primary/10 border border-primary/20' : 'bg-surface-container-low hover:bg-surface-container border border-transparent'
                      }`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                          addons.includes(addon.id) ? 'border-primary bg-primary' : 'border-outline-variant'
                        }`}>
                          {addons.includes(addon.id) && <span className="material-symbols-outlined text-on-primary text-sm">check</span>}
                        </div>
                        <span className={`font-medium text-sm ${addons.includes(addon.id) ? 'text-on-primary-container font-bold' : 'text-on-surface'}`}>{addon.label}</span>
                      </div>
                      <span className={`font-bold text-xs ${addons.includes(addon.id) ? 'text-primary' : 'text-secondary'}`}>
                        {addon.price === 0 ? 'Free' : `+₹${addon.price}`}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Special instructions */}
              <div className="mt-4">
                <h3 className="font-bold text-base text-on-surface mb-2">Special Instructions</h3>
                <textarea className="w-full bg-surface-container rounded-2xl border-none focus:ring-2 focus:ring-primary/20 p-4 font-medium text-sm text-on-surface-variant h-20 resize-none" placeholder="e.g. No onions, extra crispy..." />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-5 glass-nav border-t border-outline-variant/10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-bold text-[10px] text-secondary uppercase tracking-wider">Total</p>
                <p className="font-extrabold text-xl text-on-surface">₹{total.toFixed(2)}</p>
              </div>
              <div className="flex items-center bg-surface-container rounded-full p-1 border border-outline-variant/20">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center text-secondary hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <span className="px-4 font-extrabold text-base text-on-surface">{qty}</span>
                <button onClick={() => setQty(q => q + 1)}
                  className="w-9 h-9 flex items-center justify-center text-secondary hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
            </div>
            <button onClick={handleAdd} disabled={adding || !item.available}
              className="w-full bg-primary-container hover:bg-primary py-4 rounded-2xl text-on-primary font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50">
              {adding
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <span className="material-symbols-outlined">shopping_bag</span>}
              {item.available ? `Add to Cart · ₹${total.toFixed(2)}` : 'Currently Unavailable'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
