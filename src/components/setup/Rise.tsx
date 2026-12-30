"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import s from "./setup.module.css";

/** Settles into place the first time it is seen. Plain CSS, so the server and the browser always agree. */
export function Rise({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.dataset.in = "true";
        io.disconnect();
      },
      { rootMargin: "0px 0px -60px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn(s.rise, className)}>
      {children}
    </div>
  );
}
