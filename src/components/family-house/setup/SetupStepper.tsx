import { Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { SETUP_STEPS } from "@/constant/familyHouse";
import { cn } from "@/lib/utils/utils";
import type { LodgeSetup } from "@/types/familyHouse";

// "Lodge Setup Progress Wizard": tap any step to jump to it.
// On phones the five steps scroll sideways; from tablet up they share the row.
export default function SetupStepper({
  current,
  setup,
  onSelect,
}: {
  current: number;
  setup: LodgeSetup;
  onSelect: (step: number) => void;
}) {
  return (
    <div className="p-4 space-y-3 card-listing !transform-none">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">Lodge setup progress</p>
        <div className="flex items-center gap-2 min-w-[8rem] sm:min-w-[12rem]">
          <Progress value={setup.progressPercent} className="h-2" />
          <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
            {setup.completed}/{setup.totalSteps}
          </span>
        </div>
      </div>

      <ol className="flex gap-2 pb-1 overflow-x-auto no-scrollbar md:grid md:grid-cols-5">
        {SETUP_STEPS.map((s) => {
          const done = setup.steps[s.key];
          const active = s.step === current;
          return (
            <li key={s.key} className="shrink-0 md:shrink">
              <button
                type="button"
                onClick={() => onSelect(s.step)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 w-40 md:w-full p-2.5 text-left border rounded-xl transition-colors",
                  active
                    ? "border-primary bg-primary/10"
                    : done
                      ? "border-success/40 bg-success/5"
                      : "bg-secondary/50 border-transparent",
                )}
              >
                <span
                  className={cn(
                    "flex items-center justify-center text-xs font-semibold rounded-full size-6 shrink-0",
                    done || active
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground",
                  )}
                >
                  {done && !active ? <Check className="size-3.5" /> : s.step}
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] uppercase text-muted-foreground">
                    Step {s.step}
                  </span>
                  <span className="block text-xs font-semibold truncate">{s.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
