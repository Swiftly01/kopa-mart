import { CheckCircle2 } from "lucide-react";
import { formatTimeRange } from "@/lib/family-house/time";
import type { BookingFormValues } from "@/lib/corper-lodge/bookingForm";
import type { LodgeDetail } from "@/types/corperLodge";
import type { BedSlot } from "@/types/familyHouse";

// the pre-confirmation recap; shown on step 4 and built from what the corper picked
export default function BookingSummary({
  lodge,
  values,
  bed,
}: {
  lodge: LodgeDetail;
  values: BookingFormValues;
  bed?: BedSlot | null;
}) {
  const batch = lodge.pickup.batches.find((b) => b.id === values.pickupBatchId);
  const gate = lodge.pickup.gates.find((g) => g.id === values.pickupGateId) ?? batch?.gate;
  const rows = [
    { label: "Lodge", value: lodge.name },
    { label: "Assigned wing", value: values.gender === "male" ? "Male wing" : "Female wing" },
    { label: "Bed selection", value: bed ? `${bed.bunkType === "lower" ? "Lower" : "Upper"} Bunk #${bed.code}` : "Assigned after arrival" },
    {
      label: "Camp pickup spot",
      value: gate || batch ? `${gate?.name ?? "Trip default"}${batch ? ` (${formatTimeRange(batch.startTime, batch.endTime)})` : ""}` : "Self-arrival",
    },
  ];
  return (
    <div className="p-3 border rounded-xl bg-secondary/40">
      <div className="flex items-center justify-between mb-2">
        <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide uppercase text-muted-foreground">
          <CheckCircle2 className="size-3.5 text-primary" /> Booking pre-confirmation summary
        </h3>
        <span className="px-2 py-0.5 text-[10px] rounded-full bg-success/15 text-success">All fields complete</span>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-[10px] text-muted-foreground">{row.label}</dt>
            <dd className="font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
