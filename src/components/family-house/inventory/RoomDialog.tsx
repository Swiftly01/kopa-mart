import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import useRoomActions from "@/hooks/family-house/mutations/useRoomActions";
import appToast from "@/lib/appToast";
import { roomSchema, type RoomValues } from "@/schemas/lodgeSchemas";
import type { Room, RoomPayload } from "@/types/familyHouse";
import Field from "../common/Field";
import FormSelect from "../common/FormSelect";
import { onFormError } from "../common/useServerErrors";

const EMPTY: RoomValues = { name: "", description: "", kind: "shared", wing: "", features: "", rentContribution: "" };
const KINDS = [
  { value: "shared", label: "Shared room" },
  { value: "self_contained", label: "Self-contained" },
  { value: "exco", label: "Exco quarters" },
  { value: "guest", label: "Guest room" },
];

// add or edit a room (pass `room` to edit)
export default function RoomDialog({
  open,
  lodgeId,
  room,
  onClose,
}: {
  open: boolean;
  lodgeId: string;
  room?: Room | null;
  onClose: () => void;
}) {
  const { add, update } = useRoomActions(lodgeId);
  const { register, handleSubmit, control, reset, setError, formState: { errors } } =
    useForm<RoomValues>({ resolver: zodResolver(roomSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    reset(
      room
        ? {
            name: room.name,
            description: room.description ?? "",
            kind: room.kind,
            wing: room.wing ?? "",
            features: room.features.join(", "),
            rentContribution: room.rentContribution?.toString() ?? "",
          }
        : EMPTY,
    );
  }, [open, room, reset]);

  const onSubmit = (v: RoomValues) => {
    const features = v.features.split(",").map((f) => f.trim()).filter(Boolean);
    // PATCH accepts null to clear a field; POST must leave empty fields out
    const payload: RoomPayload = room
      ? {
          name: v.name.trim(),
          kind: v.kind,
          features,
          wing: v.wing || null,
          description: v.description.trim() || null,
          rentContribution: v.rentContribution ? Number(v.rentContribution) : null,
        }
      : {
          name: v.name.trim(),
          kind: v.kind,
          features,
          ...(v.wing ? { wing: v.wing } : {}),
          ...(v.description.trim() ? { description: v.description.trim() } : {}),
          ...(v.rentContribution ? { rentContribution: Number(v.rentContribution) } : {}),
        };
    const handlers = {
      onSuccess: () => {
        appToast({ title: room ? "Room updated" : "Room added" });
        onClose();
      },
      onError: onFormError(setError),
    };
    if (room) update.mutate({ roomId: room.id, payload }, handlers);
    else add.mutate(payload, handlers);
  };

  const pending = add.isPending || update.isPending;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{room ? `Edit ${room.code}` : "Add room"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Room name" htmlFor="r-name" error={errors.name?.message} required>
            <Input id="r-name" placeholder="Brothers Quad Flat" {...register("name")} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <FormSelect control={control} name="kind" options={KINDS} />
            </Field>
            <Field label="Wing">
              <FormSelect control={control} name="wing" emptyLabel="Any" options={[{ value: "male", label: "Brothers" }, { value: "female", label: "Sisters" }]} />
            </Field>
          </div>
          <Field label="Description" htmlFor="r-desc" error={errors.description?.message}>
            <Input id="r-desc" placeholder="First floor east, 2 bunk frames" {...register("description")} />
          </Field>
          <Field label="Features" htmlFor="r-feat" error={errors.features?.message} hint="Comma separated: Wall fans, Metal lockers">
            <Input id="r-feat" {...register("features")} />
          </Field>
          <Field label="Monthly rent contribution (₦)" htmlFor="r-rent" error={errors.rentContribution?.message}>
            <Input id="r-rent" inputMode="numeric" {...register("rentContribution")} />
          </Field>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />} Save room
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
