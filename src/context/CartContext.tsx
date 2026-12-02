import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { CartItem, Product } from '../types';
import { supabase } from '../lib/supabase';

interface CartContextType {
  items: CartItem[];
  isLoading: boolean;
  addItem: (product: Product, options?: { fabric?: string; color?: string; size?: string; quantity?: number }) => Promise<void>;
  updateItem: (id: string, updates: Partial<CartItem>) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (session) {
        const { data, error } = await supabase
          .from('cart_items')
          .select(`
            *,
            product:products(*)
          `)
          .eq('user_id', session.user.id);

        if (error) throw error;
        setItems(data || []);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchCart();
    });

    return () => subscription.unsubscribe();
  }, [fetchCart]);

  const addItem = async (
    product: Product,
    options: { fabric?: string; color?: string; size?: string; quantity?: number } = {}
  ) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        // For guest users, store in localStorage
        const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
        const newItem: CartItem = {
          id: crypto.randomUUID(),
          user_id: session?.user?.id || '',
          product_id: product.id,
          product,
          fabric: options.fabric || null,
          color: options.color || null,
          size: options.size || null,
          quantity: options.quantity || 1,
          created_at: new Date().toISOString(),
        };
        guestCart.push(newItem);
        localStorage.setItem('guest_cart', JSON.stringify(guestCart));
        setItems(guestCart);
        return;
      }

      const { data, error } = await supabase
        .from('cart_items')
        .insert({
          user_id: session.user.id,
          product_id: product.id,
          fabric: options.fabric,
          color: options.color,
          size: options.size,
          quantity: options.quantity || 1,
        })
        .select(`
          *,
          product:products(*)
        `)
        .single();

      if (error) throw error;
      setItems((prev) => [...prev, data]);
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  const updateItem = async (id: string, updates: Partial<CartItem>) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
        const updatedCart = guestCart.map((item: CartItem) =>
          item.id === id ? { ...item, ...updates } : item
        );
        localStorage.setItem('guest_cart', JSON.stringify(updatedCart));
        setItems(updatedCart);
        return;
      }

      const { data, error } = await supabase
        .from('cart_items')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          product:products(*)
        `)
        .single();

      if (error) throw error;
      setItems((prev) => prev.map((item) => (item.id === id ? data : item)));
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  };

  const removeItem = async (id: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        const guestCart = JSON.parse(localStorage.getItem('guest_cart') || '[]');
        const updatedCart = guestCart.filter((item: CartItem) => item.id !== id);
        localStorage.setItem('guest_cart', JSON.stringify(updatedCart));
        setItems(updatedCart);
        return;
      }

      const { error } = await supabase.from('cart_items').delete().eq('id', id);
      if (error) throw error;
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error('Error removing cart item:', error);
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        localStorage.removeItem('guest_cart');
        setItems([]);
        return;
      }

      if (session) {
        const { error } = await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', session.user.id);
        if (error) throw error;
      }
      setItems([]);
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  };

  const total = items.reduce((sum, item) => {
    const price = (item.product as Product)?.price || 0;
    return sum + price * (item.quantity || 1);
  }, 0);

  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isLoading,
        addItem,
        updateItem,
        removeItem,
        clearCart,
        total,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
