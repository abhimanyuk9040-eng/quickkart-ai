import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated || user?.role !== 'customer') {
      setItems([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setItems(data.items || []);
    } catch {}
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isWishlisted = useCallback(
    (productId) => items.some((i) => Number(i.id) === Number(productId)),
    [items]
  );

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please login to save items to your wishlist.');
      return;
    }
    try {
      const { data } = await api.post('/wishlist/toggle', { product_id: productId });
      toast.success(data.message);
      await fetchWishlist();
    } catch (err) {
      toast.error(err.userMessage || 'Could not update wishlist.');
    }
  };

  return (
    <WishlistContext.Provider value={{ items, fetchWishlist, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
