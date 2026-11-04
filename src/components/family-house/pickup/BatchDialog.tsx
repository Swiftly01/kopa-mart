import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import useBatchActions from "@/hooks/family-house/mutations/useBatchActions";
import appToast from "@/lib/appToast";
import { compact, orNull, toOptionalNumber } from "@/lib/family-house/payloads";
import { batchSchema, type BatchValues } from "@/schemas/lodgeSchemas";
import type { AssemblyGate, PickupBatch } from "@/types/familyHouse";
import type { BatchPayload } from "@/types/familyHousePickup";
import Field from "../common/Field";
import FormSelect from "../common/FormSelect";
import { onFormError } from "../common/useServerErrors";

const EMPTY: BatchValues = {
  label: "",
  startTime: "",
  endTime: "",
  capacity: "18",
  gateId: "",
  vehicleName: "",
  driverName: "",
  driverPhone: "",
  tripMinutes: "",
  vehicleNote: "",
};

// add or edit a shuttle trip (pass `batch` to edit)
export default function BatchDialog({
  open,
  lodgeId,
  gates,
  batch,
  onClose,
}: {
  open: boolean;
  lodgeId: string;
  gates: AssemblyGate[];
  batch?: PickupBatch | null;
  onClose: () => void;
}) {
  const { add, update } = useBatchActions(lodgeId);
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<BatchValues>({ resolver: zodResolver(batchSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    reset(
      batch
        ? {
            label: batch.label,
            startTime: batch.startTime,
            endTime: batch.endTime,
            capacity: String(batch.capacity),
            gateId: batch.gate?.id ?? "",
            vehicleName: batch.vehicleName ?? "",
            driverName: batch.driverName ?? "",
            driverPhone: batch.driverPhone ?? "",
            tripMinutes: batch.tripMinutes?.toString() ?? "",
            vehicleNote: batch.vehicleNote ?? "",
          }
        : EMPTY,
    );
  }, [open, batch, reset]);

  const done = (message: string) => {
    appToast({ title: message });
    onClose();
  };

  const onSubmit = (v: BatchValues) => {
    const handlers = { onError: onFormError(setError) };
    const base = {
      label: v.label.trim(),
      startTime: v.startTime,
      endTime: v.endTime,
      capacity: Number(v.capacity),
      tripMinutes: toOptionalNumber(v.tripMinutes),
    };
    if (batch) {
      const payload: BatchPayload = {
        ...compact({ ...base, vehicleName: v.vehicleName, driverName: v.driverName, driverPhone: v.driverPhone }),
        gateId: v.gateId || null, // null clears the gate
        vehicleNote: orNull(v.vehicleNote),
      };
      update.mutate({ batchId: batch.id, payload }, { ...handlers, onSuccess: () => done("Trip updated") });
    } else {
      const payload = compact({
        ...base,
        gateId: v.gateId,
        vehicleName: v.vehicleName,
        driverName: v.driverName,
        driverPhone: v.driverPhone,
        vehicleNote: v.vehicleNote,
      }) as BatchPayload;
      add.mutate(payload, { ...handlers, onSuccess: () => done("Pickup trip added") });
    }
  };

  const pending = add.isPending || update.isPending;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{batch ? "Edit shuttle trip" : "Schedule a shuttle trip"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Trip label" htmlFor="b-label" error={errors.label?.message} required>
            <Input id="b-label" placeholder="Batch 01 (Early)" {...register("label")} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Departs from" htmlFor="b-start" error={errors.startTime?.message} required>
              <Input id="b-start" type="time" {...register("startTime")} />
            </Field>
            <Field label="Window ends" htmlFor="b-end" error={errors.endTime?.message} required>
              <Input id="b-end" type="time" {...register("endTime")} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Seats"
              htmlFor="b-cap"
              error={errors.capacity?.message}
              hint={batch && batch.seatsBooked > 0 ? `${batch.seatsBooked} already booked` : undefined}
              required
            >
              <Input id="b-cap" inputMode="numeric" {...register("capacity")} />
            </Field>
            <Field label="Drive time (min)" htmlFor="b-trip" error={errors.tripMinutes?.message} hint="Used for progress and ETA">
              <Input id="b-trip" inputMode="numeric" {...register("tripMinutes")} />
            </Field>
          </div>
          <Field label="Assembly gate">
            <FormSelect
              control={control}
              name="gateId"
              placeholder="Select gate"
              emptyLabel="No gate"
              options={gates.map((g) => ({ value: g.id, label: g.name }))}
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Vehicle" htmlFor="b-vehicle" error={errors.vehicleName?.message}>
              <Input id="b-vehicle" placeholder="Toyota HiAce (white)" {...register("vehicleName")} />
            </Field>
            <Field label="Driver" htmlFor="b-driver" error={errors.driverName?.message}>
              <Input id="b-driver" {...register("driverName")} />
            </Field>
          </div>
          <Field label="Driver phone" htmlFor="b-phone" error={errors.driverPhone?.message}>
            <Input id="b-phone" type="tel" inputMode="tel" {...register("driverPhone")} />
          </Field>
          <Field label="Note" htmlFor="b-note" error={errors.vehicleNote?.message}>
            <Input id="b-note" placeholder="Dedicated luggage trunk" {...register("vehicleNote")} />
          </Field>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />} Save trip
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
