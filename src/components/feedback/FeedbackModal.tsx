"use client";

import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { feedbackService } from '@/services/feedback-service';

interface FeedbackModalProps {
  orderId: number;
  customerId: number;
  onClose: () => void;
  onSuccess?: () => void;
}

export function FeedbackModal({ orderId, customerId, onClose, onSuccess }: FeedbackModalProps) {
  const [foodRating, setFoodRating] = useState(0);
  const [serviceRating, setServiceRating] = useState(0);
  const [ambienceRating, setAmbienceRating] = useState(0);
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!foodRating || !serviceRating || !ambienceRating) {
      toast.error('Please provide ratings for all categories');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await feedbackService.insertFeedback({
        OrderId: orderId,
        CustomerId: customerId,
        FoodRating: foodRating,
        ServiceRating: serviceRating,
        AmbienceRating: ambienceRating,
        Comments: comments
      });

      if (res.Success) {
        toast.success(res.Message || 'Feedback submitted successfully!');
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error(res.Message || 'Failed to submit feedback');
      }
    } catch (error) {
      toast.error('Error submitting feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number, setRating: (val: number) => void) => {
    return (
      <div className="flex gap-4 mt-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            className="focus:outline-none transition-all duration-300 hover:scale-110 active:scale-95 p-1.5 rounded-full bg-white/5 hover:bg-white/10"
          >
            <Star
              className={`w-9 h-9 drop-shadow-md transition-all duration-300 ${
                star <= rating ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'text-gray-600 hover:text-gray-400'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-5">
      <div className="bg-gradient-to-b from-[#1E1E1E] to-[#121212] border border-white/10 rounded-[40px] w-full max-w-md p-8 relative shadow-[0_0_80px_-15px_rgba(244,181,209,0.15)] overflow-hidden">
        <div className="absolute top-[-150px] left-1/2 -translate-x-1/2 w-[300px] h-[300px] bg-[#F4B5D1] rounded-full blur-[120px] opacity-10 pointer-events-none" />
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors z-50 cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-4 relative z-10">
          <h2 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500 mb-3 tracking-tight">How was your experience?</h2>
          <p className="text-gray-400 font-medium text-lg">We value your feedback. Tap the stars to rate us.</p>
        </div>

        <div className="space-y-5 flex flex-col items-center relative z-10">
          <div className="text-center w-full flex flex-col items-center">
            <label className="text-white font-bold text-xl tracking-wide uppercase text-[13px] opacity-80 mb-1">Food Quality</label>
            {renderStars(foodRating, setFoodRating)}
          </div>
          
          <div className="text-center w-full flex flex-col items-center">
            <label className="text-white font-bold text-xl tracking-wide uppercase text-[13px] opacity-80 mb-1">Service</label>
            {renderStars(serviceRating, setServiceRating)}
          </div>
          
          <div className="text-center w-full flex flex-col items-center">
            <label className="text-white font-bold text-xl tracking-wide uppercase text-[13px] opacity-80 mb-1">Ambience</label>
            {renderStars(ambienceRating, setAmbienceRating)}
          </div>

          <div className="w-full mt-5">
            <label className="text-white font-bold text-xl tracking-wide uppercase text-[13px] opacity-80 block mb-3 text-center">Any Comments? (Optional)</label>
            <textarea 
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-3xl p-5 text-white text-sm focus:outline-none focus:border-[#F4B5D1] focus:ring-1 focus:ring-[#F4B5D1] transition-all resize-none placeholder:text-gray-600"
              rows={2}
              placeholder="Tell us what you loved..."
            />
          </div>
        </div>

        <div className="mt-5 flex justify-center relative z-10">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-gradient-to-r from-[#F4B5D1] to-[#f6cadd] text-black font-bold text-sm py-3 px-5 rounded-full hover:shadow-[0_0_40px_rgba(244,181,209,0.4)] transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 uppercase tracking-widest"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </div>
      </div>
    </div>
  );
}
