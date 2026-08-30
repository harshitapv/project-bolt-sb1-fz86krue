import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  maxWidth?: string;
}

export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-forest-900/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full ${maxWidth} bg-cream-50 rounded-t-3xl sm:rounded-3xl shadow-lift animate-pop max-h-[92vh] overflow-y-auto`}
      >
        {title && (
          <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-cream-50/90 backdrop-blur border-b border-forest-100">
            <h3 className="font-display text-lg font-semibold text-forest-800">{title}</h3>
            <button
              onClick={onClose}
              className="grid place-items-center w-9 h-9 rounded-full bg-white border border-forest-100 text-forest-600 hover:bg-forest-50 transition"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
