import { Settings2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BED_STATUS } from "@/lib/family-house/statusStyles";
import { cn } from "@/lib/utils/utils";
import type { InventorySlot } from "@/types/familyHouse";
import StatusBadge from "../common/StatusBadge";

// one bed inside a room: who sleeps there, or "Assign" when it is free
export default function SlotRow({
  slot,
  onAssign,
  onEdit,
}: {
  slot: InventorySlot;
  onAssign: (slot: InventorySlot) => void;
  onEdit: (slot: InventorySlot) => void;
}) {
  return (
    <li className={cn("flex items-center gap-2 p-2 border rounded-lg", BED_STATUS[slot.status].cell)}>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate">
          {slot.occupant?.name ?? slot.occupantLabel ?? "Slot available"}
        </p>
        <p className="text-[11px] text-muted-foreground capitalize">
          {slot.code} · {slot.bunkType} bunk{slot.locationNote ? ` · ${slot.locationNote}` : ""}
        </p>
      </div>
      {slot.occupant?.status && slot.status !== "available" && <StatusBadge style={BED_STATUS[slot.status]} />}
      {slot.status === "available" && (
        <Button size="sm" variant="outline" onClick={() => onAssign(slot)}>
          <UserPlus /> Assign
        </Button>
      )}
      <Button size="icon" variant="ghost" aria-label={`Edit ${slot.code}`} onClick={() => onEdit(slot)}>
        <Settings2 />
      </Button>
    </li>
  );
}
