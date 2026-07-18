import React from 'react';
import { useApp } from '../context/AppContext.js';
import { Sparkles, ShoppingBag, Gift, ShieldAlert } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  const { user } = useApp();

  return (
    <div className="relative bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-600 text-white rounded-3xl p-6 md:p-10 shadow-xl overflow-hidden mb-12">
      {/* Decorative vectors */}
      <div className="absolute right-0 top-0 h-full w-1/3 bg-radial from-white/10 to-transparent pointer-events-none rounded-full blur-2xl transform translate-x-12 -translate-y-12"></div>
      <div className="absolute left-1/4 bottom-0 h-1/2 w-1/4 bg-radial from-emerald-500/30 to-transparent pointer-events-none rounded-full blur-2xl"></div>

      <div className="relative z-10 max-w-2xl flex flex-col gap-4">
        {/* Festival Offer Tag */}
        <div className="bg-orange-500 border border-orange-400 px-3 py-1.5 rounded-full text-[11px] font-extrabold w-fit uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Great Indian Grocery Sale – Active Now!
        </div>

        {/* Hero Title */}
        <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight leading-tight">
          Skip Shop Queues! <br />
          Order Online & Collect once Packed.
        </h1>

        <p className="text-xs md:text-sm text-emerald-100 leading-relaxed max-w-lg">
          Avoid crowded local grocery stores during busy hours and festivals. Complete online payment via dynamic UPI QR code, track packing status, and walk in only for direct pickup!
        </p>

        {/* Dynamic Coupon Offer banner */}
        <div className="flex flex-wrap items-center gap-4 mt-2">
          <div className="bg-white/10 border border-white/10 p-3 rounded-2xl flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-emerald-300" />
            <div>
              <span className="text-[10px] text-emerald-100 uppercase tracking-widest font-bold">Average Wait Time</span>
              <p className="text-xs font-black text-emerald-300">Reduced from 45 mins to 2 mins!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
