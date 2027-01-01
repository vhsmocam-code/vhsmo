"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Truck, X } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { COD_FEE_DISPLAY } from "@/lib/cod/fee";

type Props = {
  open: boolean;
  /** Cash due on delivery, COD fee included. */
  total: number;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/** "This will confirm your COD order" prompt shown before a COD order is placed. */
export function CodConfirmModal({ open, total, loading, onConfirm, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-darkroom/60 backdrop-blur-sm"
            onClick={() => !loading && onClose()}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm your COD order"
            data-lenis-prevent
            className="relative max-h-[calc(100dvh-2.5rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-3xl bg-halide p-6 shadow-2xl sm:p-8"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              aria-label="Close"
              className="absolute right-2 top-2 flex size-10 items-center justify-center rounded-full text-darkroom/50 transition-colors hover:bg-darkroom/10 hover:text-darkroom disabled:opacity-40 sm:right-3 sm:top-3 sm:size-11"
            >
              <X className="size-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-bluehour text-halide">
                <Truck className="size-7" aria-hidden />
              </span>
              <h2 className="font-marker mt-5 text-3xl text-darkroom">
                Confirm your COD order
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-darkroom/70">
                Tapping confirm places your order. You&apos;ll pay{" "}
                <strong className="text-darkroom">{formatCurrency(total)}</strong>{" "}
                (includes the {formatCurrency(COD_FEE_DISPLAY)} COD fee) in cash
                or UPI when it arrives. Please keep your phone handy - our
                courier will call before delivery.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-bluehour px-8 py-4 text-base font-bold tracking-tight text-overexpose transition-all hover:shadow-[0_0_0_5px_rgba(16,147,255,0.25)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Placing order…
                  </>
                ) : (
                  "Yes, confirm order"
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="w-full rounded-full px-8 py-3 text-sm font-bold text-darkroom/65 transition-colors hover:bg-darkroom/[0.06] hover:text-darkroom disabled:opacity-40"
              >
                Go back
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
