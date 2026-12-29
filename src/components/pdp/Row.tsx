import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import s from "./pdp.module.css";

/** A line that opens on tap. */
export function Row({ title, children, className, name }: { title: React.ReactNode; children: React.ReactNode; className?: string; name?: string }) {
  return (
    <details name={name} className={cn("group border-t border-darkroom/20", s.answer)}>
      <summary className={cn("flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-left font-bold hover:text-accent-strong", className)}>
        <span className="min-w-0">{title}</span>
        <Plus aria-hidden className="size-5 shrink-0 transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <div className="whitespace-pre-line pb-5 pr-6 leading-relaxed text-darkroom/80">{children}</div>
    </details>
  );
}
