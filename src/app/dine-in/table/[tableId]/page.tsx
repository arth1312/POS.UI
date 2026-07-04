"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { reservationService } from "@/services/reservation-service";
import { menuItemsService } from "@/services/menu-items-service";
import { categoryService } from "@/services/category-service";
import { orderService } from "@/services/order-service";
import { API_IMAGE_BASE } from "@/lib/api-client";
import { MenuItemsResponse, CategoryResponse, TableMasterResponse, CustomerMasterResponse } from "@/types/api";
import { ShoppingCart, Plus, Minus, Search, ArrowLeft, ArrowRight, Utensils, CheckCircle2, UserPlus } from "lucide-react";
import { toast } from "react-hot-toast";

export default function GuestMenuPage() {
  const params = useParams();
  const router = useRouter();
  const tablePublicId = params.tableId as string;

  const [table, setTable] = useState<TableMasterResponse | null>(null);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemsResponse[]>([]);
  
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Cart state: { [itemId]: quantity }
  const [cart, setCart] = useState<{ [key: number]: number }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Customer details
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customers, setCustomers] = useState<CustomerMasterResponse[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        // Load table data
        const tables = await reservationService.getTables();
        const foundTable = tables.find((t: any) => t.PublicId?.toLowerCase() === tablePublicId?.toLowerCase());
        if (foundTable) setTable(foundTable);

        // Load categories, menu items, and customers
        const [catsRes, itemsRes, custRes] = await Promise.all([
          categoryService.getCategory("", 1, 100),
          menuItemsService.getMenuItems("", 1, 1000, "All", "All"),
          reservationService.getCustomers("", 1, 500)
        ]);
        setCategories(catsRes);
        setMenuItems(itemsRes);
        setCustomers(custRes);
        if (catsRes.length > 0 && catsRes[0].CategoryId) {
          setActiveCategory(catsRes[0].CategoryId);
        }
      } catch (err) {
        console.error("Failed to load menu data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [tablePublicId]);

  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesCategory = activeCategory ? item.CategoryId === activeCategory : true;
      const matchesSearch = item.ItemName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, activeCategory, searchQuery]);

  const addToCart = (itemId: number) => {
    const item = menuItems.find(i => i.ItemId === itemId);
    if (!item) return;

    setCart(prev => {
      const currentQty = prev[itemId] || 0;
      if (currentQty + 1 > item.Stock) {
        toast.error(`Cannot add more. Only ${item.Stock} items in stock.`);
        return prev;
      }
      return {
        ...prev,
        [itemId]: currentQty + 1
      };
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId] > 1) {
        newCart[itemId]--;
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const getCartTotal = () => {
    return Object.entries(cart).reduce((total, [itemId, qty]) => {
      const item = menuItems.find(i => i.ItemId === parseInt(itemId));
      return total + ((item?.Price || 0) * qty);
    }, 0);
  };

  const getCartCount = () => {
    return Object.values(cart).reduce((acc, qty) => acc + qty, 0);
  };

  const handlePlaceOrder = async () => {
    if (!table || !table.TableId) {
      toast.error("Table information is missing.");
      return;
    }
    if (Object.keys(cart).length === 0) return;

    if (!customerName.trim() || !customerPhone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }

    setIsSubmitting(true);
    try {
      let finalCustomerId = selectedCustomerId;

      // If no existing customer is selected, create a new one
      if (!finalCustomerId) {
        const nameParts = customerName.trim().split(" ");
        const firstName = nameParts[0];
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

        const newCustomer = await reservationService.addCustomer({
          FirstName: firstName,
          LastName: lastName,
          PhoneNumber: customerPhone,
          Title: "Mr"
        });
        finalCustomerId = newCustomer?.CustomerId || (newCustomer as any)?.customerId;
      }

      // 2. Create Order
      const orderPayload = {
        OrderMaster: {
          PublicId: "00000000-0000-0000-0000-000000000000",
          TableId: table.TableId,
          CustomerId: finalCustomerId ?? undefined, // Associated with the selected or newly created customer
          OrderNumber: `ORD-${Math.floor(Math.random() * 100000)}`,
          OrderType: "Dine-in",
          SubTotal: getCartTotal(),
          TaxAmount: 0,
          TotalAmount: getCartTotal(),
          TipAmount: 0,
          DiscountAmount: 0,
          StaffId: 2,
          PaymentStatus: "Unpaid",
          Status: "In Process", 
          CustomerNote: "Ordered via QR Code",
          CreatedBy: "Guest",
          UpdatedBy: "Guest"
        }
      };

      const savedOrder = await orderService.createOrder(orderPayload);
      const orderId = savedOrder?.OrderId || (savedOrder as any)?.orderId;
      const publicId = savedOrder?.PublicId || (savedOrder as any)?.publicId;
      
      if (orderId) {
        // Save details
        for (const [itemId, qty] of Object.entries(cart)) {
          const item = menuItems.find(i => i.ItemId === parseInt(itemId));
          if (item) {
            await orderService.createOrderDetail({
              OrderDetail: {
                PublicId: "00000000-0000-0000-0000-000000000000",
                OrderId: orderId,
                ItemId: item.ItemId,
                Quantity: qty as number,
                Price: item.Price,
                TotalAmount: item.Price * (qty as number),
                KitchenStatus: "Pending",
                ImageType: "Food",
                CreatedBy: "Guest",
                UpdatedBy: "Guest"
              }
            });
          }
        }
      }

      setCart({});
      setIsCartOpen(false);
      toast.success("Order sent to kitchen!");
      
      if (publicId) {
        router.push(`/track/${publicId}`);
      } else {
        setOrderPlaced(true);
      }
    } catch (error: any) {
      console.error(error);
      toast.error("Failed to place order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-gray-400">Loading digital menu...</p>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
        <CheckCircle2 className="w-24 h-24 text-green-500 mb-6" />
        <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
        <p className="text-gray-400 mb-8">Your food is being prepared. It will be served at Table {table?.TableNumber || "Unknown"}.</p>
        <button 
          onClick={() => setOrderPlaced(false)}
          className="bg-primary hover:bg-primary/90 text-black font-semibold py-3 px-8 rounded-full transition-all"
        >
          Order More Items
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background shadow-2xl relative pb-32 border-x border-border/50">
      {/* Header */}
      <div className="bg-secondary p-6 rounded-b-3xl shadow-lg mb-6 sticky top-0 z-10 border-b border-border/50">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-primary">
              COSYPOS Menu
            </h1>
            <p className="text-sm text-gray-400 font-medium">Table {table?.TableNumber || "Unknown"}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
            <Utensils className="w-5 h-5 text-primary" />
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search for your favorite dish..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-secondary/50 border border-border/50 rounded-2xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-gray-500 focus:ring-1 focus:ring-primary outline-none transition-all"
          />
        </div>
      </div>

      {/* Categories Horizontal Scroll */}
      <div className="px-4 mb-8">
        <div 
          className="flex overflow-x-auto gap-3 pb-2" 
          style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}
        >
          <style dangerouslySetInnerHTML={{__html: `
            .flex::-webkit-scrollbar { display: none; }
          `}} />
          {categories.map((cat) => (
            <button
              key={cat.CategoryId}
              onClick={() => setActiveCategory(cat.CategoryId!)}
              className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat.CategoryId
                  ? "bg-primary text-black shadow-lg shadow-primary/30"
                  : "bg-secondary/50 text-gray-400 hover:bg-[#222]"
              }`}
            >
              {cat.CategoryName}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items Grid */}
      <div className="px-4 flex flex-col gap-4">
        {filteredItems.map((item) => {
          const qty = cart[item.ItemId!] || 0;
          return (
            <div key={item.ItemId} className="bg-secondary border border-border/50 p-4 rounded-3xl flex items-center gap-4 transition-transform hover:scale-[1.02]">
              {/* Product Image Placeholder */}
              <div className="w-24 h-24 rounded-2xl bg-secondary/50 flex-shrink-0 flex items-center justify-center overflow-hidden">
                 {item.ProductImage ? (
                   <img 
                      src={`${API_IMAGE_BASE}/uploads/ProductMaster/${item.ProductImage}`} 
                      alt={item.ItemName} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-gray-600"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>';
                      }}
                   />
                 ) : (
                   <Utensils className="w-8 h-8 text-gray-600" />
                 )}
              </div>
              
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-white mb-1">{item.ItemName}</h3>
                <p className="text-primary font-bold mb-3">${item.Price.toFixed(2)}</p>
                
                {qty === 0 ? (
                  <button 
                    onClick={() => addToCart(item.ItemId!)}
                    disabled={item.Stock <= 0}
                    className={`w-full py-2 rounded-xl text-sm font-medium transition-colors ${item.Stock <= 0 ? 'bg-red-500/10 text-red-400 cursor-not-allowed' : 'bg-secondary/50 hover:bg-[#222] text-white'}`}
                  >
                    {item.Stock <= 0 ? "Out of Stock" : "Add"}
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-primary text-black font-bold rounded-xl px-2 py-1">
                    <button onClick={() => removeFromCart(item.ItemId!)} className="p-1 hover:bg-black/10 rounded-lg">
                      <Minus className="w-4 h-4 text-black" />
                    </button>
                    <span className="text-sm">{cart[item.ItemId!]}</span>
                    <button 
                      onClick={() => addToCart(item.ItemId!)} 
                      disabled={qty >= item.Stock}
                      className="p-1 hover:bg-black/10 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-4 h-4 text-black" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {filteredItems.length === 0 && (
          <div className="text-center py-10 col-span-full">
            <p className="text-gray-500">No items found.</p>
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {getCartCount() > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-20">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-primary text-black rounded-2xl p-4 flex items-center justify-between shadow-[0_8px_30px_rgb(219,39,119,0.3)] transition-transform hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 px-3 py-1 rounded-lg font-bold">
                {getCartCount()}
              </div>
              <span className="font-medium">View Cart</span>
            </div>
            <span className="font-bold text-lg">${getCartTotal().toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* Cart Bottom Sheet */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-secondary w-full max-w-lg rounded-t-[32px] flex flex-col max-h-[85vh] shadow-2xl border-t border-border animate-in slide-in-from-bottom-full duration-300">
            <div className="p-6 flex justify-between items-center border-b border-border/50">
              <h2 className="text-xl font-bold">Your Order</h2>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 rounded-full bg-[#222] flex items-center justify-center hover:bg-[#333]"
              >
                <ArrowLeft className="w-4 h-4 text-gray-400 rotate-[-90deg]" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 border-b border-border/50">
              <div className="mb-6 bg-primary/10 p-4 rounded-2xl border border-primary/20">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-primary font-semibold">Your Details</h3>
                  <div className="relative group">
                    <select
                      className="appearance-none bg-secondary border border-primary/30 text-primary text-xs font-bold py-1.5 pl-3 pr-8 rounded-lg cursor-pointer hover:bg-primary/20 outline-none"
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "new") {
                          setSelectedCustomerId(null);
                          setCustomerName("");
                          setCustomerPhone("");
                        } else {
                          const c = customers.find(x => x.CustomerId?.toString() === val);
                          if (c) {
                            setSelectedCustomerId(c.CustomerId!);
                            setCustomerName(`${c.FirstName} ${c.LastName}`.trim());
                            setCustomerPhone(c.PhoneNumber || "");
                          }
                        }
                      }}
                      value={selectedCustomerId?.toString() || "new"}
                    >
                      <option value="new">+ NEW GUEST</option>
                      {customers.map(c => (
                        <option key={c.CustomerId} value={c.CustomerId}>
                          {c.FirstName} {c.LastName} ({c.PhoneNumber})
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-primary">
                      <ArrowRight className="w-3 h-3 rotate-90" />
                    </div>
                  </div>
                </div>
                
                <input 
                  type="text" 
                  placeholder="Full Name" 
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setSelectedCustomerId(null); // Switch back to new guest if edited
                  }}
                  className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary mb-3"
                />
                <input 
                  type="tel" 
                  placeholder="Phone Number" 
                  value={customerPhone}
                  onChange={(e) => {
                          let val = e.target.value.replace(/[a-zA-Z]/g, '');
                          setCustomerPhone(val);
                          setSelectedCustomerId(null); // Switch back to new guest if edited
                        }}
                  maxLength={15}
                  pattern="\+?[0-9]{10,14}"
                  className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <h3 className="font-semibold mb-4 text-gray-300">Order Items</h3>
              {Object.entries(cart).map(([itemId, qty]) => {
                const item = menuItems.find(i => i.ItemId === parseInt(itemId));
                if (!item) return null;
                return (
                  <div key={itemId} className="flex items-center justify-between mb-6">
                    <div className="flex-1">
                      <h4 className="font-semibold text-white">{item.ItemName}</h4>
                      <p className="text-gray-400 text-sm">${item.Price.toFixed(2)} x {qty}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-primary">${(item.Price * qty).toFixed(2)}</span>
                      <div className="flex items-center gap-3 bg-secondary/50 rounded-xl px-2 py-1">
                        <button onClick={() => removeFromCart(item.ItemId!)} className="p-1 hover:text-primary">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-sm font-medium w-4 text-center">{qty}</span>
                        <button 
                          onClick={() => addToCart(item.ItemId!)} 
                          disabled={qty >= item.Stock}
                          className="p-1 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-6 bg-secondary/50 rounded-t-3xl border-t border-border/50 mt-auto">
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-400">Total to pay</span>
                <span className="text-2xl font-bold text-white">${getCartTotal().toFixed(2)}</span>
              </div>
              <button
                onClick={handlePlaceOrder}
                disabled={isSubmitting}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-black font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
              >
                {isSubmitting ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Place Order</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
