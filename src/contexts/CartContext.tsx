"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { MenuItemsResponse } from '@/types/api';

export interface CartItem extends MenuItemsResponse {
  quantity: number;
  specialInstructions?: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: MenuItemsResponse, quantity?: number, instructions?: string) => void;
  removeFromCart: (itemId: number) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('pos_online_cart');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) { }
    }
    setIsInitialized(true);
  }, []);

  // Save to local storage
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('pos_online_cart', JSON.stringify(items));
    }
  }, [items, isInitialized]);

  const addToCart = (item: MenuItemsResponse, quantity = 1, instructions = '') => {
    if (item.Stock <= 0) {
      alert("This item is currently out of stock.");
      return;
    }

    setItems(current => {
      const existing = current.find(i => i.ItemId === item.ItemId);
      if (existing) {
        if (existing.quantity + quantity > item.Stock) {
          alert(`Cannot add more. Only ${item.Stock} items in stock.`);
          return current;
        }
        return current.map(i => 
          i.ItemId === item.ItemId 
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...current, { ...item, quantity, specialInstructions: instructions }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setItems(current => current.filter(i => i.ItemId !== itemId));
  };

  const updateQuantity = (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setItems(current => 
      current.map(i => {
        if (i.ItemId === itemId) {
          if (quantity > i.Stock) {
            alert(`Cannot add more. Only ${i.Stock} items in stock.`);
            return i;
          }
          return { ...i, quantity };
        }
        return i;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.Price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
