"use client";

import React, { useEffect, useState } from "react";
import { menuItemsService } from "@/services/menu-items-service";
import { categoryService } from "@/services/category-service";
import { MenuItemsResponse, CategoryResponse } from "@/types/api";
import { useCart } from "@/contexts/CartContext";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { Plus, ShoppingCart, Info, Minus } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function StorePage() {
  const [items, setItems] = useState<MenuItemsResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [loading, setLoading] = useState(true);
  
  const { items: cartItems, addToCart, removeFromCart, updateQuantity, totalItems, totalPrice } = useCart();

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [itemsData, catsData] = await Promise.all([
          menuItemsService.getMenuItems("", 1, 100, "All", "All"),
          categoryService.getCategory("", 1, 100)
        ]);
        const fetchedItems = itemsData || [];
        setItems(fetchedItems);
        setCategories(catsData || []);
      } catch (error) {
        console.error("Failed to load store data", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Validate cart items against live stock whenever cart or items change
  useEffect(() => {
    if (items.length > 0 && cartItems.length > 0) {
      let hasChanges = false;
      cartItems.forEach(cartItem => {
        const serverItem = items.find(i => i.ItemId === cartItem.ItemId);
        if (serverItem) {
          if (serverItem.Stock <= 0) {
            removeFromCart(cartItem.ItemId!);
            hasChanges = true;
          } else if (cartItem.quantity > serverItem.Stock) {
            updateQuantity(cartItem.ItemId!, serverItem.Stock);
            hasChanges = true;
          }
        }
      });
    }
  }, [items, cartItems, removeFromCart, updateQuantity]);

  const filteredItems = activeCategory === "All" 
    ? items 
    : items.filter(item => item.CategoryName === activeCategory);

  const getCartQuantity = (itemId: number) => {
    return cartItems.find(i => i.ItemId === itemId)?.quantity || 0;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="relative pb-32">
      {/* Categories Bar */}
      <div className="bg-[#1a1a1c] border-b border-white/5 sticky top-16 z-40 overflow-x-auto custom-scrollbar">
        <div className="max-w-7xl mx-auto px-4 py-3 flex gap-2">
          <button
            onClick={() => setActiveCategory("All")}
            className={`px-5 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
              activeCategory === "All" ? "bg-primary text-black" : "bg-white/5 text-gray-400 hover:text-white"
            }`}
          >
            All Items
          </button>
          {categories.map(cat => (
            <button
              key={cat.PublicId}
              onClick={() => setActiveCategory(cat.CategoryName)}
              className={`px-5 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat.CategoryName ? "bg-primary text-black" : "bg-white/5 text-gray-400 hover:text-white"
              }`}
            >
              {cat.CategoryName}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map(item => {
            const qty = getCartQuantity(item.ItemId!);
            return (
              <div key={item.PublicId} className="bg-[#1a1a1c] border border-white/5 rounded-2xl overflow-hidden hover:border-primary/50 transition-colors flex flex-col group">
                <div className="relative h-48 w-full bg-black/50">
                  {item.ProductImage ? (
                    <img src={`${API_IMAGE_BASE}/uploads/ProductMaster/${item.ProductImage}`} alt={item.ItemName} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <img src="/placeholder-food.png" alt="No image" className="w-full h-full object-cover opacity-20" />
                    </div>
                  )}
                  {item.Stock <= 0 && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                      <span className="text-red-400 font-bold px-4 py-2 bg-red-500/20 rounded-xl border border-red-500/50">Out of Stock</span>
                    </div>
                  )}
                </div>
                
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-white leading-tight">{item.ItemName}</h3>
                    <span className="text-primary font-black text-lg">${item.Price.toFixed(2)}</span>
                  </div>
                  <p className="text-gray-400 text-sm mb-6 flex-1">{item.ItemDescription || "Delicious and freshly prepared."}</p>
                  
                  {qty > 0 ? (
                    <div className="flex items-center justify-between bg-primary/10 border border-primary/30 rounded-xl p-1">
                      <button 
                        onClick={() => updateQuantity(item.ItemId!, qty - 1)}
                        className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-primary/20 text-primary transition-colors"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                      <span className="font-bold text-lg w-12 text-center text-white">{qty}</span>
                      <button 
                        onClick={() => updateQuantity(item.ItemId!, qty + 1)}
                        disabled={item.Stock <= qty}
                        className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-primary/20 text-primary transition-colors disabled:opacity-50"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => addToCart(item)}
                      disabled={item.Stock <= 0}
                      className={`w-full font-bold py-3 rounded-xl transition-all ${item.Stock <= 0 ? 'bg-red-500/10 text-red-400 cursor-not-allowed border border-red-500/20' : 'bg-white/10 hover:bg-primary hover:text-black text-white'}`}
                    >
                      {item.Stock <= 0 ? "Out of Stock" : "Add to Order"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Cart Button */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center z-50 pointer-events-none px-4">
          <div className="pointer-events-auto">
            <Link 
              href="/store/checkout"
              className="bg-primary text-black px-6 py-4 rounded-full font-bold shadow-[0_10px_40px_rgba(244,181,209,0.3)] flex items-center gap-4 hover:scale-105 transition-transform"
            >
              <div className="relative">
                <ShoppingCart className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 bg-black text-primary w-5 h-5 rounded-full flex items-center justify-center text-xs border-2 border-primary">
                  {totalItems}
                </span>
              </div>
              <span className="text-lg">View Cart & Checkout • ${totalPrice.toFixed(2)}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
