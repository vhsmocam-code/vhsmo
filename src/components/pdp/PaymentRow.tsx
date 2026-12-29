import Image from "next/image";

/** Card and rail marks, smaller than the footer's. */
export function PaymentRow() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="sr-only">We accept</span>
      <Image src="/payments/upi.svg" alt="UPI" width={57} height={20} unoptimized className="h-4 w-auto" />
      <Image src="/payments/visa.svg" alt="Visa" width={49} height={16} unoptimized className="h-3.5 w-auto" />
      <Image src="/payments/mastercard.svg" alt="Mastercard" width={39} height={24} unoptimized className="h-5 w-auto" />
      <Image src="/payments/rupay.jpg" alt="RuPay" width={59} height={20} unoptimized className="h-4 w-auto mix-blend-multiply" />
    </div>
  );
}
