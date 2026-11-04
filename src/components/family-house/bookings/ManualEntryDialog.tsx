import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LIGHTS_OUT_OPTIONS, MORNING_OPTIONS } from "@/constant/familyHouse";
import useBookingActions from "@/hooks/family-house/mutations/useBookingActions";
import useGetBedSlots from "@/hooks/family-house/queries/useGetBedSlots";
import appToast from "@/lib/appToast";
import { compact } from "@/lib/family-house/payloads";
import { manualEntrySchema, type ManualEntryValues } from "@/schemas/lodgeSchemas";
import type { Lodge } from "@/types/familyHouse";
import type { ManualEntryPayload } from "@/types/familyHouseBooking";
import Field from "../common/Field";
import FormSelect from "../common/FormSelect";
import { onFormError } from "../common/useServerErrors";

const EMPTY: ManualEntryValues = {
  fullName: "", callUpNumber: "", whatsappPhone: "", gender: "male", bedSlotId: "",
  pickupBatchId: "", pickupGateId: "", lightsOutRoutine: "", morningRoutine: "", luggageNote: "",
  welfareNeed: "", nextOfKinName: "", nextOfKinRelation: "", nextOfKinPhone: "",
};

// the exco registers a corper who did not book online (starts as confirmed)
export default function ManualEntryDialog({
  open,
  lodge,
  onClose,
}: {
  open: boolean;
  lodge: Lodge;
  onClose: () => void;
}) {
  const { createManual } = useBookingActions();
  const slots = useGetBedSlots(lodge.id, open && lodge.bedSlotsEnabled);
  const { register, handleSubmit, control, reset, setError, watch, formState: { errors } } =
    useForm<ManualEntryValues>({ resolver: zodResolver(manualEntrySchema), defaultValues: EMPTY });

  const gender = watch("gender");
  const freeBeds = (slots.data?.slots ?? []).filter((s) => s.status === "available" && s.wing === gender);
  // dorm and room lodges need a bed up front; hybrid lodges map it after arrival
  const bedRequired = lodge.bedSlotsEnabled && lodge.inventoryMode !== "hybrid";

  const close = () => {
    reset(EMPTY);
    onClose();
  };

  const onSubmit = (v: ManualEntryValues) => {
    if (bedRequired && !v.bedSlotId) return setError("bedSlotId", { message: "Pick a bed" });
    const payload = {
      lodgeId: lodge.id,
      ...compact({ ...v, bedSlotId: lodge.bedSlotsEnabled ? v.bedSlotId : "" }),
    } as ManualEntryPayload;
    createManual.mutate(payload, {
      onSuccess: (b) => {
        appToast({ title: "Corper registered", description: `Passcode ${b.passcode}` });
        close();
      },
      onError: onFormError(setError),
    });
  };

  const pickup = lodge.pickup;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manual entry</DialogTitle>
          <DialogDescription>Register a corper who walked in or booked by phone.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-3 sm:grid-cols-2" noValidate>
          <Field label="Full name" htmlFor="m-name" error={errors.fullName?.message} required className="sm:col-span-2">
            <Input id="m-name" {...register("fullName")} />
          </Field>
          <Field label="Call-up / state code" htmlFor="m-callup" error={errors.callUpNumber?.message} required>
            <Input id="m-callup" placeholder="OS/26A/0123" {...register("callUpNumber")} />
          </Field>
          <Field label="WhatsApp / phone" htmlFor="m-phone" error={errors.whatsappPhone?.message} required>
            <Input id="m-phone" type="tel" inputMode="tel" {...register("whatsappPhone")} />
          </Field>
          <Field label="Gender">
            <FormSelect control={control} name="gender" options={[{ value: "male", label: "Male (brothers wing)" }, { value: "female", label: "Female (sisters wing)" }]} />
          </Field>
          {lodge.bedSlotsEnabled && (
            <Field label="Bed" error={errors.bedSlotId?.message} required={bedRequired}>
              <FormSelect
                control={control}
                name="bedSlotId"
                placeholder={slots.isLoading ? "Loading..." : "Select a bed"}
                emptyLabel={bedRequired ? undefined : "Assign later"}
                options={freeBeds.map((s) => ({ value: s.id, label: `${s.code} · ${s.bunkType} bunk` }))}
              />
            </Field>
          )}
          {pickup.enabled && pickup.batches.length > 0 && (
            <>
              <Field label="Pickup trip">
                <FormSelect control={control} name="pickupBatchId" emptyLabel="Self-arrival" options={pickup.batches.map((b) => ({ value: b.id, label: b.label }))} />
              </Field>
              <Field label="Pickup gate">
                <FormSelect control={control} name="pickupGateId" emptyLabel="Trip default" options={pickup.gates.map((g) => ({ value: g.id, label: g.name }))} />
              </Field>
            </>
          )}
          <Field label="Lights-out">
            <FormSelect control={control} name="lightsOutRoutine" emptyLabel="Not set" options={LIGHTS_OUT_OPTIONS} />
          </Field>
          <Field label="Morning routine">
            <FormSelect control={control} name="morningRoutine" emptyLabel="Not set" options={MORNING_OPTIONS} />
          </Field>
          <Field label="Luggage note" htmlFor="m-lug" error={errors.luggageNote?.message}>
            <Input id="m-lug" {...register("luggageNote")} />
          </Field>
          <Field label="Welfare need" htmlFor="m-welfare" error={errors.welfareNeed?.message}>
            <Input id="m-welfare" {...register("welfareNeed")} />
          </Field>
          <Field label="Next of kin" htmlFor="m-nok" error={errors.nextOfKinName?.message}>
            <Input id="m-nok" {...register("nextOfKinName")} />
          </Field>
          <Field label="Relation" htmlFor="m-rel" error={errors.nextOfKinRelation?.message}>
            <Input id="m-rel" {...register("nextOfKinRelation")} />
          </Field>
          <Field label="Next of kin phone" htmlFor="m-nokp" error={errors.nextOfKinPhone?.message} className="sm:col-span-2">
            <Input id="m-nokp" type="tel" inputMode="tel" {...register("nextOfKinPhone")} />
          </Field>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={createManual.isPending}>
              {createManual.isPending && <Loader2 className="animate-spin" />} Register corper
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
