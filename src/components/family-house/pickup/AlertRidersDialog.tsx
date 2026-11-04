import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import useBatchActions from "@/hooks/family-house/mutations/useBatchActions";
import appToast from "@/lib/appToast";
import { alertSchema } from "@/schemas/lodgeSchemas";
import type { PickupBatch } from "@/types/familyHouse";
import Field from "../common/Field";
import { onFormError } from "../common/useServerErrors";

type Values = z.infer<typeof alertSchema>;

// sends a message to every corper on the trip who has not arrived yet
export default function AlertRidersDialog({
  open,
  lodgeId,
  batch,
  onClose,
}: {
  open: boolean;
  lodgeId: string;
  batch: PickupBatch;
  onClose: () => void;
}) {
  const { alertRiders } = useBatchActions(lodgeId);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(alertSchema), defaultValues: { message: "" } });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = ({ message }: Values) =>
    alertRiders.mutate(
      { batchId: batch.id, message },
      {
        onSuccess: (r) => {
          appToast({ title: "Riders alerted", description: `${r.notified} of ${r.recipients} notified.` });
          close();
        },
        onError: onFormError(setError),
      },
    );

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md">
        <DialogHeader>
          <DialogTitle>Alert riders · {batch.label}</DialogTitle>
          <DialogDescription>Goes to corpers on this trip who have not arrived and have an account.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Message" htmlFor="alert-message" error={errors.message?.message}>
            <Textarea id="alert-message" rows={4} maxLength={300} placeholder="Bus leaves the gate in 10 minutes. Please be at the shed." {...register("message")} />
          </Field>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={alertRiders.isPending}>
              {alertRiders.isPending && <Loader2 className="animate-spin" />} Send alert
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
