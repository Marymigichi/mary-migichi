import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Painting, CartItem } from '@/types';

interface CartContextValue {
  items: CartItem[];
  addToCart: (painting: Painting) => void;
  removeFromCart: (paintingId: string) => void;
  updateQuantity: (paintingId: string, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addToCart = useCallback((painting: Painting) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.painting.id === painting.id);
      if (existing) {
        return prev.map((i) =>
          i.painting.id === painting.id
            ? { ...i, quantity: Math.min(i.quantity + 1, painting.stock) }
            : i,
        );
      }
      return [...prev, { painting, quantity: 1 }];
    });
    setIsOpen(true);
  }, []);

  const removeFromCart = useCallback((paintingId: string) => {
    setItems((prev) => prev.filter((i) => i.painting.id !== paintingId));
  }, []);

  const updateQuantity = useCallback((paintingId: string, qty: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.painting.id === paintingId
            ? { ...i, quantity: Math.max(0, Math.min(qty, i.painting.stock)) }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.quantity * Number(i.painting.price), 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, isOpen, setIsOpen }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
