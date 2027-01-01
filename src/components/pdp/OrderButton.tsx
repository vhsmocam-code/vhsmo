"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Bell } from "lucide-react";
import { track } from "@vercel/analytics";
import { useColor } from "@/lib/color-context";
import { useOrderNow } from "@/components/product/useOrderNow";
import { cn } from "@/lib/utils";

// Only loaded when someone opens it (it carries the country list).
const NotifyMeModal = dynamic(
  () => import("@/components/product/NotifyMeModal").then((m) => m.NotifyMeModal),
  { ssr: false },
);

/**
 * Order Now, or Notify me when the picked finish is sold out. `data-order-now`
 * is how the bottom bar knows a button is already on screen.
 */
export function OrderButton({ source, onOrder, className, label = "Order Now" }: { source: string; label?: React.ReactNode; onOrder?: () => void; className?: string }) {
  const { variant } = useColor();
  const { orderNow, adding } = useOrderNow(variant, source);
  const [notify, setNotify] = useState(false);
  // Stays true once opened, so the popup can animate out when closed.
  const [used, setUsed] = useState(false);
  if (!variant) return null;

  const base = "flex min-h-14 w-full items-center justify-center gap-2 rounded-full px-8 text-lg font-bold tracking-tight transition-[box-shadow,scale] duration-300 active:scale-[0.98]";
  if (variant.stock > 0) {
    return (
      <button
        type="button"
        data-order-now
        onClick={(e) => {
          onOrder?.();
          void orderNow(e.currentTarget);
        }}
        disabled={adding}
        className={cn(base, "bg-kodak text-darkroom shadow-[0_0.25rem_0_var(--color-darkroom)] hover:shadow-[0_0.4rem_0_var(--color-darkroom)] disabled:opacity-60", className)}
      >
        {adding ? "Adding…" : label}
      </button>
    );
  }
  return (
    <>
      <button
        type="button"
        data-order-now
        onClick={() => {
          track("notify_me_clicked", { source });
          setUsed(true);
          setNotify(true);
        }}
        className={cn(base, "bg-darkroom text-overexpose", className)}
      >
        <Bell aria-hidden className="size-5" />
        Notify me
      </button>
      {used && <NotifyMeModal variant={variant} open={notify} onClose={() => setNotify(false)} />}
    </>
  );
}
