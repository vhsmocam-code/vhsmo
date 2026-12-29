import { cn } from "@/lib/utils";

/**
 * A white-bordered print held up by a strip of tape: the same object as the
 * prints on the landing page's story wall. Everything the setup guide would
 * otherwise put in a card sits on one of these.
 */
export function Print({
  children,
  rotate = 0,
  tape = true,
  className,
}: {
  children: React.ReactNode;
  rotate?: number;
  tape?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative bg-overexpose p-2.5 text-darkroom shadow-[0.25rem_0.5rem_1.1rem_rgba(31,26,24,0.24)] sm:p-3",
        className,
      )}
      style={{ rotate: `${rotate}deg` }}
    >
      {tape && <span aria-hidden className="tape -top-3 left-1/2 z-10 -translate-x-1/2 -rotate-2" />}
      {children}
    </div>
  );
}
