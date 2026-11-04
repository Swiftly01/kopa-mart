import { Check } from "lucide-react";
import { INVENTORY_MODES } from "@/constant/familyHouse";
import useLodgeActions from "@/hooks/family-house/mutations/useLodgeActions";
import appToast from "@/lib/appToast";
import { cn } from "@/lib/utils/utils";
import type { InventoryMode } from "@/types/familyHouse";
import { onActionError } from "../common/useServerErrors";

// "Lodge structural operating mode": bunks, rooms, or a hybrid / open hall
export default function ModeSwitcher({ lodgeId, mode }: { lodgeId: string; mode: InventoryMode }) {
  const { update } = useLodgeActions();
  const choose = (next: InventoryMode) => {
    if (next === mode) return;
    update.mutate(
      { lodgeId, payload: { inventoryMode: next } },
      { onSuccess: () => appToast({ title: "Operating mode updated" }), onError: onActionError },
    );
  };

  return (
    <div className="grid gap-3 md:grid-cols-3" role="radiogroup" aria-label="Lodge operating mode">
      {INVENTORY_MODES.map((m) => {
        const active = m.value === mode;
        return (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={update.isPending}
            onClick={() => choose(m.value)}
            className={cn(
              "p-3 space-y-1 text-left border rounded-xl transition-colors",
              active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/40",
            )}
          >
            <span className="flex items-center justify-between text-sm font-semibold">
              {m.title}
              {active && <Check className="size-4" />}
            </span>
            <span className={cn("block text-xs", active ? "text-primary-foreground/80" : "text-muted-foreground")}>{m.hint}</span>
            <span className={cn("block text-[10px] uppercase", active ? "text-primary-foreground/70" : "text-primary")}>{m.tag}</span>
          </button>
        );
      })}
    </div>
  );
}
