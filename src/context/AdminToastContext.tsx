'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: string;
}

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

interface AdminFeedbackContextType {
  toast: {
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
  };
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const AdminFeedbackContext = createContext<AdminFeedbackContextType | null>(null);

export function AdminFeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<(ConfirmOptions & { open: boolean }) | null>(null);
  const nextIdRef = useRef(1);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (variant: ToastVariant, message: string) => {
      const id = nextIdRef.current++;
      setToasts((prev) => [...prev.slice(-3), { id, variant, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, variant === 'error' ? 5000 : 3500);
    },
    [dismissToast]
  );

  const toast = React.useMemo(
    () => ({
      success: (message: string) => pushToast('success', message),
      error: (message: string) => pushToast('error', message),
      info: (message: string) => pushToast('info', message),
    }),
    [pushToast]
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setConfirmState({ ...options, open: true });
    });
  }, []);

  const closeConfirm = useCallback((result: boolean) => {
    setConfirmState(null);
    if (resolverRef.current) {
      const resolve = resolverRef.current;
      resolverRef.current = null;
      resolve(result);
    }
  }, []);

  useEffect(() => {
    if (!confirmState?.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, closeConfirm]);

  const variantStyles: Record<
    ToastVariant,
    { bg: string; border: string; color: string; iconColor: string; Icon: typeof CheckCircle2 }
  > = {
    success: {
      bg: '#ffffff',
      border: '#bbf7d0',
      color: '#14532d',
      iconColor: '#16a34a',
      Icon: CheckCircle2,
    },
    error: {
      bg: '#ffffff',
      border: '#fecaca',
      color: '#7f1d1d',
      iconColor: '#dc2626',
      Icon: AlertCircle,
    },
    info: {
      bg: '#ffffff',
      border: '#bfdbfe',
      color: '#1e3a8a',
      iconColor: '#2563eb',
      Icon: Info,
    },
  };

  return (
    <AdminFeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Global Toast Stack */}
      <div
        aria-live="polite"
        style={{
          position: 'fixed',
          top: '1.25rem',
          right: '1.25rem',
          zIndex: 300,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.625rem',
          maxWidth: '380px',
          width: 'calc(100vw - 2.5rem)',
          pointerEvents: 'none',
        }}
      >
        {toasts.map((item) => {
          const st = variantStyles[item.variant];
          const Icon = st.Icon;
          return (
            <div
              key={item.id}
              role={item.variant === 'error' ? 'alert' : 'status'}
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.75rem',
                padding: '0.875rem 1rem',
                borderRadius: '0.75rem',
                backgroundColor: st.bg,
                border: `1px solid ${st.border}`,
                borderLeft: `4px solid ${st.iconColor}`,
                color: st.color,
                boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.14), 0 4px 10px -2px rgba(15, 23, 42, 0.06)',
                animation: 'adminToastIn 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <Icon size={18} style={{ color: st.iconColor, flexShrink: 0, marginTop: '1px' }} />
              <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.45 }}>
                {item.message}
              </span>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Đóng thông báo"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '2px',
                  color: '#64748b',
                  cursor: 'pointer',
                  display: 'flex',
                  flexShrink: 0,
                }}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Global Confirm Modal */}
      {confirmState?.open && (
        <div
          onClick={() => closeConfirm(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 320,
            padding: '1rem',
            animation: 'adminFadeIn 0.16s ease',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '0.875rem',
              width: '100%',
              maxWidth: '420px',
              padding: '1.5rem',
              boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
              animation: 'adminModalIn 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  minWidth: '40px',
                  borderRadius: '0.625rem',
                  backgroundColor: confirmState.danger === false ? '#eff6ff' : '#fef2f2',
                  color: confirmState.danger === false ? '#2563eb' : '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: `1px solid ${confirmState.danger === false ? '#bfdbfe' : '#fecaca'}`,
                }}
              >
                <AlertTriangle size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                  {confirmState.title || 'Xác nhận thao tác'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#475569', lineHeight: 1.55 }}>
                  {confirmState.message}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem' }}>
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                style={{
                  backgroundColor: '#f8fafc',
                  color: '#475569',
                  border: '1px solid #cbd5e1',
                  padding: '0.55rem 1.1rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                {confirmState.cancelText || 'Hủy bỏ'}
              </button>
              <button
                type="button"
                onClick={() => closeConfirm(true)}
                style={{
                  backgroundColor: confirmState.danger === false ? '#2563eb' : '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  padding: '0.55rem 1.15rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow:
                    confirmState.danger === false
                      ? '0 2px 6px rgba(37, 99, 235, 0.3)'
                      : '0 2px 6px rgba(220, 38, 38, 0.3)',
                }}
              >
                {confirmState.confirmText || 'Xóa'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes adminToastIn {
          from { opacity: 0; transform: translateX(18px) scale(0.96); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes adminFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes adminModalIn {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </AdminFeedbackContext.Provider>
  );
}

export function useAdminFeedback() {
  const ctx = useContext(AdminFeedbackContext);
  if (!ctx) {
    throw new Error('useAdminFeedback must be used within an AdminFeedbackProvider');
  }
  return ctx;
}

