import { useState } from "react";
import { Bell, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import useBatchActions from "@/hooks/family-house/mutations/useBatchActions";
import appToast from "@/lib/appToast";
import { NEXT_TRIP_STEP, TRIP_CAN_CANCEL } from "@/lib/family-house/statusStyles";
import type { PickupBatch } from "@/types/familyHouse";
import ConfirmDialog from "../common/ConfirmDialog";
import { onActionError } from "../common/useServerErrors";
import AlertRidersDialog from "./AlertRidersDialog";

// the dispatcher buttons of a trip: move it along, alert riders, cancel
export default function BatchOps({ lodgeId, batch }: { lodgeId: string; batch: PickupBatch }) {
  const { setStatus } = useBatchActions(lodgeId);
  const [alerting, setAlerting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const next = NEXT_TRIP_STEP[batch.status];
  const canAlert = batch.status !== "completed" && batch.status !== "cancelled";

  const move = (status: PickupBatch["status"], message: string, after?: () => void) =>
    setStatus.mutate(
      { batchId: batch.id, status },
      {
        onSuccess: () => {
          appToast({ title: message });
          after?.();
        },
        onError: (e) => {
          after?.();
          onActionError(e);
        },
      },
    );

  return (
    <div className="flex flex-wrap gap-2">
      {canAlert && (
        <Button size="sm" variant="outline" onClick={() => setAlerting(true)}>
          <Bell /> Alert riders
        </Button>
      )}
      {TRIP_CAN_CANCEL.includes(batch.status) && (
        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setCancelling(true)}>
          <XCircle /> Cancel
        </Button>
      )}
      {next && (
        <Button size="sm" disabled={setStatus.isPending} onClick={() => move(next.status, `${batch.label}: ${next.label.toLowerCase()}`)}>
          {setStatus.isPending && <Loader2 className="animate-spin" />}
          {next.label}
        </Button>
      )}

      <AlertRidersDialog open={alerting} lodgeId={lodgeId} batch={batch} onClose={() => setAlerting(false)} />
      <ConfirmDialog
        open={cancelling}
        title={`Cancel ${batch.label}?`}
        description="A trip with corpers already on board cannot be cancelled."
        confirmLabel="Cancel trip"
        destructive
        isLoading={setStatus.isPending}
        onClose={() => setCancelling(false)}
        onConfirm={() => move("cancelled", "Trip cancelled", () => setCancelling(false))}
      />
    </div>
  );
}
