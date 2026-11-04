import { useState } from "react";
import { MapPinned, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LODGE_LIMITS } from "@/constant/familyHouse";
import usePickupActions from "@/hooks/family-house/mutations/usePickupActions";
import appToast from "@/lib/appToast";
import type { AssemblyGate } from "@/types/familyHouse";
import ConfirmDialog from "../common/ConfirmDialog";
import { EmptyState } from "../common/QueryState";
import SectionCard from "../common/SectionCard";
import { onActionError } from "../common/useServerErrors";
import GateCard from "./GateCard";
import GateDialog from "./GateDialog";

// the list of assembly gates with add / edit / remove (setup step 5)
export default function GateManager({ lodgeId, gates }: { lodgeId: string; gates: AssemblyGate[] }) {
  const { removeGate } = usePickupActions(lodgeId);
  const [dialog, setDialog] = useState<{ gate: AssemblyGate | null } | null>(null);
  const [toRemove, setToRemove] = useState<AssemblyGate | null>(null);

  return (
    <SectionCard
      icon={MapPinned}
      title="Camp assembly gates"
      description="Where corpers gather. The first gate is the primary one."
      action={
        <Button size="sm" disabled={gates.length >= LODGE_LIMITS.maxGates} onClick={() => setDialog({ gate: null })}>
          <Plus /> Add gate
        </Button>
      }
    >
      {gates.length === 0 ? (
        <EmptyState title="No gates yet" hint="Add at least one gate before turning on pickup." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {gates.map((gate, i) => (
            <GateCard
              key={gate.id}
              gate={gate}
              index={i}
              actions={
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" aria-label="Edit gate" onClick={() => setDialog({ gate })}>
                    <Pencil />
                  </Button>
                  <Button size="icon" variant="ghost" aria-label="Remove gate" className="text-destructive" onClick={() => setToRemove(gate)}>
                    <Trash2 />
                  </Button>
                </div>
              }
            />
          ))}
        </div>
      )}

      <GateDialog open={Boolean(dialog)} lodgeId={lodgeId} gate={dialog?.gate} onClose={() => setDialog(null)} />
      <ConfirmDialog
        open={Boolean(toRemove)}
        title={`Remove ${toRemove?.name ?? "gate"}?`}
        description="A gate with active bookings cannot be removed."
        confirmLabel="Remove"
        destructive
        isLoading={removeGate.isPending}
        onClose={() => setToRemove(null)}
        onConfirm={() =>
          toRemove &&
          removeGate.mutate(toRemove.id, {
            onSuccess: () => {
              appToast({ title: "Gate removed" });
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
