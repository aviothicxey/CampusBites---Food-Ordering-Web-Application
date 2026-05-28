import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function CartSidebar() {
  const { cart, cartOpen, setCartOpen, updateItem, removeItem, clearCartItems } = useCart();
  const navigate = useNavigate();

  if (!cartOpen) return null;

  const items = cart.items || [];
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + gst;

  const handleCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" onClick={() => setCartOpen(false)} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-surface/96 backdrop-blur-2xl shadow-[0_0_60px_rgba(0,0,0,0.12)] z-50 flex flex-col slide-in-right border-l border-outline-variant/20">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-outline-variant/15">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">shopping_bag</span>
            </div>
            <div>
              <h3 className="font-bold text-base text-on-surface">Your Cart</h3>
              <p className="text-secondary text-xs">{items.length} item{items.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button onClick={clearCartItems}
                className="text-secondary hover:text-error transition-colors font-bold text-xs px-3 py-1.5 rounded-lg hover:bg-error-container/20">
                Clear
              </button>
            )}
            <button onClick={() => setCartOpen(false)}
              className="w-9 h-9 rounded-full hover:bg-surface-container-high flex items-center justify-center transition-colors">
              <span className="material-symbols-outlined text-secondary">close</span>
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-5 text-center">
              <div className="w-24 h-24 bg-primary/5 rounded-3xl flex items-center justify-center">
                <span className="material-symbols-outlined text-5xl text-primary/20">shopping_bag</span>
              </div>
              <div>
                <p className="font-bold text-on-surface text-lg">Your cart is empty</p>
                <p className="text-secondary text-sm mt-1">Add items from an outlet to get started</p>
              </div>
              <button onClick={() => setCartOpen(false)}
                className="bg-primary text-on-primary px-7 py-3 rounded-full font-bold text-sm shadow-md hover:shadow-lg active:scale-95 transition-all">
                Browse Outlets
              </button>
            </div>
          ) : (
            items.map((item, i) => (
              <div key={i} className="flex items-center gap-4 bg-white rounded-2xl p-3 border border-outline-variant/10 shadow-sm">
                {/* Image */}
                <div className="w-16 h-16 rounded-xl bg-primary/5 overflow-hidden flex-shrink-0">
                  {item.image
                    ? <img src={item.image} alt={item.name} className="w-full h-full object-cover"/>
                    : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-primary/30 text-2xl">lunch_dining</span></div>}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-on-surface leading-tight line-clamp-1">{item.name}</h4>
                  <p className="font-bold text-primary text-sm mt-0.5">₹{item.price}</p>
                </div>

                {/* Qty controls */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => item.quantity > 1 ? updateItem(item.menuItemId || item._id, item.quantity - 1) : removeItem(item.menuItemId || item._id)}
                    className="w-7 h-7 rounded-full bg-surface-container-high hover:bg-surface-container-highest flex items-center justify-center transition-colors active:scale-90">
                    <span className="material-symbols-outlined text-sm">{item.quantity > 1 ? 'remove' : 'delete'}</span>
                  </button>
                  <span className="font-bold text-sm text-on-surface w-5 text-center">{item.quantity}</span>
                  <button onClick={() => updateItem(item.menuItemId || item._id, item.quantity + 1)}
                    className="w-7 h-7 rounded-full bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors active:scale-90">
                    <span className="material-symbols-outlined text-sm text-primary">add</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-outline-variant/15 space-y-4 bg-surface-container-low/50">
            {/* Bill summary */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-secondary font-medium">Subtotal</span>
                <span className="font-bold text-on-surface">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-secondary font-medium">GST (5%)</span>
                <span className="font-bold text-on-surface">₹{gst}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-secondary font-medium">Pickup fee</span>
                <span className="font-bold text-green-600">FREE</span>
              </div>
              <div className="flex justify-between border-t border-outline-variant/20 pt-2 mt-1">
                <span className="font-bold text-base text-on-surface">Total</span>
                <span className="font-extrabold text-xl text-primary">₹{total}</span>
              </div>
            </div>

            {/* Checkout button */}
            <button onClick={handleCheckout}
              className="w-full py-4 bg-primary text-on-primary rounded-2xl font-bold text-base shadow-[0_4px_12px_rgba(153,71,0,0.3)] hover:shadow-[0_8px_20px_rgba(153,71,0,0.4)] hover:-translate-y-0.5 active:scale-95 transition-all flex items-center justify-center gap-2">
              <span className="material-symbols-outlined">shopping_bag</span>
              Proceed to Checkout · ₹{total}
            </button>

            <div className="flex items-center justify-center gap-2 text-secondary text-xs">
              <span className="material-symbols-outlined text-sm text-primary">lock</span>
              <span>Secure campus payment</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
