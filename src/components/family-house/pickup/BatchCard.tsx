import type { ReactNode } from "react";
import { Clock, Truck } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { TRIP_STATUS } from "@/lib/family-house/statusStyles";
import { formatTime, formatTimeRange } from "@/lib/family-house/time";
import type { PickupBatch } from "@/types/familyHouse";
import type { TransitBatch } from "@/types/familyHousePickup";
import StatusBadge from "../common/StatusBadge";
import ContactButtons from "../common/ContactButtons";

// one shuttle trip. `actions` is where the setup step puts edit/delete and the
// dashboard puts the status buttons.
export default function BatchCard({
  batch,
  actions,
}: {
  batch: PickupBatch | TransitBatch;
  actions?: ReactNode;
}) {
  const live = "boarded" in batch ? batch : null;
  const inTransit = batch.status === "in_transit";
  const filled = batch.capacity ? (batch.seatsBooked / batch.capacity) * 100 : 0;

  return (
    <div className="flex flex-col p-3 space-y-2 border rounded-xl bg-card">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{batch.label}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3" /> {formatTimeRange(batch.startTime, batch.endTime)}
          </p>
        </div>
        <StatusBadge style={TRIP_STATUS[batch.status]} />
      </div>

      {(batch.vehicleName || batch.driverName) && (
        <p className="flex items-start gap-1 text-xs">
          <Truck className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
          <span>
            {batch.vehicleName}
            {batch.driverName && <span className="text-muted-foreground"> · {batch.driverName}</span>}
          </span>
        </p>
      )}
      {batch.gate && <p className="text-xs text-muted-foreground">From {batch.gate.name}</p>}
      {batch.vehicleNote && <p className="text-xs text-muted-foreground">{batch.vehicleNote}</p>}

      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span>{batch.seatsBooked} seats booked</span>
          <span className="text-muted-foreground">
            {batch.seatsLeft} left · capacity {batch.capacity}
          </span>
        </div>
        <Progress value={filled} className="h-1.5" />
      </div>

      {inTransit && (
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span>{batch.progressPercent}% travelled</span>
            {batch.etaMinutesRemaining !== null && <span>ETA {batch.etaMinutesRemaining} min</span>}
          </div>
          <Progress value={batch.progressPercent} className="h-1.5" />
        </div>
      )}

      {live && (
        <p className="text-[11px] text-muted-foreground">
          At gate {live.atGate} · on board {live.boarded} · arrived {live.arrived}
          {batch.departedAt && ` · left ${formatTime(new Date(batch.departedAt).toTimeString().slice(0, 5))}`}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 mt-auto">
        <ContactButtons phone={batch.driverPhone} size="icon" />
        {actions}
      </div>
    </div>
  );
}
