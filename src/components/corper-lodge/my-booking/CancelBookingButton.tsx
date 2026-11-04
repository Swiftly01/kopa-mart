import { useState } from "react";
import { Button } from "@/components/ui/button";
import { onActionError } from "@/components/family-house/common/useServerErrors";
import ConfirmDialog from "@/components/family-house/common/ConfirmDialog";
import useMyBookingActions from "@/hooks/corper-lodge/mutations/useMyBookingActions";
import appToast from "@/lib/appToast";

// cancelling frees the bed straight away and lets the corper apply elsewhere
export default function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [open, setOpen] = useState(false);
  const { cancel } = useMyBookingActions();

  const confirm = () =>
    cancel.mutate(bookingId, {
      onSuccess: () => {
        appToast({ title: "Booking cancelled", description: "Your bed has been released." });
        setOpen(false);
      },
      onError: onActionError,
    });

  return (
    <>
      <Button type="button" variant="outline" className="text-destructive" onClick={() => setOpen(true)}>
        Cancel booking
      </Button>
      <ConfirmDialog
        open={open}
        title="Cancel this booking?"
        description="Your bed will be released to other corpers. You can apply to any lodge again afterwards."
        confirmLabel="Yes, cancel booking"
        destructive
        isLoading={cancel.isPending}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
