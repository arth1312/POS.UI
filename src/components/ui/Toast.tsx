"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ChefHat, Truck, AlertCircle, X } from "lucide-react";

export type ToastType = "success" | "kitchen" | "delivery" | "error";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}

// Global toast state (simple singleton pattern without extra libs)
type ToastListener = (toasts: ToastItem[]) => void;
let _toasts: ToastItem[] = [];
let _listeners: ToastListener[] = [];

function notify() {
  _listeners.forEach((l) => l([..._toasts]));
}

export const toast = {
  show(type: ToastType, title: string, message: string) {
    const id = Math.random().toString(36).slice(2);
    _toasts = [..._toasts, { id, type, title, message }];
    notify();
    setTimeout(() => {
      _toasts = _toasts.filter((t) => t.id !== id);
      notify();
    }, 3500);
  },
  kitchen(title: string, message: string) {
    this.show("kitchen", title, message);
  },
  delivery(title: string, message: string) {
    this.show("delivery", title, message);
  },
  success(title: string, message: string) {
    this.show("success", title, message);
  },
  error(title: string, message: string) {
    this.show("error", title, message);
  },
};

const STYLES: Record<ToastType, { bg: string; border: string; icon: any; iconColor: string }> = {
  kitchen: {
    bg: "bg-amber-950/90",
    border: "border-amber-500/40",
    icon: ChefHat,
    iconColor: "text-amber-400",
  },
  delivery: {
    bg: "bg-blue-950/90",
    border: "border-blue-500/40",
    icon: Truck,
    iconColor: "text-blue-400",
  },
  success: {
    bg: "bg-green-950/90",
    border: "border-green-500/40",
    icon: CheckCircle2,
    iconColor: "text-green-400",
  },
  error: {
    bg: "bg-red-950/90",
    border: "border-red-500/40",
    icon: AlertCircle,
    iconColor: "text-red-400",
  },
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const listener: ToastListener = (t) => setToasts(t);
    _listeners.push(listener);
    return () => {
      _listeners = _listeners.filter((l) => l !== listener);
    };
  }, []);

  const dismiss = (id: string) => {
    _toasts = _toasts.filter((t) => t.id !== id);
    notify();
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => {
        const s = STYLES[t.type];
        const Icon = s.icon;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 min-w-[280px] max-w-xs px-4 py-3 rounded-2xl border backdrop-blur-md shadow-2xl ${s.bg} ${s.border} animate-in slide-in-from-right-5 fade-in duration-300`}
          >
            <div className={`mt-0.5 shrink-0 ${s.iconColor}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white">{t.title}</p>
              <p className="text-xs text-gray-300 mt-0.5 truncate">{t.message}</p>
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="shrink-0 text-gray-500 hover:text-white transition-colors mt-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
