import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import useBedSlotActions from "@/hooks/family-house/mutations/useBedSlotActions";
import appToast from "@/lib/appToast";
import { BED_STATUS } from "@/lib/family-house/statusStyles";
import { bedEditSchema, type BedEditValues } from "@/schemas/lodgeSchemas";
import type { BedSlot } from "@/types/familyHouse";
import ConfirmDialog from "../common/ConfirmDialog";
import Field from "../common/Field";
import FormSelect from "../common/FormSelect";
import StatusBadge from "../common/StatusBadge";
import { onActionError, onFormError } from "../common/useServerErrors";

const STATUSES = [
  { value: "available", label: "Available" },
  { value: "occupied", label: "Occupied (marked by hand)" },
  { value: "held", label: "Held (maintenance / exco)" },
];

// edit or remove one bed. A bed held by a booking (in transit) is changed through
// the booking, so it is read-only here.
export default function BedEditDialog({
  slot,
  lodgeId,
  onClose,
}: {
  slot: BedSlot | null;
  lodgeId: string;
  onClose: () => void;
}) {
  const { update, remove } = useBedSlotActions(lodgeId);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const locked = slot?.status === "in_transit";

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<BedEditValues>({ resolver: zodResolver(bedEditSchema) });

  useEffect(() => {
    if (!slot) return;
    reset({
      bunkType: slot.bunkType,
      locationNote: slot.locationNote ?? "",
      status: slot.status === "in_transit" ? "available" : slot.status,
      occupantLabel: slot.occupantLabel ?? "",
    });
  }, [slot, reset]);

  if (!slot) return null;

  const onSubmit = (v: BedEditValues) =>
    update.mutate(
      {
        slotId: slot.id,
        payload: {
          bunkType: v.bunkType,
          status: v.status,
          // only documented values are sent; the server clears the label itself
          // when a bed becomes available
          ...(v.locationNote.trim() ? { locationNote: v.locationNote.trim() } : {}),
          ...(v.status !== "available" && v.occupantLabel.trim()
            ? { occupantLabel: v.occupantLabel.trim() }
            : {}),
        },
      },
      {
        onSuccess: () => {
          appToast({ title: `Bed ${slot.code} updated` });
          onClose();
        },
        onError: onFormError(setError),
      },
    );

  const onRemove = () =>
    remove.mutate(slot.id, {
      onSuccess: () => {
        appToast({ title: `Bed ${slot.code} removed` });
        setConfirmRemove(false);
        onClose();
      },
      onError: (e) => {
        setConfirmRemove(false);
        onActionError(e);
      },
    });

  return (
    <>
      <Dialog open onOpenChange={(next) => !next && onClose()}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Bed {slot.code} <StatusBadge style={BED_STATUS[slot.status]} />
            </DialogTitle>
            <DialogDescription className="capitalize">
              {slot.wing} wing · {slot.bunkType} bunk
            </DialogDescription>
          </DialogHeader>

          {locked ? (
            <p className="p-3 text-sm rounded-lg bg-warning/10">
              This bed is held for a booking. Change it from the corper&apos;s booking.
            </p>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <Field label="Bunk type">
                <FormSelect
                  control={control}
                  name="bunkType"
                  options={[
                    { value: "lower", label: "Lower bunk" },
                    { value: "upper", label: "Upper bunk" },
                  ]}
                />
              </Field>
              <Field label="Status">
                <FormSelect control={control} name="status" options={STATUSES} />
              </Field>
              <Field label="Occupant label" htmlFor="occupantLabel" error={errors.occupantLabel?.message} hint="Shown on the grid, e.g. Exco hold">
                <Input id="occupantLabel" {...register("occupantLabel")} />
              </Field>
              <Field label="Location note" htmlFor="note" error={errors.locationNote?.message}>
                <Input id="note" {...register("locationNote")} />
              </Field>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="text-destructive"
                  onClick={() => setConfirmRemove(true)}
                  aria-label="Remove bed"
                >
                  <Trash2 />
                </Button>
                <Button type="submit" className="flex-1" disabled={update.isPending}>
                  {update.isPending && <Loader2 className="animate-spin" />} Save bed
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmRemove}
        title={`Remove bed ${slot.code}?`}
        description="Only an available bed with no active booking can be removed."
        confirmLabel="Remove"
        destructive
        isLoading={remove.isPending}
        onConfirm={onRemove}
        onClose={() => setConfirmRemove(false)}
      />
    </>
  );
}
