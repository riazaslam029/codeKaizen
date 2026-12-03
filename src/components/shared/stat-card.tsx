import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* Sehat Stock pastel KPI fills in light mode (#141110 ink), accessible dark charcoal with accent border in dark mode */
const CARD_TONE = {
  primary: "bg-card dark:border-t-[#ff7854] dark:border-t-2",
  warning: "bg-[#ffd46e] text-[#141110] dark:bg-card dark:text-card-foreground dark:border-t-[#ffd46e] dark:border-t-2",
  info: "bg-[#8fc6e8] text-[#141110] dark:bg-card dark:text-card-foreground dark:border-t-[#8fc6e8] dark:border-t-2",
  success: "bg-[#b9c48a] text-[#141110] dark:bg-card dark:text-card-foreground dark:border-t-[#b9c48a] dark:border-t-2",
  danger: "bg-[#f6a9c2] text-[#141110] dark:bg-card dark:text-card-foreground dark:border-t-[#f6a9c2] dark:border-t-2",
  neutral: "bg-card dark:border-t-[#c7bdb0] dark:border-t-2",
} as const;

const ICON_TONE = {
  primary: "bg-primary/12 text-primary",
  success: "bg-[#141110]/12 text-[#141110] dark:bg-success/15 dark:text-success",
  warning: "bg-[#141110]/12 text-[#141110] dark:bg-warning/15 dark:text-amber-300",
  danger: "bg-[#141110]/12 text-[#141110] dark:bg-destructive/15 dark:text-destructive",
  info: "bg-[#141110]/12 text-[#141110] dark:bg-chart-2/15 dark:text-chart-2",
  neutral: "bg-muted text-muted-foreground",
} as const;

const SUB_TONE = {
  primary: "text-muted-foreground",
  success: "text-[#141110]/80 dark:text-muted-foreground",
  warning: "text-[#141110]/80 dark:text-muted-foreground",
  danger: "text-[#141110]/80 dark:text-muted-foreground",
  info: "text-[#141110]/80 dark:text-muted-foreground",
  neutral: "text-muted-foreground",
} as const;

export type StatTone = keyof typeof CARD_TONE;

/** Sehat Stock-styled KPI card: pastel surface tokens, uppercase label, condensed Archivo figure, and sub-line. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: number | string;
  hint: string;
  icon: LucideIcon;
  tone?: StatTone;
}) {
  return (
    <Card className={cn("reveal-item lift h-full min-w-0 gap-0 border-[1.5px] border-border py-0 shadow-none", CARD_TONE[tone])}>
      <CardContent className="flex h-full min-w-0 flex-col gap-3 p-4 sm:p-5">
        <div className="flex min-h-9 min-w-0 items-center gap-2">
          <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", ICON_TONE[tone])}>
            <Icon className="size-4" aria-hidden />
          </span>
          <p className={cn("min-w-0 break-words text-[11px] leading-tight font-bold tracking-wide uppercase sm:text-xs", SUB_TONE[tone])}>{label}</p>
        </div>
        <p className="font-display tabular text-2xl font-extrabold tracking-tight sm:text-3xl">{value}</p>
        <p className={cn("mt-auto text-xs font-medium", SUB_TONE[tone])}>{hint}</p>
      </CardContent>
    </Card>
  );
}
