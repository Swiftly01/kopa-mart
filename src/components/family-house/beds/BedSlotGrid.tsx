import { Hourglass, Lock, BedDouble } from "lucide-react";
import { BED_STATUS } from "@/lib/family-house/statusStyles";
import { cn } from "@/lib/utils/utils";
import type { BedSlot } from "@/types/familyHouse";

const ICON = { available: BedDouble, in_transit: Hourglass, occupied: Lock, held: Lock };

// the interactive bunk matrix: tap a bed to open it. 2 columns on phones,
// up to 8 on wide screens.
export default function BedSlotGrid({
  slots,
  onSelect,
}: {
  slots: BedSlot[];
  onSelect?: (slot: BedSlot) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-8">
      {slots.map((slot) => {
        const style = BED_STATUS[slot.status];
        const Icon = ICON[slot.status];
        return (
          <li key={slot.id}>
            <button
              type="button"
              disabled={!onSelect}
              onClick={() => onSelect?.(slot)}
              className={cn(
                "w-full p-2 space-y-1 text-left border rounded-lg transition-shadow hover:shadow-soft",
                style.cell,
              )}
            >
              <span className="flex items-center justify-between text-[11px] font-semibold">
                {slot.code}
                <Icon className="size-3.5 text-muted-foreground" />
              </span>
              <span className="block text-xs capitalize">{slot.bunkType} bunk</span>
              <span
                className={cn(
                  "block text-[10px] px-1.5 py-0.5 rounded truncate",
                  style.className,
                )}
              >
                {slot.occupantLabel ?? style.label}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function BedLegend() {
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
      {(Object.keys(BED_STATUS) as (keyof typeof BED_STATUS)[]).map((k) => (
        <span key={k} className="flex items-center gap-1">
          <span className={cn("size-2 rounded-full border", BED_STATUS[k].cell)} />
          {BED_STATUS[k].label}
        </span>
      ))}
    </p>
  );
}
