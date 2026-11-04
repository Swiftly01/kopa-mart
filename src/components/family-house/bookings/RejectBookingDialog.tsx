import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import useBookingActions from "@/hooks/family-house/mutations/useBookingActions";
import appToast from "@/lib/appToast";
import { rejectSchema } from "@/schemas/lodgeSchemas";
import Field from "../common/Field";
import { onFormError } from "../common/useServerErrors";

type Values = z.infer<typeof rejectSchema>;

// the corper reads this reason; the bed is released
export default function RejectBookingDialog({
  bookingId,
  corperName,
  onClose,
}: {
  bookingId: string | null;
  corperName: string;
  onClose: () => void;
}) {
  const { reject } = useBookingActions();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(rejectSchema), defaultValues: { reason: "" } });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = ({ reason }: Values) =>
    bookingId &&
    reject.mutate(
      { bookingId, reason },
      {
        onSuccess: () => {
          appToast({ title: "Booking rejected" });
          close();
        },
        onError: onFormError(setError),
      },
    );

  return (
    <Dialog open={Boolean(bookingId)} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md">
        <DialogHeader>
          <DialogTitle>Reject {corperName}?</DialogTitle>
          <DialogDescription>The reserved bed is released and the corper is notified with your reason.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Reason" htmlFor="reject-reason" error={errors.reason?.message}>
            <Textarea id="reject-reason" rows={4} maxLength={300} placeholder="Posting letter does not match the camp roster." {...register("reason")} />
          </Field>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" className="flex-1" disabled={reject.isPending}>
              {reject.isPending && <Loader2 className="animate-spin" />} Reject
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
