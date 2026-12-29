"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { CAMERA_WIFI } from "@/lib/setup";
import { cn } from "@/lib/utils";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

function CopyValue({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const onCopy = async () => {
    if (!(await copyText(value))) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex items-center justify-between gap-3 border-t-2 border-darkroom/15 py-3">
      <div>
        <p className="eyebrow text-darkroom/75">{label}</p>
        <p className="mt-1 select-all font-mono text-[1.35rem] min-[360px]:text-[1.6rem] font-bold leading-none sm:text-[1.8rem]">{value}</p>
      </div>
      <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className={cn(
            "flex min-h-11 min-w-[5rem] min-[360px]:min-w-[5.5rem] items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-bold transition-colors",
            copied ? "bg-darkroom-deep text-overexpose" : "bg-darkroom text-kodak hover:bg-darkroom-deep",
          )}
        >
          {copied ? (
            <Check aria-hidden className="size-3.5" strokeWidth={3} />
          ) : (
            <Copy aria-hidden className="size-3.5" />
          )}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
    </div>
  );
}

/**
 * The app's "Join manually" fallback on a luggage tag: factory network and
 * password, each one tap to copy. Hangs off the Wi-Fi print it belongs to.
 */
export function JoinDetails() {
  return (
    <div className="relative z-10 mx-auto -mt-3 w-[calc(100%-1.5rem)] max-w-[34rem] drop-shadow-[0.2rem_0.4rem_0.5rem_rgba(31,26,24,0.3)] sm:-mt-5 lg:mr-6">
      <div className="bg-kodak px-5 pb-5 pt-12 text-darkroom [clip-path:polygon(2.6rem_0,calc(100%-2.6rem)_0,100%_2.6rem,100%_100%,0_100%,0_2.6rem)] sm:px-8 sm:pb-7">
        <span aria-hidden className="absolute left-1/2 top-3.5 size-6 -translate-x-1/2 rounded-full border-[5px] border-darkroom bg-overexpose" />
        <h4 className="font-marker text-[1.6rem] leading-tight">prompt didn&apos;t show?</h4>
        <p className="mb-4 mt-2 max-w-[27rem] leading-relaxed">
          In your phone&apos;s Wi-Fi settings, look for a network ending in
          &ldquo;vhsmo&rdquo; and join it:
        </p>
        <CopyValue label="Network" value={CAMERA_WIFI.network} />
        <CopyValue label="Password" value={CAMERA_WIFI.password} />
        <p className="border-t-2 border-darkroom/15 pt-3.5 text-[0.95rem] leading-relaxed">
          Your phone may say &ldquo;no internet&rdquo;. That&apos;s completely normal.
        </p>
      </div>
    </div>
  );
}
