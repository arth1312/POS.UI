import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { FeedbackRequest } from '@/types/api';

interface CustomerFeedbackModalProps {
  orderId: number;
  customerId: number;
  customerName: string;
  onClose: () => void;
  onSubmit: (data: FeedbackRequest) => Promise<void>;
}

export default function CustomerFeedbackModal({ orderId, customerId, customerName, onClose, onSubmit }: CustomerFeedbackModalProps) {
  const [foodRating, setFoodRating] = useState(0);
  const [serviceRating, setServiceRating] = useState(0);
  const [ambienceRating, setAmbienceRating] = useState(0);
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (foodRating === 0 || serviceRating === 0 || ambienceRating === 0) {
      alert("Please provide all ratings.");
      return;
    }
    setIsSubmitting(true);
    await onSubmit({
      OrderId: orderId,
      CustomerId: customerId,
      FoodRating: foodRating,
      ServiceRating: serviceRating,
      AmbienceRating: ambienceRating,
      Comments: comments
    });
    setIsSubmitting(false);
  };

  const StarRating = ({ rating, onChange, label }: { rating: number, onChange: (val: number) => void, label: string }) => (
    <div className="flex flex-col space-y-2">
      <label className="text-sm font-semibold text-gray-300">{label}</label>
      <div className="flex space-x-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="focus:outline-none transition-transform active:scale-90"
          >
            <Star
              className={`w-8 h-8 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'} transition-colors`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-[#1a1a1a] border border-white/10 rounded-3xl w-full max-w-md p-6 shadow-2xl relative animate-in zoom-in-95 duration-300">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center space-y-2 mb-8">
          <h2 className="text-2xl font-bold text-white">How was your experience?</h2>
          <p className="text-gray-400 text-sm">
            Thank you for dining with us, <span className="font-semibold text-white">{customerName || 'Guest'}</span>! We'd love your feedback.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <StarRating label="Food Quality" rating={foodRating} onChange={setFoodRating} />
          <StarRating label="Service Speed & Friendliness" rating={serviceRating} onChange={setServiceRating} />
          <StarRating label="Restaurant Ambience" rating={ambienceRating} onChange={setAmbienceRating} />

          <div className="flex flex-col space-y-2">
            <label className="text-sm font-semibold text-gray-300">Any additional comments?</label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Tell us what you loved or what we can improve..."
              className="bg-black/50 border border-white/10 rounded-xl p-3 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-colors h-24 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || (foodRating === 0 || serviceRating === 0 || ambienceRating === 0)}
            className="w-full bg-yellow-500 text-black font-bold py-4 rounded-xl transition-all hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-yellow-500/20 active:scale-95"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  );
}
