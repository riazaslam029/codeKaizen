import { cn } from "@/lib/utils";

/** Sehat Stock-inspired tilted Yellowtail script wordmark + condensed Archivo sub-label. */
export function Brand({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-2", className)}>
      <span className="font-yellowtail -rotate-6 text-[24px] leading-none whitespace-nowrap text-[#ef4a23] select-none sm:text-[28px]">
        CodeKaizen
      </span>
      <span
        className={cn(
          "hidden rounded-md px-1.5 py-0.5 font-mono-code text-[10px] font-semibold tracking-[0.12em] whitespace-nowrap uppercase sm:inline-block",
          inverted ? "bg-[#ffd46e] text-[#141110]" : "border border-[#141110]/15 bg-[#ffd46e] text-[#141110]",
        )}
      >
        Exams 5.3
      </span>
    </span>
  );
}
