/**
 * Toast Component - Theme-aware notification toasts
 * Replaces browser alert() with app-matching notifications
 */

'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useTheme } from '@/lib/theme';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastContextType {
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const { theme } = useTheme();

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, message, type }]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const getTypeStyles = (type: Toast['type']) => {
    switch (type) {
      case 'success':
        return { bg: '#22c55e', icon: '✓' };
      case 'error':
        return { bg: '#ef4444', icon: '!' };
      case 'info':
      default:
        return { bg: theme.colors.accent, icon: 'i' };
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast Container */}
      <div className="fixed bottom-20 left-0 right-0 z-50 flex flex-col items-center gap-2 px-4 pointer-events-none">
        {toasts.map((toast) => {
          const styles = getTypeStyles(toast.type);
          return (
            <div
              key={toast.id}
              className="pointer-events-auto animate-slide-up px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 max-w-sm"
              style={{
                background: `linear-gradient(145deg, ${theme.colors.secondary}ee, ${theme.colors.primary}ee)`,
                border: `1px solid ${styles.bg}40`,
                backdropFilter: 'blur(8px)',
              }}
              onClick={() => removeToast(toast.id)}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold text-white"
                style={{ background: styles.bg }}
              >
                {styles.icon}
              </div>
              <span style={{ color: theme.colors.text }} className="text-sm">
                {toast.message}
              </span>
            </div>
          );
        })}
      </div>

      <style jsx global>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </ToastContext.Provider>
  );
}
