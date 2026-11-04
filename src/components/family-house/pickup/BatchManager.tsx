import { useState } from "react";
import { Bus, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LODGE_LIMITS } from "@/constant/familyHouse";
import useBatchActions from "@/hooks/family-house/mutations/useBatchActions";
import appToast from "@/lib/appToast";
import type { AssemblyGate, PickupBatch } from "@/types/familyHouse";
import ConfirmDialog from "../common/ConfirmDialog";
import { EmptyState } from "../common/QueryState";
import SectionCard from "../common/SectionCard";
import { onActionError } from "../common/useServerErrors";
import BatchCard from "./BatchCard";
import BatchDialog from "./BatchDialog";

// scheduled departure windows with add / edit / remove (setup step 5)
export default function BatchManager({
  lodgeId,
  batches,
  gates,
}: {
  lodgeId: string;
  batches: PickupBatch[];
  gates: AssemblyGate[];
}) {
  const { remove } = useBatchActions(lodgeId);
  const [dialog, setDialog] = useState<{ batch: PickupBatch | null } | null>(null);
  const [toRemove, setToRemove] = useState<PickupBatch | null>(null);

  return (
    <SectionCard
      icon={Bus}
      title="Scheduled departure windows"
      description="Shuttle trips that carry corpers from camp to the lodge."
      action={
        <Button size="sm" disabled={batches.length >= LODGE_LIMITS.maxBatches} onClick={() => setDialog({ batch: null })}>
          <Plus /> Add trip
        </Button>
      }
    >
      {batches.length === 0 ? (
        <EmptyState title="No trips yet" hint="Add at least one trip before turning on pickup." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {batches.map((batch) => (
            <BatchCard
              key={batch.id}
              batch={batch}
              actions={
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" aria-label="Edit trip" onClick={() => setDialog({ batch })}>
                    <Pencil />
                  </Button>
                  <Button size="icon" variant="ghost" aria-label="Remove trip" className="text-destructive" onClick={() => setToRemove(batch)}>
                    <Trash2 />
                  </Button>
                </div>
              }
            />
          ))}
        </div>
      )}

      <BatchDialog open={Boolean(dialog)} lodgeId={lodgeId} gates={gates} batch={dialog?.batch} onClose={() => setDialog(null)} />
      <ConfirmDialog
        open={Boolean(toRemove)}
        title={`Remove ${toRemove?.label ?? "trip"}?`}
        description="A trip with active bookings cannot be deleted."
        confirmLabel="Remove"
        destructive
        isLoading={remove.isPending}
        onClose={() => setToRemove(null)}
        onConfirm={() =>
          toRemove &&
          remove.mutate(toRemove.id, {
            onSuccess: () => {
              appToast({ title: "Trip removed" });
              setToRemove(null);
            },
            onError: (e) => {
              setToRemove(null);
              onActionError(e);
            },
          })
        }
      />
    </SectionCard>
  );
}
