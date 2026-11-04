import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import Field from "@/components/family-house/common/Field";
import { onFormError } from "@/components/family-house/common/useServerErrors";
import useApplicationReview from "@/hooks/admin/family-house-applications/mutations/useApplicationReview";
import appToast from "@/lib/appToast";
import {
  rejectApplicationSchema,
  type RejectApplicationValues,
} from "@/schemas/familyHouseSchemas";

// the applicant reads this reason and can apply again
export default function RejectApplicationDialog({
  applicationId,
  houseName,
  open,
  onClose,
}: {
  applicationId: string;
  houseName: string;
  open: boolean;
  onClose: () => void;
}) {
  const { reject } = useApplicationReview();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<RejectApplicationValues>({
    resolver: zodResolver(rejectApplicationSchema),
    defaultValues: { reason: "" },
  });

  const close = () => {
    reset();
    onClose();
  };

  const onSubmit = ({ reason }: RejectApplicationValues) =>
    reject.mutate(
      { applicationId, reason },
      {
        onSuccess: () => {
          appToast({ title: "Application rejected", description: "The applicant has been notified." });
          close();
        },
        onError: onFormError(setError),
      },
    );

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md">
        <DialogHeader>
          <DialogTitle>Reject "{houseName}"?</DialogTitle>
          <DialogDescription>
            The applicant is notified with your reason and can apply again.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Reason" htmlFor="reject-application-reason" error={errors.reason?.message} hint="5 to 300 characters">
            <Textarea
              id="reject-application-reason"
              rows={4}
              maxLength={300}
              placeholder="We could not verify this house with the fellowship."
              {...register("reason")}
            />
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
