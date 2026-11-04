import type { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import Field from "@/components/family-house/common/Field";
import FormSelect from "@/components/family-house/common/FormSelect";
import { LIGHTS_OUT_OPTIONS, MORNING_OPTIONS } from "@/constant/familyHouse";
import { isFieldLocked, type BookingFormValues } from "@/lib/corper-lodge/bookingForm";
import { formatTimeRange } from "@/lib/family-house/time";
import type { LodgeDetail } from "@/types/corperLodge";
import type { BedSlot } from "@/types/familyHouse";
import type { BookingStatus } from "@/types/familyHouseBooking";
import BedPicker from "./BedPicker";

type Form = UseFormReturn<BookingFormValues>;

interface GroupProps {
  form: Form;
  // set when editing, so confirmed bookings lock their identity fields
  status?: BookingStatus;
}

const lockedHint = (locked: boolean) =>
  locked ? "Fixed once confirmed. Contact the house exco to change it." : undefined;

// name, call-up number, phone and gender
export function PersonalFields({ form, status = "pending" }: GroupProps) {
  const { register, control, formState: { errors } } = form;
  const locked = (field: keyof BookingFormValues) => isFieldLocked(status, field);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Full name" htmlFor="c-name" error={errors.fullName?.message} hint={lockedHint(locked("fullName"))} required>
        <Input id="c-name" placeholder="e.g. Samuel Adeyemi O." disabled={locked("fullName")} {...register("fullName")} />
      </Field>
      <Field label="Call-up number / state code" htmlFor="c-callup" error={errors.callUpNumber?.message} hint={lockedHint(locked("callUpNumber"))} required>
        <Input id="c-callup" placeholder="NYSC/OS/2026/XXXXXX or OS/26A/0123" disabled={locked("callUpNumber")} {...register("callUpNumber")} />
      </Field>
      <Field label="WhatsApp / contact phone" htmlFor="c-phone" error={errors.whatsappPhone?.message} required>
        <Input id="c-phone" type="tel" inputMode="tel" placeholder="0801 234 5678" {...register("whatsappPhone")} />
      </Field>
      <Field label="Gender" hint={lockedHint(locked("gender"))}>
        <FormSelect
          control={control}
          name="gender"
          disabled={locked("gender")}
          options={[
            { value: "male", label: "Male (assigned to male wing)" },
            { value: "female", label: "Female (assigned to female wing)" },
          ]}
        />
      </Field>
    </div>
  );
}

// bed grid for lodges that assign beds up front
export function BedField({
  form,
  beds,
  current,
  loading,
  required,
  locked,
}: {
  form: Form;
  beds: BedSlot[];
  current?: BedSlot | null;
  loading?: boolean;
  required: boolean;
  locked?: boolean;
}) {
  return (
    <Field
      label="Available bed slot selection"
      error={form.formState.errors.bedSlotId?.message}
      hint={locked ? lockedHint(true) : required ? undefined : "Optional: the exco can map your bed after arrival."}
      required={required}
    >
      {loading ? (
        <p className="text-xs text-muted-foreground">Loading free beds...</p>
      ) : (
        <BedPicker control={form.control} beds={beds} current={current} disabled={locked} />
      )}
    </Field>
  );
}

// lights-out and wake-up preferences
export function RoutineFields({ form }: GroupProps) {
  return (
    <div className="grid gap-3 p-3 rounded-xl sm:grid-cols-2 bg-secondary/60">
      <Field label="Expected lights-out routine">
        <FormSelect control={form.control} name="lightsOutRoutine" emptyLabel="No preference" options={LIGHTS_OUT_OPTIONS} />
      </Field>
      <Field label="Morning routine preference">
        <FormSelect control={form.control} name="morningRoutine" emptyLabel="No preference" options={MORNING_OPTIONS} />
      </Field>
    </div>
  );
}

// the camp pickup trip and gate, only when the lodge runs a shuttle
export function PickupFields({ form, lodge }: GroupProps & { lodge: LodgeDetail }) {
  const { pickup } = lodge;
  if (!pickup.enabled || (pickup.batches.length === 0 && pickup.gates.length === 0)) {
    return <p className="p-3 text-xs rounded-lg bg-secondary text-muted-foreground">This lodge does not run a camp pickup. You will make your own way there.</p>;
  }
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Field label="Scheduled pickup date">
        <Input value={pickup.date ?? "To be announced"} readOnly disabled />
      </Field>
      <Field label="Camp pickup spot">
        <FormSelect
          control={form.control}
          name="pickupGateId"
          emptyLabel="Trip default"
          options={pickup.gates.map((g) => ({ value: g.id, label: g.name }))}
        />
      </Field>
      <Field label="Preferred time window">
        <FormSelect
          control={form.control}
          name="pickupBatchId"
          emptyLabel="I will arrive myself"
          options={pickup.batches
            .filter((b) => b.status !== "cancelled" && b.status !== "completed")
            .map((b) => ({
              value: b.id,
              label: `${b.label}: ${formatTimeRange(b.startTime, b.endTime)}${b.seatsLeft <= 0 ? " (full)" : ""}`,
            }))}
        />
      </Field>
    </div>
  );
}

// luggage, welfare and emergency contact; all optional
export function ExtraFields({ form }: GroupProps) {
  const { register, formState: { errors } } = form;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Luggage note" htmlFor="c-lug" error={errors.luggageNote?.message}>
        <Input id="c-lug" placeholder="2 boxes + 1 bucket" {...register("luggageNote")} />
      </Field>
      <Field label="Welfare need" htmlFor="c-welfare" error={errors.welfareNeed?.message}>
        <Input id="c-welfare" placeholder="e.g. asthma, special diet" {...register("welfareNeed")} />
      </Field>
      <Field label="Next of kin" htmlFor="c-nok" error={errors.nextOfKinName?.message}>
        <Input id="c-nok" {...register("nextOfKinName")} />
      </Field>
      <Field label="Relationship" htmlFor="c-rel" error={errors.nextOfKinRelation?.message}>
        <Input id="c-rel" placeholder="Mother, brother..." {...register("nextOfKinRelation")} />
      </Field>
      <Field label="Next of kin phone" htmlFor="c-nokp" error={errors.nextOfKinPhone?.message} className="sm:col-span-2">
        <Input id="c-nokp" type="tel" inputMode="tel" {...register("nextOfKinPhone")} />
      </Field>
    </div>
  );
}
