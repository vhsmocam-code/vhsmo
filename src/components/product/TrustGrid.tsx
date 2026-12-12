import Image from "next/image";
import { Banknote, Lock, ShieldCheck, Truck } from "lucide-react";
import { COD_FEE_DISPLAY as COD_FEE } from "@/lib/cod/fee";

const items = [
  { Icon: Truck, title: "Free shipping", line: "Anywhere in India" },
  { Icon: Banknote, title: "Cash on delivery", line: `Available · ₹${COD_FEE} fee` },
  { Icon: ShieldCheck, title: "1-year warranty", line: "Free replacement if it arrives damaged" },
  { Icon: Lock, title: "Secure checkout", line: "UPI, cards & net banking via Razorpay" },
] as const;

/** The four reasons-not-to-worry under the buy button. Every line restates
 *  a real policy (shipping, COD, legal/refund) - nothing aspirational. */
export function TrustGrid() {
  return (
    <div className="mt-5">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-darkroom/10 bg-darkroom/10">
        {items.map(({ Icon, title, line }) => (
          <li key={title} className="flex items-start gap-2.5 bg-overexpose/70 p-3.5">
            <Icon className="mt-0.5 size-5 shrink-0 text-bluehour" strokeWidth={1.8} />
            <span className="min-w-0">
              <span className="block text-sm font-bold leading-tight text-darkroom">{title}</span>
              <span className="mt-0.5 block text-xs leading-snug text-darkroom/65">{line}</span>
            </span>
          </li>
        ))}
      </ul>
      <PaymentRow />
    </div>
  );
}

/** Card / rail marks, smaller than the footer's. */
export function PaymentRow({ className = "mt-4" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 ${className}`}>
      <span className="text-xs text-darkroom/55">We accept</span>
      <Image src="/payments/upi.svg" alt="UPI" width={57} height={20} unoptimized className="h-4 w-auto" />
      <Image src="/payments/visa.svg" alt="Visa" width={49} height={16} unoptimized className="h-3.5 w-auto" />
      <Image src="/payments/mastercard.svg" alt="Mastercard" width={39} height={24} unoptimized className="h-5 w-auto" />
      <Image src="/payments/rupay.jpg" alt="RuPay" width={59} height={20} unoptimized className="h-4 w-auto mix-blend-multiply" />
    </div>
  );
}
