import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import useBookingActions from "@/hooks/family-house/mutations/useBookingActions";
import appToast from "@/lib/appToast";
import { cn } from "@/lib/utils/utils";
import type { InventorySlot, UnassignedCorper } from "@/types/familyHouse";
import { EmptyState } from "../common/QueryState";
import { onActionError } from "../common/useServerErrors";

// the other way round from AssignBedDialog: a bed is chosen, pick a waiting corper
export default function AssignCorperDialog({
  slot,
  waiting,
  onClose,
}: {
  slot: InventorySlot | null;
  waiting: UnassignedCorper[];
  onClose: () => void;
}) {
  const { assignBed } = useBookingActions();
  const [picked, setPicked] = useState("");
  if (!slot) return null;
  const candidates = waiting.filter((c) => c.gender === slot.wing);

  const close = () => {
    setPicked("");
    onClose();
  };

  return (
    <Dialog open onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign bed {slot.code}</DialogTitle>
          <DialogDescription className="capitalize">{slot.wing} wing · {slot.bunkType} bunk</DialogDescription>
        </DialogHeader>
        {candidates.length === 0 ? (
          <EmptyState title="Nobody is waiting for a bed in this wing" />
        ) : (
          <ul className="space-y-2">
            {candidates.map((c) => (
              <li key={c.bookingId}>
                <button
                  type="button"
                  onClick={() => setPicked(c.bookingId)}
                  className={cn("w-full p-2.5 text-left border rounded-lg", picked === c.bookingId ? "border-primary bg-primary/10" : "hover:border-primary/40")}
                >
                  <span className="block text-sm font-medium">{c.fullName}</span>
                  <span className="block text-[11px] text-muted-foreground">{c.callUpNumber}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button
          disabled={!picked || assignBed.isPending}
          onClick={() =>
            assignBed.mutate(
              { bookingId: picked, bedSlotId: slot.id },
              { onSuccess: () => { appToast({ title: `Bed ${slot.code} assigned` }); close(); }, onError: onActionError },
            )
          }
        >
          {assignBed.isPending && <Loader2 className="animate-spin" />} Assign
        </Button>
      </DialogContent>
    </Dialog>
  );
}
