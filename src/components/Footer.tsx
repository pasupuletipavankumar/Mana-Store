import React from 'react';
import { ShoppingBag, Heart, Shield, HelpCircle, Phone, Mail, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-150 dark:border-slate-800/80 mt-16">
      {/* Upper Footer info */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Col 1 */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-black text-sm">M</span>
            </div>
            <span className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
              Mana<span className="text-orange-500 font-extrabold">Store</span>
            </span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed mt-2">
            Reducing store queue times and overcrowding during festivals. Order items online, pay securely via UPI, and collect once packed!
          </p>
        </div>

        {/* Col 2 */}
        <div>
          <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-widest mb-4">
            Opening Hours
          </h4>
          <ul className="text-xs text-gray-500 flex flex-col gap-2.5 font-medium">
            <li className="flex justify-between">
              <span>Monday – Saturday:</span>
              <span className="text-gray-800 dark:text-gray-300 font-bold">7:00 AM – 10:00 PM</span>
            </li>
            <li className="flex justify-between">
              <span>Sundays & Holidays:</span>
              <span className="text-emerald-600 font-bold">7:00 AM – 9:00 PM</span>
            </li>
            <li className="flex items-center gap-1.5 text-emerald-600 mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Accepting orders online now
            </li>
          </ul>
        </div>

        {/* Col 3 */}
        <div>
          <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-widest mb-4">
            Security & Support
          </h4>
          <ul className="text-xs text-gray-500 flex flex-col gap-3 font-medium">
            <li className="flex items-center gap-2 hover:text-emerald-600 transition-colors cursor-pointer">
              <Shield className="w-4 h-4 text-emerald-600" /> Secure JWT Authorization
            </li>
            <li className="flex items-center gap-2 hover:text-emerald-600 transition-colors cursor-pointer">
              <HelpCircle className="w-4 h-4 text-emerald-600" /> Direct Resolution Tickets
            </li>
            <li className="flex items-center gap-2 hover:text-emerald-600 transition-colors cursor-pointer">
              <Phone className="w-4 h-4 text-emerald-600" /> WhatsApp Click-to-Chat
            </li>
          </ul>
        </div>

        {/* Col 4 */}
        <div>
          <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-widest mb-4">
            Contact Store
          </h4>
          <ul className="text-xs text-gray-500 flex flex-col gap-3 font-medium">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <span>D-No: 147/11, Ramalayam Street , Line Gopalapuram , Dwarak Tirumala Mandal,Eluru,AP - 534425</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gray-400" />
              <span>+91 8688178286</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gray-400" />
              <span>pasupuletipavankumar257@gmail.com</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-100 dark:border-slate-800/80 py-6 text-center text-[11px] text-gray-400">
        <p>© 2026 Mana Store. Engineered for Smart Grocery Queues. All Rights Reserved.</p>
      </div>
    </footer>
  );
};
