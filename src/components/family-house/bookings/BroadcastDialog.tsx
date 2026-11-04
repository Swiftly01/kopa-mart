import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import useBookingActions from "@/hooks/family-house/mutations/useBookingActions";
import appToast from "@/lib/appToast";
import { broadcastSchema, type BroadcastValues } from "@/schemas/lodgeSchemas";
import type { PickupBatch } from "@/types/familyHouse";
import type { BookingStatus, BroadcastChannel } from "@/types/familyHouseBooking";
import Field from "../common/Field";
import FormSelect from "../common/FormSelect";
import { onFormError } from "../common/useServerErrors";

const AUDIENCE = [
  { value: "pending", label: "Pending corpers" },
  { value: "confirmed", label: "Confirmed corpers" },
  { value: "checked_in", label: "Admitted corpers" },
];
const CHANNELS: { key: "sms" | "email" | "push"; label: string }[] = [
  { key: "sms", label: "SMS" },
  { key: "email", label: "Email" },
  { key: "push", label: "In-app" },
];

// message everyone (or one status / one trip) booked in this lodge
export default function BroadcastDialog({
  open,
  lodgeId,
  batches,
  onClose,
}: {
  open: boolean;
  lodgeId: string;
  batches: PickupBatch[];
  onClose: () => void;
}) {
  const { broadcast } = useBookingActions();
  const { register, handleSubmit, control, reset, setError, watch, setValue, formState: { errors } } =
    useForm<BroadcastValues>({
      resolver: zodResolver(broadcastSchema),
      defaultValues: { message: "", status: "", pickupBatchId: "", sms: true, email: false, push: true },
    });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = (v: BroadcastValues) => {
    const channels = CHANNELS.filter((c) => v[c.key]).map((c) => c.key as BroadcastChannel);
    if (!channels.length) return setError("message", { message: "Pick at least one channel" });
    broadcast.mutate(
      {
        lodgeId,
        message: v.message,
        channels,
        ...(v.status ? { status: v.status as BookingStatus } : {}),
        ...(v.pickupBatchId ? { pickupBatchId: v.pickupBatchId } : {}),
      },
      {
        onSuccess: (r) => {
          appToast({
            title: "Broadcast sent",
            description: `${r.notified} of ${r.recipients} notified${r.withoutAccount ? ` (${r.withoutAccount} without an account)` : ""}.`,
          });
          close();
        },
        onError: onFormError(setError),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Broadcast message</DialogTitle>
          <DialogDescription>Sent to corpers of this lodge. Cancelled and rejected bookings are skipped.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Message" htmlFor="bc-message" error={errors.message?.message}>
            <Textarea id="bc-message" rows={4} maxLength={500} {...register("message")} />
          </Field>
          <Field label="Send to">
            <FormSelect control={control} name="status" emptyLabel="All active corpers" options={AUDIENCE} />
          </Field>
          {batches.length > 0 && (
            <Field label="Pickup trip">
              <FormSelect control={control} name="pickupBatchId" emptyLabel="Any trip" options={batches.map((b) => ({ value: b.id, label: b.label }))} />
            </Field>
          )}
          <div className="flex gap-4">
            {CHANNELS.map((c) => (
              <label key={c.key} className="flex items-center gap-2 text-sm">
                <Checkbox checked={watch(c.key)} onCheckedChange={(v) => setValue(c.key, v === true)} />
                {c.label}
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={close}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={broadcast.isPending}>
              {broadcast.isPending && <Loader2 className="animate-spin" />} Send
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
