import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCart as fetchCart, addToCart as apiAddToCart, updateCartItem as apiUpdate, removeCartItem as apiRemove, clearCart as apiClear } from '../api/services';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, isStudent } = useAuth();
  const [cart, setCart] = useState({ items: [], totalPrice: 0, outletId: null });
  const [loading, setLoading] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const loadCart = useCallback(async () => {
    if (!user || !isStudent) return;
    setLoading(true);
    try {
      const res = await fetchCart();
      setCart(res.data.data || { items: [], totalPrice: 0, outletId: null });
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, [user, isStudent]);

  useEffect(() => { loadCart(); }, [loadCart]);

  const addToCart = async (menuItemId, quantity = 1) => {
    try {
      const res = await apiAddToCart({ menuItemId, quantity });
      setCart(res.data.data);
      toast.success('Added to cart!');
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add item');
      return false;
    }
  };

  const updateItem = async (menuItemId, quantity) => {
    try {
      const res = await apiUpdate({ menuItemId, quantity });
      setCart(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  const removeItem = async (menuItemId) => {
    try {
      const res = await apiRemove({ menuItemId });
      setCart(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove');
    }
  };

  const clearCartItems = async () => {
    try {
      const res = await apiClear();
      setCart(res.data.data);
    } catch (err) {
      toast.error('Failed to clear cart');
    }
  };

  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateItem, removeItem, clearCartItems, loadCart, itemCount, cartOpen, setCartOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
