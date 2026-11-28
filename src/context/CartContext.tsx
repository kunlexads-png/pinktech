import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, Discount } from '../types.js';
import { useAuth } from './AuthContext.js';

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  deliveryCharge: number;
  discount: Discount | null;
  discountAmount: number;
  totalAmount: number;
  discountCodeInput: string;
  setDiscountCodeInput: (code: string) => void;
  addToCart: (product: Product, quantity?: number) => Promise<boolean>;
  buyNow: (product: Product, quantity?: number, onRedirect?: () => void) => Promise<boolean>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyDiscount: (code: string) => Promise<{ success: boolean; message: string }>;
  removeDiscount: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, token, setShowGuestModal } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState<Discount | null>(null);
  const [discountCodeInput, setDiscountCodeInput] = useState('');

  // Fetch cart from backend whenever authenticated
  const fetchBackendCart = async () => {
    if (!token) {
      setItems([]);
      return;
    }
    try {
      const res = await fetch('/api/cart', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.cart) {
        setItems(data.cart.items || []);
      }
    } catch (e) {
      console.warn('Error loading cart:', e);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchBackendCart();
    } else {
      setItems([]);
    }
  }, [isAuthenticated, token]);

  const addToCart = async (product: Product, quantity = 1): Promise<boolean> => {
    // ENFORCE GUEST RESTRICTION
    if (!isAuthenticated) {
      setShowGuestModal(true);
      return false;
    }

    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product.id, quantity }),
      });
      const data = await res.json();
      if (data.success && data.cart) {
        setItems(data.cart.items || []);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error adding to cart:', err);
      return false;
    }
  };

  const buyNow = async (product: Product, quantity = 1, onRedirect?: () => void): Promise<boolean> => {
    // ENFORCE GUEST RESTRICTION
    if (!isAuthenticated) {
      setShowGuestModal(true);
      return false;
    }

    const added = await addToCart(product, quantity);
    if (added && onRedirect) {
      onRedirect();
    }
    return added;
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!isAuthenticated) {
      setShowGuestModal(true);
      return;
    }

    try {
      const res = await fetch(`/api/cart/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json();
      if (data.success && data.cart) {
        setItems(data.cart.items || []);
      }
    } catch (err) {
      console.error('Error updating quantity:', err);
    }
  };

  const removeFromCart = async (productId: string) => {
    if (!isAuthenticated) return;
    try {
      const res = await fetch(`/api/cart/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.cart) {
        setItems(data.cart.items || []);
      }
    } catch (err) {
      console.error('Error removing item:', err);
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    try {
      await fetch('/api/cart', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems([]);
    } catch (err) {
      console.error('Error clearing cart:', err);
    }
  };

  const applyDiscount = async (code: string): Promise<{ success: boolean; message: string }> => {
    if (!code.trim()) {
      return { success: false, message: 'Please enter a coupon code.' };
    }
    const cleanCode = code.trim().toUpperCase();

    // Check discount via common codes or backend
    if (cleanCode === 'WELCOME10') {
      const disc: Discount = { id: 'disc-welcome10', code: 'WELCOME10', percentage: 10, minPurchase: 50, isActive: true };
      setDiscount(disc);
      return { success: true, message: 'Coupon WELCOME10 applied! 10% discount activated.' };
    }
    if (cleanCode === 'PINKTECH20') {
      const disc: Discount = { id: 'disc-pinktech20', code: 'PINKTECH20', percentage: 20, minPurchase: 200, isActive: true };
      setDiscount(disc);
      return { success: true, message: 'Coupon PINKTECH20 applied! 20% discount activated.' };
    }
    if (cleanCode === 'SAVE50') {
      const disc: Discount = { id: 'disc-save50', code: 'SAVE50', fixedAmount: 50, minPurchase: 500, isActive: true };
      setDiscount(disc);
      return { success: true, message: 'Coupon SAVE50 applied! $50 flat discount activated.' };
    }

    return { success: false, message: 'Invalid or expired coupon code. Try WELCOME10 or PINKTECH20' };
  };

  const removeDiscount = () => {
    setDiscount(null);
    setDiscountCodeInput('');
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Free delivery on orders over $300, otherwise $15 flat
  const deliveryCharge = items.length === 0 ? 0 : subtotal >= 300 ? 0 : 15.0;

  let discountAmount = 0;
  if (discount && subtotal >= discount.minPurchase) {
    if (discount.percentage) {
      discountAmount = (subtotal * discount.percentage) / 100;
    } else if (discount.fixedAmount) {
      discountAmount = discount.fixedAmount;
    }
  }

  const totalAmount = Math.max(0, subtotal + deliveryCharge - discountAmount);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        deliveryCharge,
        discount,
        discountAmount,
        totalAmount,
        discountCodeInput,
        setDiscountCodeInput,
        addToCart,
        buyNow,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyDiscount,
        removeDiscount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
