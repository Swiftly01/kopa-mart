import { Controller, type Control } from "react-hook-form";
import { cn } from "@/lib/utils/utils";
import type { BookingFormValues } from "@/lib/corper-lodge/bookingForm";
import type { BedSlot } from "@/types/familyHouse";

const BUNK_LABEL = { lower: "Lower Bunk", upper: "Upper Bunk" } as const;

// radio cards for the free beds of the wing; `current` keeps a held bed selectable when editing
export default function BedPicker({
  control,
  beds,
  current,
  disabled,
}: {
  control: Control<BookingFormValues>;
  beds: BedSlot[];
  current?: BedSlot | null;
  disabled?: boolean;
}) {
  const options = current && !beds.some((b) => b.id === current.id) ? [current, ...beds] : beds;

  if (options.length === 0) {
    return <p className="p-3 text-xs rounded-lg bg-secondary text-muted-foreground">No free beds in this wing right now.</p>;
  }

  return (
    <Controller
      control={control}
      name="bedSlotId"
      render={({ field }) => (
        <div role="radiogroup" aria-label="Available bed slots" className="grid gap-2 sm:grid-cols-3">
          {options.map((bed) => {
            const selected = field.value === bed.id;
            return (
              <button
                key={bed.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => field.onChange(bed.id)}
                className={cn(
                  "flex items-start justify-between gap-2 p-3 text-left transition border rounded-xl disabled:opacity-60",
                  selected ? "border-primary bg-primary/5" : "hover:border-primary/40",
                )}
              >
                <span className="min-w-0">
                  <span className="block text-xs font-semibold">
                    {BUNK_LABEL[bed.bunkType]} #{bed.code}
                  </span>
                  <span className="block text-[11px] text-muted-foreground truncate">
                    {bed.locationNote || `${bed.wing === "male" ? "Brothers" : "Sisters"} wing`}
                  </span>
                  <span className="inline-block mt-1.5 px-1.5 py-0.5 text-[10px] rounded bg-success/15 text-success">
                    {current?.id === bed.id ? "Your bed" : "Available (Immediate)"}
                  </span>
                </span>
                <span
                  className={cn(
                    "mt-0.5 size-4 rounded-full border shrink-0",
                    selected ? "border-primary border-[5px]" : "border-muted-foreground/40",
                  )}
                />
              </button>
            );
          })}
        </div>
      )}
    />
  );
}
