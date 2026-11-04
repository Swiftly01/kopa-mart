import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import useBookingActions from "@/hooks/family-house/mutations/useBookingActions";
import appToast from "@/lib/appToast";
import type { Booking, TransitStatus } from "@/types/familyHouseBooking";
import { onActionError } from "../common/useServerErrors";

const NEXT: Record<TransitStatus, { status: Exclude<TransitStatus, "awaiting">; label: string } | null> = {
  awaiting: { status: "at_gate", label: "Mark at gate" },
  at_gate: { status: "boarded", label: "Board bus" },
  boarded: { status: "arrived", label: "Mark arrived" },
  arrived: null,
};

// moves one corper along: awaiting -> at gate -> on the bus -> arrived
export default function TransitActions({ booking }: { booking: Booking }) {
  const { setTransit } = useBookingActions();
  const next = booking.transit ? NEXT[booking.transit.status] : null;
  const active = booking.status === "pending" || booking.status === "confirmed" || booking.status === "checked_in";
  if (!next || !active || !booking.pickup?.batch) return null;

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={setTransit.isPending}
      onClick={(e) => {
        e.stopPropagation();
        setTransit.mutate(
          { bookingId: booking.id, status: next.status },
          { onSuccess: () => appToast({ title: `${booking.fullName}: ${next.label.toLowerCase()}` }), onError: onActionError },
        );
      }}
    >
      {setTransit.isPending && <Loader2 className="animate-spin" />}
      {next.label}
    </Button>
  );
}
