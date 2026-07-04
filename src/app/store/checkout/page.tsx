"use client";

import React, { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { request } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const router = useRouter();
  
  const taxAmount = totalPrice * 0.05;
  const finalTotal = totalPrice + taxAmount;
  
  type OrderType = "Delivery" | "Takeaway";
  const [orderType, setOrderType] = useState<OrderType>("Delivery");

  const [formsData, setFormsData] = useState({
    Delivery: { name: "", phone: "", email: "", street: "", apartment: "", landmark: "", city: "", zipCode: "" },
    Takeaway: { name: "", phone: "", email: "", street: "", apartment: "", landmark: "", city: "", zipCode: "" }
  });

  const formData = formsData[orderType];
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isFormValid = React.useMemo(() => {
    if (!formData.name.trim() || !formData.phone.trim()) return false;
    
    if (orderType === "Delivery") {
      if (
        !formData.street.trim() ||
        !formData.apartment.trim() ||
        !formData.landmark.trim() ||
        !formData.city.trim() ||
        !formData.zipCode.trim()
      ) {
        return false;
      }
    }
    
    return true;
  }, [formData, orderType]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormsData(prev => ({
      ...prev,
      [orderType]: { ...prev[orderType], [name]: value }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    
    if (!formData.name || !formData.phone || (orderType === "Delivery" && (!formData.street || !formData.apartment || !formData.landmark || !formData.city || !formData.zipCode))) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // 1. Create Customer
      const customerRes = await request<ApiResponse<any>>("/CustomerMasterApi/AddCustomerMaster", {
        method: "POST",
        body: JSON.stringify({
          CustomerMaster: {
            FirstName: formData.name.split(' ')[0],
            LastName: formData.name.includes(' ') ? formData.name.substring(formData.name.indexOf(' ') + 1) : "",
            PhoneNumber: formData.phone,
            Email: formData.email,
            CreatedBy: "OnlineStore"
          }
        })
      });

      if (!customerRes.Success) throw new Error(customerRes.Message || "Failed to create customer");
      const customerId = customerRes.Data?.CustomerId;

      // 2. Create OrderMaster
      const orderRes = await request<ApiResponse<any>>("/OrderMasterApi/AddOrderMaster", {
        method: "POST",
        body: JSON.stringify({
          OrderMaster: {
            TableId: null,
            StaffId: null,
            CustomerId: customerId,
            OrderNumber: `ONL-${Math.floor(100000 + Math.random() * 900000)}`,
            OrderType: orderType,
            SubTotal: totalPrice,
            TaxAmount: taxAmount,
            DiscountAmount: 0,
            TipAmount: 0,
            TotalAmount: finalTotal,
            Status: "Pending",
            PaymentStatus: "Unpaid",
            CustomerNote: orderType === "Delivery" ? `Delivery Address: ${formData.apartment}, ${formData.street}, ${formData.landmark}, ${formData.city} - ${formData.zipCode}` : `${orderType} Order`,
            CreatedBy: formData.name
          }
        })
      });

      if (!orderRes.Success) throw new Error(orderRes.Message || "Failed to create order");
      const orderId = orderRes.Data?.OrderId;
      const orderPublicId = orderRes.Data?.PublicId;

      // 3. Create Order Details
      for (const item of items) {
        await request<ApiResponse<any>>("/OrderDetailApi/AddOrderDetail", {
          method: "POST",
          body: JSON.stringify({
            OrderDetail: {
              OrderId: orderId,
              ItemId: item.ItemId,
              Quantity: item.quantity,
              Price: item.Price,
              TotalAmount: item.Price * item.quantity,
              SpecialInstruction: item.specialInstructions || "",
              KitchenStatus: "Pending",
              ImageType: null,
              CreatedBy: formData.name
            }
          })
        });
      }

      // Success! Clear cart and redirect
      clearCart();
      router.push(`/track/${orderPublicId}`);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during checkout.");
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link href="/store" className="text-primary hover:underline">Return to Store</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/store" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-5 h-5" />
        Back to Menu
      </Link>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Checkout Form */}
        <div className="bg-[#1a1a1c] border border-white/5 p-6 rounded-2xl">
          <h2 className="text-2xl font-bold mb-6">Checkout Details</h2>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl mb-6">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Order Type</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setOrderType("Delivery")}
                  className={`py-3 rounded-xl font-bold border-2 transition-all ${
                    orderType === "Delivery" 
                      ? "bg-primary/10 border-primary text-primary" 
                      : "border-white/10 text-gray-400 hover:border-white/30"
                  }`}
                >
                  Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("Takeaway")}
                  className={`py-3 rounded-xl font-bold border-2 transition-all ${
                    orderType === "Takeaway" 
                      ? "bg-primary/10 border-primary text-primary" 
                      : "border-white/10 text-gray-400 hover:border-white/30"
                  }`}
                >
                  Takeaway
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => {
                    e.target.value = e.target.value.replace(/[a-zA-Z]/g, '');
                    handleInputChange(e);
                  }}
                  maxLength={15}
                  pattern="\+?[0-9\s\-]*"
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            {orderType === "Delivery" && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold border-b border-white/10 pb-2">Delivery Address</h3>
                
                <div>
                  <label className="block text-sm font-semibold mb-2">Street Address *</label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleInputChange}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Apartment / Suite / Door No *</label>
                    <input
                      type="text"
                      name="apartment"
                      value={formData.apartment}
                      onChange={handleInputChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Landmark *</label>
                    <input
                      type="text"
                      name="landmark"
                      value={formData.landmark}
                      onChange={handleInputChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">City / Town *</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Postal / ZIP Code *</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isFormValid}
              className="w-full mt-6 bg-primary hover:bg-primary/90 text-black font-black text-lg py-4 rounded-xl transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-black"></div>
              ) : (
                <>
                  <CheckCircle2 className="w-6 h-6" />
                  Place Order • ${finalTotal.toFixed(2)}
                </>
              )}
            </button>
            <p className="text-center text-sm text-gray-500 mt-2">Pay via Cash on {orderType}</p>
          </form>
        </div>

        {/* Order Summary */}
        <div className="bg-[#1a1a1c] border border-white/5 p-6 rounded-2xl h-fit sticky top-24">
          <h2 className="text-2xl font-bold mb-6">Order Summary</h2>
          <div className="space-y-4 mb-6">
            {items.map(item => (
              <div key={item.ItemId} className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gray-400">{item.quantity}x</span>
                  <span className="font-medium">{item.ItemName}</span>
                </div>
                <span className="font-bold">${(item.Price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-4 flex justify-between items-center text-gray-400">
            <span>Subtotal</span>
            <span className="font-bold text-white">${totalPrice.toFixed(2)}</span>
          </div>
          <div className="pt-2 flex justify-between items-center text-gray-400">
            <span>Tax (5%)</span>
            <span className="font-bold text-white">${taxAmount.toFixed(2)}</span>
          </div>
          <div className="border-t border-white/10 mt-4 pt-4 flex justify-between items-center text-xl">
            <span className="font-bold">Total</span>
            <span className="font-black text-primary">${finalTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
