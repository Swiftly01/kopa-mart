import { Loader2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import useBedSlotActions from "@/hooks/family-house/mutations/useBedSlotActions";
import appToast from "@/lib/appToast";
import type { UnassignedCorper } from "@/types/familyHouse";
import CorperAvatar from "../bookings/CorperAvatar";
import { EmptyState } from "../common/QueryState";
import SectionCard from "../common/SectionCard";
import { onActionError } from "../common/useServerErrors";

// registered corpers still without a bed, with one-tap auto distribution
export default function UnassignedPanel({
  lodgeId,
  corpers,
  onAssign,
}: {
  lodgeId: string;
  corpers: UnassignedCorper[];
  onAssign: (corper: UnassignedCorper) => void;
}) {
  const { autoAssign } = useBedSlotActions(lodgeId);

  return (
    <SectionCard
      title="Unassigned corpers"
      description={`${corpers.length} waiting for a bed`}
      action={
        corpers.length > 0 && (
          <Button
            size="sm"
            variant="outline"
            disabled={autoAssign.isPending}
            onClick={() =>
              autoAssign.mutate(undefined, {
                onSuccess: (r) =>
                  appToast({ title: `${r.assigned} corper(s) assigned`, description: r.stillWaiting ? `${r.stillWaiting} still waiting for a free bed.` : undefined }),
                onError: onActionError,
              })
            }
          >
            {autoAssign.isPending ? <Loader2 className="animate-spin" /> : <Wand2 />} Auto-distribute
          </Button>
        )
      }
    >
      {corpers.length === 0 ? (
        <EmptyState title="Everyone has a bed" />
      ) : (
        <ul className="space-y-2">
          {corpers.map((c) => (
            <li key={c.bookingId} className="flex items-center gap-2 p-2 border rounded-lg">
              <CorperAvatar name={c.fullName} className="size-8 text-[10px]" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{c.fullName}</p>
                <p className="text-[11px] text-muted-foreground capitalize">{c.gender} · {c.callUpNumber}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => onAssign(c)}>Assign</Button>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
