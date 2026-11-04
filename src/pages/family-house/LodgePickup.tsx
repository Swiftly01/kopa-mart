import { useState } from "react";
import { Link } from "react-router-dom";
import { Bus, MapPinned, Pencil, Plus } from "lucide-react";
import QueryState, { EmptyState } from "@/components/family-house/common/QueryState";
import SectionCard from "@/components/family-house/common/SectionCard";
import BatchCard from "@/components/family-house/pickup/BatchCard";
import BatchDialog from "@/components/family-house/pickup/BatchDialog";
import BatchOps from "@/components/family-house/pickup/BatchOps";
import CorridorCard from "@/components/family-house/pickup/CorridorCard";
import GateCard from "@/components/family-house/pickup/GateCard";
import GateDialog from "@/components/family-house/pickup/GateDialog";
import PickupManifest from "@/components/family-house/pickup/PickupManifest";
import TransitStats from "@/components/family-house/pickup/TransitStats";
import { Button } from "@/components/ui/button";
import useLodgeContext from "@/hooks/family-house/custom/useLodgeContext";
import useGetTransit from "@/hooks/family-house/queries/useGetTransit";
import { formatPickupDate } from "@/lib/family-house/time";
import type { AssemblyGate, PickupBatch } from "@/types/familyHouse";

// Pickup Logistics: live dispatcher for the camp-to-lodge shuttles
export default function LodgePickup() {
  const { lodge } = useLodgeContext();
  const transit = useGetTransit(lodge.id);
  const [batchDialog, setBatchDialog] = useState<{ batch: PickupBatch | null } | null>(null);
  const [gateDialog, setGateDialog] = useState<{ gate: AssemblyGate | null } | null>(null);

  if (!lodge.pickup.enabled) {
    return (
      <div className="py-12 space-y-3 text-center card-listing !transform-none">
        <Bus className="mx-auto size-10 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Free camp pickup is switched off for this lodge.</p>
        <Button asChild variant="outline">
          <Link to={`/family-house/lodges/${lodge.id}/setup?step=5`}>Turn it on in Setup</Link>
        </Button>
      </div>
    );
  }

  const data = transit.data;

  return (
    <div className="space-y-4">
      <QueryState isLoading={transit.isLoading} isError={transit.isError} onRetry={transit.refetch}>
        {data && (
          <>
            <p className="text-xs text-muted-foreground">
              Pickup date: <span className="font-medium text-foreground">{formatPickupDate(data.date)}</span>
              {data.logisticsLead?.name && <> · Logistics: {data.logisticsLead.name}{data.logisticsLead.phone ? ` (${data.logisticsLead.phone})` : ""}</>}
            </p>
            <TransitStats stats={data.stats} />

            <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:items-start">
              <SectionCard
                icon={MapPinned}
                title="Designated camp assembly gates"
                action={<Button size="sm" variant="outline" onClick={() => setGateDialog({ gate: null })}><Plus /> Add gate</Button>}
              >
                {data.gates.length === 0 ? (
                  <EmptyState title="No assembly gates yet" />
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {data.gates.map((gate, i) => (
                      <GateCard
                        key={gate.id}
                        gate={gate}
                        index={i}
                        waiting={gate.waiting}
                        registered={gate.registered}
                        actions={<Button size="icon" variant="ghost" aria-label="Edit gate" onClick={() => setGateDialog({ gate })}><Pencil /></Button>}
                      />
                    ))}
                  </div>
                )}
              </SectionCard>
              <CorridorCard corridor={data.corridor} />
            </div>

            <SectionCard
              icon={Bus}
              title="Shuttle batch dispatcher"
              description="Scheduled trips between camp and the lodge."
              action={<Button size="sm" onClick={() => setBatchDialog({ batch: null })}><Plus /> Schedule extra trip</Button>}
            >
              {data.batches.length === 0 ? (
                <EmptyState title="No trips scheduled" />
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {data.batches.map((batch) => (
                    <BatchCard
                      key={batch.id}
                      batch={batch}
                      actions={
                        <div className="flex flex-wrap items-center gap-1">
                          {(batch.status === "scheduled" || batch.status === "boarding") && (
                            <Button size="icon" variant="ghost" aria-label="Edit trip" onClick={() => setBatchDialog({ batch })}><Pencil /></Button>
                          )}
                          <BatchOps lodgeId={lodge.id} batch={batch} />
                        </div>
                      }
                    />
                  ))}
                </div>
              )}
            </SectionCard>
          </>
        )}
      </QueryState>

      <PickupManifest lodgeId={lodge.id} batches={lodge.pickup.batches} />

      <BatchDialog open={Boolean(batchDialog)} lodgeId={lodge.id} gates={lodge.pickup.gates} batch={batchDialog?.batch} onClose={() => setBatchDialog(null)} />
      <GateDialog open={Boolean(gateDialog)} lodgeId={lodge.id} gate={gateDialog?.gate} onClose={() => setGateDialog(null)} />
    </div>
  );
}
