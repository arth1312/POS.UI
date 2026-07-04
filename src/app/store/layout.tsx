import { CartProvider } from '@/contexts/CartContext';
import { ShoppingBag, MapPin } from 'lucide-react';
import Link from 'next/link';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="bg-[#0c0c0e] min-h-screen text-white flex flex-col">
        {/* Simple Header */}
        <header className="bg-[#1a1a1c] border-b border-white/10 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/store" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xl font-bold tracking-wide">COSY<span className="text-primary">POS</span></span>
            </Link>
            
            <Link 
              href="/store/track"
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium transition-colors"
            >
              <MapPin className="w-4 h-4 text-primary" />
              <span>Track Order</span>
            </Link>
          </div>
        </header>
        
        <main className="flex-1">
          {children}
        </main>
      </div>
    </CartProvider>
  );
}
