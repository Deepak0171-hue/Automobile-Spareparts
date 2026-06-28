import { createContext, useContext, useState, useCallback } from 'react';
import { cartService } from '../services';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const { data } = await cartService.getCart();
      setCart(data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await cartService.addToCart(productId, quantity);
    setCart(data);
    return data;
  };

  const updateQuantity = async (itemId, quantity) => {
    const { data } = await cartService.updateItem(itemId, quantity);
    setCart(data);
  };

  const removeItem = async (itemId) => {
    const { data } = await cartService.removeItem(itemId);
    setCart(data);
  };

  return (
    <CartContext.Provider value={{
      cart, loading, fetchCart, addToCart, updateQuantity, removeItem,
      cartCount: cart?.total_items || 0,
      cartTotal: cart?.total_price || 0,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
