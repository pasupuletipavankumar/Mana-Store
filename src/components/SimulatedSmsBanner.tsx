import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.js';
import { Copy, Check, X, MessageSquare } from 'lucide-react';

export const SimulatedSmsBanner: React.FC = () => {
  const { simulatedSms, clearSimulatedSms, showToast } = useApp();
  const [copied, setCopied] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    if (simulatedSms) {
      setIsVisible(true);
      setCopied(false);

      // Play a gentle simulated focus/vibe effect (CSS animation triggers)
      if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }

      // Automatically auto-clear/slide-out after 12 seconds if not closed
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(clearSimulatedSms, 400); // Allow exit transition to finish
      }, 12000);

      return () => clearTimeout(timer);
    }
  }, [simulatedSms, clearSimulatedSms]);

  if (!simulatedSms) return null;

  const handleCopy = () => {
    if (simulatedSms.otpCode) {
      navigator.clipboard.writeText(simulatedSms.otpCode);
      setCopied(true);
      showToast('OTP copied to clipboard!', 'success');
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(clearSimulatedSms, 400);
  };

  return (
    <div 
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-[10000] w-full max-w-sm px-4 transition-all duration-500 ease-out pointer-events-auto ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0'
      }`}
    >
      <div className="bg-slate-900/95 dark:bg-slate-950/98 text-slate-100 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-slate-700/50 backdrop-blur-md p-4 animate-bounce-subtle">
        {/* Lockscreen/Notification Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500 text-white p-1 rounded-md shrink-0">
              <MessageSquare className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Messages
            </span>
            <span className="text-[9px] text-slate-500 font-bold">• now</span>
          </div>
          <button 
            onClick={handleClose}
            className="text-slate-500 hover:text-slate-300 p-0.5 rounded-full hover:bg-slate-800 transition-colors"
            aria-label="Close message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Message Content */}
        <div className="flex items-start gap-3">
          <div className="flex-1 text-left">
            <span className="block text-[11px] font-black text-slate-300 tracking-wide uppercase">
              {simulatedSms.sender}
            </span>
            <p className="text-xs text-slate-200 mt-1 font-medium leading-relaxed">
              {simulatedSms.body}
            </p>
          </div>

          {/* Quick Copy Action */}
          {simulatedSms.otpCode && (
            <button
              onClick={handleCopy}
              className={`shrink-0 flex flex-col items-center justify-center gap-1 p-2 rounded-xl border transition-all ${
                copied 
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                  : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span className="text-[9px] font-extrabold uppercase">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span className="text-[9px] font-extrabold uppercase">Copy</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Swipe-up indicator bar simulating real smartphone touch UI */}
        <div className="w-12 h-1 bg-slate-700 rounded-full mx-auto mt-3 opacity-60" />
      </div>
    </div>
  );
};
