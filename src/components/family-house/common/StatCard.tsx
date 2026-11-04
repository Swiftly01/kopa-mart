import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/utils";

// big number tile used on every family-house screen
export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "primary",
}: {
  icon: ElementType;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "primary" | "success" | "warning" | "muted";
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    muted: "bg-secondary text-secondary-foreground",
  };
  return (
    <div className="flex items-start gap-3 p-3 sm:p-4 card-listing">
      <span
        className={cn(
          "flex items-center justify-center size-9 sm:size-10 rounded-xl shrink-0",
          tones[tone],
        )}
      >
        <Icon className="size-4 sm:size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-medium tracking-wider uppercase text-muted-foreground">
          {label}
        </p>
        <p className="text-xl font-bold leading-tight sm:text-2xl">{value}</p>
        {hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}
