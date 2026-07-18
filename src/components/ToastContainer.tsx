import React from 'react';
import { useApp } from '../context/AppContext.js';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let bgColor = 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100';
        let Icon = Info;
        let iconColor = 'text-blue-500';

        if (toast.type === 'success') {
          bgColor = 'bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200';
          Icon = CheckCircle;
          iconColor = 'text-emerald-500';
        } else if (toast.type === 'error') {
          bgColor = 'bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200';
          Icon = AlertCircle;
          iconColor = 'text-rose-500';
        } else if (toast.type === 'info') {
          bgColor = 'bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-200';
          Icon = Info;
          iconColor = 'text-blue-500';
        }

        return (
          <div
            key={toast.id}
            onClick={() => dismissToast(toast.id)}
            className={`flex items-center gap-3 p-4 rounded-xl shadow-lg transition-all duration-300 pointer-events-auto animate-fade-in cursor-pointer hover:opacity-90 select-none ${bgColor}`}
          >
            <Icon className={`w-5 h-5 flex-shrink-0 ${iconColor}`} />
            <span className="text-sm font-medium flex-grow">{toast.text}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                dismissToast(toast.id);
              }}
              className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4 text-gray-400 dark:text-gray-300" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
