import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/family-house/common/ConfirmDialog";
import { onActionError } from "@/components/family-house/common/useServerErrors";
import useApplicationReview from "@/hooks/admin/family-house-applications/mutations/useApplicationReview";
import appToast from "@/lib/appToast";
import { adminFullName } from "@/lib/family-house/housePayloads";
import type { FamilyHouseApplication } from "@/types/familyHouseApplication";
import RejectApplicationDialog from "./RejectApplicationDialog";

// approve or reject a pending application. Approving creates the house and makes
// the applicant its admin in one step, so it asks first.
export default function ApplicationReviewActions({
  application,
}: {
  application: FamilyHouseApplication;
}) {
  const { approve } = useApplicationReview();
  const [confirming, setConfirming] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  if (application.status !== "pending") return null;

  const onApprove = () =>
    approve.mutate(application.id, {
      onSuccess: () => {
        appToast({
          title: "Application approved",
          description: `${application.houseName} was created and ${adminFullName(application.applicant)} is its admin.`,
        });
        setConfirming(false);
      },
      onError: (error) => {
        setConfirming(false);
        onActionError(error);
      },
    });

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setConfirming(true)}>
          <Check /> Approve
        </Button>
        <Button variant="outline" className="text-destructive" onClick={() => setRejecting(true)}>
          <X /> Reject
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        title={`Approve "${application.houseName}"?`}
        description={`This creates the family house and makes ${adminFullName(application.applicant)} its admin. They are notified and should sign in again.`}
        confirmLabel="Approve and create house"
        isLoading={approve.isPending}
        onConfirm={onApprove}
        onClose={() => setConfirming(false)}
      />
      <RejectApplicationDialog
        applicationId={application.id}
        houseName={application.houseName}
        open={rejecting}
        onClose={() => setRejecting(false)}
      />
    </>
  );
}
