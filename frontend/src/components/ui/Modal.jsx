import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

export default function Modal({ open, onClose, title, children, className }) {
  // Lock body scroll when open.
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className={cn(
          "relative z-10 w-full sm:max-w-md",
          "card rounded-b-none sm:rounded-2xl rounded-t-2xl shadow-2xl",
          "animate-fade-in p-6",
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold font-display">{title}</h2>
          <button
            onClick={onClose}
            className="btn-ghost rounded-lg p-1.5 text-base-200 hover:text-base-900 dark:hover:text-base-50"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
