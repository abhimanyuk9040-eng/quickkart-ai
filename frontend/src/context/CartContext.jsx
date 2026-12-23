import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  mrpTotal: 0,
  subtotal: 0,
  productDiscount: 0,
  coupon: null,
  couponDiscount: 0,
  deliveryFee: 0,
  freeDeliveryThreshold: 299,
  amountForFreeDelivery: 299,
  handlingFee: 0,
  totalAmount: 0,
  totalSavings: 0,
  etaMinutes: 12,
};

export function CartProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || user?.role !== 'customer') {
      setCart(EMPTY_CART);
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get('/cart');
      setCart(data.cart || EMPTY_CART);
    } catch {
      // ignore initial error when backend/db unreachable
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const getItemQuantity = useCallback(
    (productId) => {
      const found = cart.items.find((item) => Number(item.product_id) === Number(productId));
      return found ? Number(found.quantity) : 0;
    },
    [cart.items]
  );

  const addItem = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      toast.error('Please login as a customer to add items to your cart.');
      return false;
    }
    if (user?.role !== 'customer') {
      toast.error('Switch to a customer account to shop.');
      return false;
    }
    try {
      const { data } = await api.post('/cart/add', { product_id: productId, quantity });
      setCart(data.cart);
      toast.success(data.message || 'Added to cart', { id: `cart-${productId}` });
      return true;
    } catch (err) {
      toast.error(err.userMessage || 'Could not add item.');
      return false;
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!isAuthenticated) return false;
    try {
      const { data } = await api.put('/cart/update', { product_id: productId, quantity });
      setCart(data.cart);
      return true;
    } catch (err) {
      toast.error(err.userMessage || 'Could not update quantity.');
      return false;
    }
  };

  const removeItem = async (productId) => {
    if (!isAuthenticated) return false;
    try {
      const { data } = await api.delete('/cart/remove', { data: { product_id: productId } });
      setCart(data.cart);
      toast.success('Removed from cart.');
      return true;
    } catch (err) {
      toast.error(err.userMessage || 'Could not remove item.');
      return false;
    }
  };

  const applyCoupon = async (code) => {
    try {
      const { data } = await api.post('/cart/coupon', { code });
      setCart(data.cart);
      toast.success(data.message);
      return { success: true };
    } catch (err) {
      toast.error(err.userMessage || 'Invalid coupon.');
      return { success: false, message: err.userMessage };
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await api.delete('/cart/clear');
      setCart(data.cart || EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        isDrawerOpen,
        setIsDrawerOpen,
        fetchCart,
        getItemQuantity,
        addItem,
        updateQuantity,
        removeItem,
        applyCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
