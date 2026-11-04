import { useState } from "react";
import { BedDouble, Plus, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import useLodgeActions from "@/hooks/family-house/mutations/useLodgeActions";
import useGetBedSlots from "@/hooks/family-house/queries/useGetBedSlots";
import useGetRooms from "@/hooks/family-house/queries/useGetRooms";
import appToast from "@/lib/appToast";
import type { BedCounts, BedSlot, Lodge } from "@/types/familyHouse";
import AddBedSlotDialog from "../beds/AddBedSlotDialog";
import BedEditDialog from "../beds/BedEditDialog";
import BedSlotGrid, { BedLegend } from "../beds/BedSlotGrid";
import GenerateBedsDialog from "../beds/GenerateBedsDialog";
import { EmptyState } from "../common/QueryState";
import QueryState from "../common/QueryState";
import SectionCard from "../common/SectionCard";
import { onActionError } from "../common/useServerErrors";
import StepFooter from "./StepFooter";

function WingCard({ title, tag, counts }: { title: string; tag: string; counts: BedCounts }) {
  const filled = counts.total - counts.available;
  return (
    <div className="p-3 space-y-2 border rounded-xl bg-primary/5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary text-primary-foreground">{tag}</span>
      </div>
      <p className="text-2xl font-bold">
        {counts.total} <span className="text-xs font-normal text-muted-foreground">slots ({counts.available} available)</span>
      </p>
      <Progress value={counts.total ? (filled / counts.total) * 100 : 0} className="h-1.5" />
    </div>
  );
}

// Step 2: how many beds, which wing, upper or lower. Can also switch bed tracking off.
export default function BedSlotsStep({
  lodge,
  onBack,
  onNext,
}: {
  lodge: Lodge;
  onBack: () => void;
  onNext: () => void;
}) {
  const { update } = useLodgeActions();
  const slots = useGetBedSlots(lodge.id, lodge.bedSlotsEnabled);
  const rooms = useGetRooms(lodge.id, lodge.inventoryMode !== "dorm_bunk");
  const [adding, setAdding] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selected, setSelected] = useState<BedSlot | null>(null);
  const [capacity, setCapacity] = useState(lodge.capacity?.toString() ?? "");

  const toggleTracking = (enabled: boolean) =>
    update.mutate(
      { lodgeId: lodge.id, payload: { bedSlotsEnabled: enabled } },
      { onError: onActionError },
    );

  const saveCapacity = () =>
    update.mutate(
      { lodgeId: lodge.id, payload: { capacity: Number(capacity) } },
      { onSuccess: () => appToast({ title: "Capacity saved" }), onError: onActionError },
    );

  const beds = slots.data?.beds ?? lodge.beds;

  return (
    <SectionCard
      icon={BedDouble}
      title="Step 2: Bed slot inventory & capacity"
      description="Bunk matrix split by brothers and sisters wing."
      action={
        lodge.bedSlotsEnabled && (
          <>
            <Button size="sm" onClick={() => setAdding(true)}>
              <Plus /> Add bed slot
            </Button>
            <Button size="sm" variant="outline" onClick={() => setGenerating(true)}>
              <SlidersHorizontal /> Auto-calculate
            </Button>
          </>
        )
      }
    >
      <label className="flex items-center justify-between gap-3 p-3 mb-4 border rounded-xl">
        <span>
          <span className="block text-sm font-medium">Assign individual beds</span>
          <span className="block text-xs text-muted-foreground">
            Turn off for lodges that only track an overall head count.
          </span>
        </span>
        <Switch checked={lodge.bedSlotsEnabled} disabled={update.isPending} onCheckedChange={toggleTracking} />
      </label>

      {!lodge.bedSlotsEnabled ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1">
            <label htmlFor="capacity" className="text-xs">Overall capacity (1 - 1000)</label>
            <Input id="capacity" inputMode="numeric" value={capacity} onChange={(e) => setCapacity(e.target.value.replace(/\D/g, ""))} />
          </div>
          <Button onClick={saveCapacity} disabled={!capacity || update.isPending}>Save capacity</Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="p-3 space-y-1 border rounded-xl">
              <p className="text-xs text-muted-foreground">Total lodge capacity</p>
              <p className="text-2xl font-bold">{beds.total}</p>
              <p className="text-[11px] text-muted-foreground">
                {beds.total - beds.available} booked / {beds.available} open
              </p>
            </div>
            <WingCard title="Brothers dormitory" tag="Wing A" counts={beds.wings.male} />
            <WingCard title="Sisters dormitory" tag="Wing B" counts={beds.wings.female} />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Bunk slots grid</p>
            <BedLegend />
            <QueryState isLoading={slots.isLoading} isError={slots.isError} onRetry={slots.refetch}>
              {slots.data?.slots.length ? (
                <BedSlotGrid slots={slots.data.slots} onSelect={setSelected} />
              ) : (
                <EmptyState title="No beds yet" hint="Use Auto-calculate to create them in one go." />
              )}
            </QueryState>
          </div>
        </div>
      )}

      <StepFooter step={2} onBack={onBack} onContinue={onNext} continueLabel="Continue to step 3" />

      <AddBedSlotDialog open={adding} lodgeId={lodge.id} mode={lodge.inventoryMode} rooms={rooms.data ?? []} onClose={() => setAdding(false)} />
      <GenerateBedsDialog open={generating} lodgeId={lodge.id} onClose={() => setGenerating(false)} />
      <BedEditDialog slot={selected} lodgeId={lodge.id} onClose={() => setSelected(null)} />
    </SectionCard>
  );
}
