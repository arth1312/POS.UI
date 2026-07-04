"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Clock, ChefHat, Utensils, PartyPopper, Truck, Copy } from "lucide-react";
import { orderService } from "@/services/order-service";
import { feedbackService } from "@/services/feedback-service";
import { OrderTrackerResponse, FeedbackRequest } from "@/types/api";
import CustomerFeedbackModal from "@/components/feedback/CustomerFeedbackModal";

const STATUS_STEPS = [
  { id: "Pending", label: "Order Placed", icon: Clock },
  { id: "In Process", label: "Accepted", icon: CheckCircle2 },
  { id: "Preparing", label: "Preparing", icon: ChefHat },
  { id: "Ready", label: "Ready to Serve", icon: Utensils },
  { id: "Completed", label: "Completed", icon: PartyPopper },
];

const DELIVERY_STEPS = [
  { id: "Pending", label: "Order Placed", icon: Clock },
  { id: "Preparing", label: "Preparing", icon: ChefHat },
  { id: "Ready", label: "Ready to Ship", icon: Utensils },
  { id: "Serving", label: "Out for Delivery", icon: Truck },
  { id: "Completed", label: "Delivered", icon: CheckCircle2 },
];
// (Need Truck import up top)

export default function OrderTrackerPage() {
  const params = useParams();
  const id = params.id as string;

  const [order, setOrder] = useState<OrderTrackerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Use refs for values needed inside the polling interval to avoid stale closures
  const orderRef = useRef<OrderTrackerResponse | null>(null);
  const feedbackSubmittedRef = useRef(false);
  const showFeedbackModalRef = useRef(false);

  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  useEffect(() => {
    feedbackSubmittedRef.current = feedbackSubmitted;
  }, [feedbackSubmitted]);

  useEffect(() => {
    showFeedbackModalRef.current = showFeedbackModal;
  }, [showFeedbackModal]);

  const fetchTrackerData = async () => {
    try {
      const data = await orderService.getOrderTracker(id);
      if (data) {
        setOrder(data);
        
        // Check if we need to show feedback
        const isEligibleForFeedback = data.Status === "Completed" && (data.PaymentStatus === "Paid" || data.PaymentStatus === "Completed");
        if (
          isEligibleForFeedback && 
          !data.IsFeedbackSubmitted && 
          !feedbackSubmittedRef.current &&
          !showFeedbackModalRef.current
        ) {
          setShowFeedbackModal(true);
        }
      }
    } catch (err: any) {
      console.error("Tracker error", err);
      setError("Unable to track order. It might be invalid or deleted.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchTrackerData();
      const interval = setInterval(() => {
        fetchTrackerData();
      }, 1000); // poll every 10s

      return () => clearInterval(interval);
    }
  }, [id]);

  const handleFeedbackSubmit = async (data: FeedbackRequest) => {
    try {
      await feedbackService.insertFeedback(data);
      setFeedbackSubmitted(true);
      setShowFeedbackModal(false);
    } catch (error) {
      console.error("Feedback submit error", error);
      alert("Something went wrong while submitting feedback.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p>Loading your order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white p-4">
        <div className="text-center p-8 bg-red-500/10 border border-red-500/20 rounded-2xl">
          <p className="text-red-400 font-semibold">{error || "Order not found"}</p>
        </div>
      </div>
    );
  }

  const isDelivery = order.OrderType === "Delivery";
  const activeSteps = isDelivery ? DELIVERY_STEPS : STATUS_STEPS;
  
  // Mapping 'Served' to 'Completed' for delivery timeline display logic
  const displayStatus = order.Status === "Served" ? "Completed" : order.Status;
  
  const currentStatusIndex = activeSteps.findIndex(s => s.id === displayStatus);
  const activeIndex = currentStatusIndex === -1 ? 0 : currentStatusIndex;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <div className="w-full max-w-2xl text-center space-y-2 my-8">
        <h1 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
          Live Order Tracker
        </h1>
        <p className="text-gray-400 text-lg">Order #{order.OrderNumber}</p>
        {order.CustomerName && (
          <p className="text-gray-300 font-medium">Hello, {order.CustomerName}!</p>
        )}
      </div>

      {/* Main Pipeline Container */}
      <div className="w-full max-w-2xl bg-[#1a1a1a] border border-white/5 rounded-3xl p-6 md:p-10 shadow-2xl">
        
        {/* Tracking Number Badge */}
        {order.TrackingNumber && (
          <div className="mb-8 flex justify-center">
            <div className="flex items-center gap-4 bg-orange-500/10 border border-orange-500/30 pl-4 pr-2 py-2 rounded-2xl">
              <div>
                <p className="text-[10px] text-orange-200/60 uppercase tracking-widest font-bold">Tracking Number</p>
                <p className="text-lg font-mono text-orange-400 font-bold">{order.TrackingNumber}</p>
              </div>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(order.TrackingNumber!);
                  alert("Copied tracking number!");
                }}
                className="p-2 bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 rounded-xl transition-colors"
                title="Copy tracking number"
              >
                <Copy className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
        
        {/* Status Message */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-500/20 text-green-400 rounded-full mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {activeSteps[activeIndex]?.label || "Processing"}
          </h2>
          <p className="text-gray-400">
            {displayStatus === 'Completed' 
              ? (isDelivery ? "Your package has been delivered!" : "Your order is complete. Hope you enjoyed!") 
              : "Your food is being prepared. It will be ready shortly."}
          </p>
        </div>

        {/* Pipeline Progress */}
        <div className="relative flex flex-col space-y-8 md:space-y-0 md:flex-row md:justify-between px-4">
          
          {/* Background Line (Desktop only) */}
          <div className="hidden md:block absolute top-6 left-10 right-10 h-1 bg-gray-800 -z-10" />
          {/* Active Line (Desktop only) */}
          <div 
            className="hidden md:block absolute top-6 left-10 h-1 bg-yellow-500 transition-all duration-1000 ease-in-out -z-10" 
            style={{ width: `${(activeIndex / (activeSteps.length - 1)) * 100}%` }}
          />
          {/* Background Line (Mobile only) */}
          <div className="md:hidden absolute top-0 bottom-0 left-8 w-1 bg-gray-800 -z-10" />

          {activeSteps.map((step, index) => {
            const isOrderFinished = displayStatus === "Completed";
            const isCompleted = isOrderFinished ? index <= activeIndex : index < activeIndex;
            const isCurrent = !isOrderFinished && index === activeIndex;
            const Icon = step.icon;

            return (
              <div key={step.id} className="flex md:flex-col items-center relative z-10 group">
                <div 
                  className={`
                    w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-full transition-all duration-500
                    ${isCompleted ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/30' : ''}
                    ${isCurrent ? 'bg-[#1a1a1a] border-4 border-yellow-500 text-yellow-500 scale-110 shadow-[0_0_20px_rgba(234,179,8,0.4)]' : ''}
                    ${!isCompleted && !isCurrent ? 'bg-gray-800 text-gray-500 border border-gray-700' : ''}
                  `}
                >
                  <Icon className={`w-5 h-5 md:w-6 md:h-6 ${isCurrent ? 'animate-pulse' : ''}`} />
                </div>
                
                <div className="ml-6 md:ml-0 md:mt-4 text-left md:text-center">
                  <p className={`font-semibold ${isCurrent ? 'text-yellow-400' : isCompleted ? 'text-gray-200' : 'text-gray-600'}`}>
                    {step.label}
                  </p>
                  {isCurrent && <p className="text-xs text-yellow-500/70 mt-1 md:mt-0">Current Stage</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Thank you note */}
      {(feedbackSubmitted || order.IsFeedbackSubmitted) && (
        <div className="mt-8 p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-center animate-in slide-in-from-bottom-4">
          <PartyPopper className="w-6 h-6 mx-auto mb-2" />
          <p className="font-semibold">Feedback Submitted! Thank you for your feedback!</p>
        </div>
      )}

      {/* Feedback Modal Popup */}
      {showFeedbackModal && !order.IsFeedbackSubmitted && !feedbackSubmitted && (
        <CustomerFeedbackModal
          orderId={order.OrderId}
          customerId={order.CustomerId || 0}
          customerName={order.CustomerName}
          onClose={() => setShowFeedbackModal(false)}
          onSubmit={handleFeedbackSubmit}
        />
      )}

    </div>
  );
}
