"use client";

import React, { useEffect, useState } from 'react';
import { feedbackService } from '@/services/feedback-service';
import { FeedbackResponse, FeedbackSummaryResponse } from '@/types/api';
import { Star, MessageSquare, TrendingUp, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function FeedbackDashboard() {
  const [summary, setSummary] = useState<FeedbackSummaryResponse | null>(null);
  const [allFeedback, setAllFeedback] = useState<FeedbackResponse[]>([]);
  const [topFeedback, setTopFeedback] = useState<FeedbackResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    fetchData();
  }, [page]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [summaryData, feedbackRes, topData] = await Promise.all([
        feedbackService.getFeedbackSummary(),
        feedbackService.getAllFeedback(page, pageSize),
        feedbackService.getTopPositiveReviews()
      ]);
      setSummary(summaryData);
      setAllFeedback(feedbackRes.data);
      setTotalRecords(feedbackRes.totalCount);
      setTopFeedback(topData);
    } catch (error) {
      toast.error('Failed to load feedback data');
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-[2px]">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-[14px] h-[14px] ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const avgOverall = summary ? ((summary.AvgFoodRating + summary.AvgServiceRating + summary.AvgAmbienceRating) / 3).toFixed(1) : '0.0';

  return (
    <div className="p-5 flex-1 flex flex-col space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Customer Feedback</h1>
          <p className="text-gray-400 mt-1 text-xs">Real-time reviews and customer satisfaction</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#1a1a1c] border border-white/5 p-5 rounded-3xl relative overflow-hidden group hover:border-primary/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Users className="w-12 h-12 text-primary" />
          </div>
          <p className="text-gray-400 text-[11px] font-medium mb-1 uppercase tracking-wider">Total Feedbacks</p>
          <p className="text-xl font-bold text-white">{summary?.TotalFeedbacks || 0}</p>
        </div>
        
        <div className="bg-[#1a1a1c] border border-white/5 p-5 rounded-3xl relative overflow-hidden group hover:border-yellow-400/50 transition-colors">
          <p className="text-gray-400 text-[11px] font-medium mb-1 uppercase tracking-wider">Avg Overall Rating</p>
          <div className="flex items-end gap-2">
            <p className="text-xl font-bold text-white">{avgOverall}</p>
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mb-1" />
          </div>
        </div>

        <div className="bg-[#1a1a1c] border border-white/5 p-5 rounded-3xl relative overflow-hidden group hover:border-blue-400/50 transition-colors">
          <p className="text-gray-400 text-[11px] font-medium mb-1 uppercase tracking-wider">Food Quality</p>
          <div className="flex items-end gap-2">
            <p className="text-xl font-bold text-white">{summary?.AvgFoodRating.toFixed(1) || '0.0'}</p>
            <Star className="w-4 h-4 fill-blue-400 text-blue-400 mb-1" />
          </div>
        </div>

        <div className="bg-[#1a1a1c] border border-white/5 p-5 rounded-3xl relative overflow-hidden group hover:border-green-400/50 transition-colors">
          <p className="text-gray-400 text-[11px] font-medium mb-1 uppercase tracking-wider">Service & Ambience</p>
          <div className="flex items-end gap-2">
            <p className="text-xl font-bold text-white">{(((summary?.AvgServiceRating || 0) + (summary?.AvgAmbienceRating || 0)) / 2).toFixed(1)}</p>
            <Star className="w-4 h-4 fill-green-400 text-green-400 mb-1" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top Positive Reviews */}
        <div className="lg:col-span-1 bg-[#1a1a1c] border border-white/5 rounded-3xl p-5">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="text-primary w-4 h-4" />
            <h2 className="text-lg font-bold text-white">Top Positive Reviews</h2>
          </div>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {topFeedback.length === 0 ? (
              <p className="text-gray-500 text-center py-6 text-sm">No reviews yet</p>
            ) : (
              topFeedback.map((fb) => (
                <div key={fb.FeedbackId} className="bg-[#2a2a2c]/40 rounded-2xl p-4 border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-white font-semibold text-xs">
                      {fb.CustomerName ? fb.CustomerName : (fb.OrderId ? `Order #${fb.OrderId}` : 'Customer Review')}
                    </span>
                    <span className="text-[10px] font-medium text-gray-500 bg-black/20 px-2 py-1 rounded-md">{new Date(fb.CreatedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-4 mb-3">
                    <div>
                      <p className="text-[10px] text-gray-400 mb-1 uppercase tracking-wider font-semibold">Food</p>
                      {renderStars(fb.FoodRating)}
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 mb-1 uppercase tracking-wider font-semibold">Service</p>
                      {renderStars(fb.ServiceRating)}
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 mb-1 uppercase tracking-wider font-semibold">Ambience</p>
                      {renderStars(fb.AmbienceRating)}
                    </div>
                  </div>
                  {fb.Comments && (
                    <div className="flex gap-2 items-start mt-2 bg-black/30 p-2.5 rounded-xl border border-white/5">
                      <MessageSquare className="w-3 h-3 text-primary shrink-0 mt-0.5 opacity-80" />
                      <p className="text-gray-300 text-xs leading-relaxed italic">"{fb.Comments}"</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* All Feedback Table */}
        <div className="lg:col-span-2 bg-[#1a1a1c] border border-white/5 rounded-3xl p-5">
          <h2 className="text-lg font-bold text-white mb-5">Recent Feedback</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider">
                  <th className="py-3 px-2 font-semibold">Order ID</th>
                  <th className="py-3 px-2 font-semibold">Date</th>
                  <th className="py-3 px-2 font-semibold">Food</th>
                  <th className="py-3 px-2 font-semibold">Service</th>
                  <th className="py-3 px-2 font-semibold">Ambience</th>
                  <th className="py-3 px-2 font-semibold">Comments</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {allFeedback.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500 text-sm">No feedback available</td>
                  </tr>
                ) : (
                  allFeedback.map((fb) => (
                    <tr key={fb.FeedbackId} className="border-b border-white/5 hover:bg-[#2a2a2c]/50 transition-colors group">
                      <td className="py-3 px-2 text-white font-medium">#{fb.OrderId}</td>
                      <td className="py-3 px-2 text-gray-400">{new Date(fb.CreatedAt).toLocaleDateString()}</td>
                      <td className="py-3 px-2">{renderStars(fb.FoodRating)}</td>
                      <td className="py-3 px-2">{renderStars(fb.ServiceRating)}</td>
                      <td className="py-3 px-2">{renderStars(fb.AmbienceRating)}</td>
                      <td className="py-3 px-2 text-gray-400 max-w-[200px] truncate group-hover:text-gray-200 transition-colors" title={fb.Comments}>
                        {fb.Comments || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Controls */}
          {totalRecords > pageSize && (
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/10">
              <span className="text-sm text-gray-400">
                Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, totalRecords)} of {totalRecords} entries
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page * pageSize >= totalRecords}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
