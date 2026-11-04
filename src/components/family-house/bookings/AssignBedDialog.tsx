import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import useBookingActions from "@/hooks/family-house/mutations/useBookingActions";
import useGetBedSlots from "@/hooks/family-house/queries/useGetBedSlots";
import appToast from "@/lib/appToast";
import { cn } from "@/lib/utils/utils";
import type { Wing } from "@/types/familyHouse";
import QueryState, { EmptyState } from "../common/QueryState";
import { onActionError } from "../common/useServerErrors";

// the least this dialog needs to know about a corper (a Booking or an unassigned row)
export interface AssignTarget {
  id: string;
  fullName: string;
  gender: Wing;
  hasBed: boolean;
}

// "Assign" / "Reallocate bed": pick a free bed in the corper's wing
export default function AssignBedDialog({
  booking,
  lodgeId,
  onClose,
}: {
  booking: AssignTarget | null;
  lodgeId: string;
  onClose: () => void;
}) {
  const { assignBed } = useBookingActions();
  const slots = useGetBedSlots(lodgeId, Boolean(booking));
  const [picked, setPicked] = useState<string>("");

  if (!booking) return null;
  const free = (slots.data?.slots ?? []).filter((s) => s.status === "available" && s.wing === booking.gender);

  const close = () => {
    setPicked("");
    onClose();
  };

  return (
    <Dialog open onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{booking.hasBed ? "Reallocate bed" : "Assign a bed"}</DialogTitle>
          <DialogDescription>
            {booking.fullName} · free beds in the {booking.gender === "male" ? "brothers" : "sisters"} wing
          </DialogDescription>
        </DialogHeader>

        <QueryState isLoading={slots.isLoading} isError={slots.isError} onRetry={slots.refetch}>
          {free.length === 0 ? (
            <EmptyState title="No free bed in this wing" hint="Add beds in Setup or free one up." />
          ) : (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {free.map((slot) => (
                <li key={slot.id}>
                  <button
                    type="button"
                    onClick={() => setPicked(slot.id)}
                    className={cn(
                      "w-full p-2 text-left border rounded-lg text-xs",
                      picked === slot.id ? "border-primary bg-primary/10" : "hover:border-primary/40",
                    )}
                  >
                    <span className="block font-semibold">{slot.code}</span>
                    <span className="block capitalize">{slot.bunkType} bunk</span>
                    {slot.locationNote && <span className="block text-muted-foreground">{slot.locationNote}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </QueryState>

        <Button
          disabled={!picked || assignBed.isPending}
          onClick={() =>
            assignBed.mutate(
              { bookingId: booking.id, bedSlotId: picked },
              {
                onSuccess: () => {
                  appToast({ title: "Bed assigned" });
                  close();
                },
                onError: onActionError,
              },
            )
          }
        >
          {assignBed.isPending && <Loader2 className="animate-spin" />} Confirm bed
        </Button>
      </DialogContent>
    </Dialog>
  );
}
