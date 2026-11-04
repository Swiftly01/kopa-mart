import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import useBedSlotActions from "@/hooks/family-house/mutations/useBedSlotActions";
import appToast from "@/lib/appToast";
import { compact } from "@/lib/family-house/payloads";
import { bedSlotSchema, type BedSlotValues } from "@/schemas/lodgeSchemas";
import type { InventoryMode, Room } from "@/types/familyHouse";
import Field from "../common/Field";
import FormSelect from "../common/FormSelect";
import { onFormError } from "../common/useServerErrors";

const WINGS = [
  { value: "male", label: "Brothers wing (Wing A)" },
  { value: "female", label: "Sisters wing (Wing B)" },
];
const BUNKS = [
  { value: "lower", label: "Lower bunk" },
  { value: "upper", label: "Upper bunk" },
];

// add one bed; the code (M-03, F-01...) is given by the server.
// In a room-based lodge the bed must belong to a room.
export default function AddBedSlotDialog({
  open,
  lodgeId,
  mode,
  rooms,
  defaultRoomId,
  onClose,
}: {
  open: boolean;
  lodgeId: string;
  mode: InventoryMode;
  rooms: Room[];
  defaultRoomId?: string;
  onClose: () => void;
}) {
  const { add } = useBedSlotActions(lodgeId);
  const roomRequired = mode === "room_based";
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<BedSlotValues>({
    resolver: zodResolver(bedSlotSchema),
    values: { wing: "male", bunkType: "lower", locationNote: "", roomId: defaultRoomId ?? "" },
  });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = (v: BedSlotValues) => {
    if (roomRequired && !v.roomId) {
      setError("roomId", { message: "Pick a room for this bed" });
      return;
    }
    add.mutate(compact({ ...v }) as Parameters<typeof add.mutate>[0], {
      onSuccess: (slot) => {
        appToast({ title: `Bed ${slot.code} added` });
        close();
      },
      onError: onFormError(setError),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md">
        <DialogHeader>
          <DialogTitle>Add bed slot</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Wing">
            <FormSelect control={control} name="wing" options={WINGS} />
          </Field>
          <Field label="Bunk type">
            <FormSelect control={control} name="bunkType" options={BUNKS} />
          </Field>
          {rooms.length > 0 && (
            <Field label="Room" error={errors.roomId?.message} required={roomRequired}>
              <FormSelect
                control={control}
                name="roomId"
                placeholder="Select room"
                emptyLabel={roomRequired ? undefined : "No room"}
                options={rooms.map((r) => ({ value: r.id, label: `${r.code} · ${r.name}` }))}
              />
            </Field>
          )}
          <Field label="Location note" htmlFor="locationNote" error={errors.locationNote?.message}>
            <Input id="locationNote" placeholder="Near window" {...register("locationNote")} />
          </Field>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={add.isPending}>
              {add.isPending && <Loader2 className="animate-spin" />} Add bed
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
