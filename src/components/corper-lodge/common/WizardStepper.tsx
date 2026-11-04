import { Check } from "lucide-react";
import { cn } from "@/lib/utils/utils";

export interface WizardStep {
  title: string;
  subtitle: string;
}

// numbered progress bar; finished steps show a tick
export default function WizardStepper({ steps, current }: { steps: WizardStep[]; current: number }) {
  return (
    <ol className="relative flex justify-between" aria-label="Booking progress">
      <span aria-hidden className="absolute inset-x-6 top-4 h-0.5 bg-border" />
      {steps.map((step, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        return (
          <li key={step.title} className="relative z-10 flex flex-col items-center flex-1 gap-1 text-center" aria-current={active ? "step" : undefined}>
            <span
              className={cn(
                "flex items-center justify-center text-xs font-semibold border-2 rounded-full size-8 bg-background",
                (done || active) && "bg-primary border-primary text-primary-foreground",
                !done && !active && "text-muted-foreground",
              )}
            >
              {done ? <Check className="size-4" /> : number}
            </span>
            <span className={cn("text-[11px] font-semibold leading-tight", !active && !done && "text-muted-foreground")}>
              {step.title}
            </span>
            <span className="hidden text-[10px] leading-tight text-muted-foreground sm:block">{step.subtitle}</span>
          </li>
        );
      })}
    </ol>
  );
}
