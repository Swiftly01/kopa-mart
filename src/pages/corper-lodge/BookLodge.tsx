import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import LodgeHeader, { Pill } from "@/components/corper-lodge/common/LodgeHeader";
import WizardStepper from "@/components/corper-lodge/common/WizardStepper";
import StepConfirmation from "@/components/corper-lodge/booking/StepConfirmation";
import StepCorperDetails from "@/components/corper-lodge/booking/StepCorperDetails";
import StepLodgeInfo from "@/components/corper-lodge/booking/StepLodgeInfo";
import StepPickupUpload from "@/components/corper-lodge/booking/StepPickupUpload";
import { onActionError } from "@/components/family-house/common/useServerErrors";
import QueryState, { EmptyState } from "@/components/family-house/common/QueryState";
import useBookingWizard, { WIZARD_STEPS } from "@/hooks/corper-lodge/custom/useBookingWizard";
import useActiveBooking from "@/hooks/corper-lodge/custom/useActiveBooking";
import useIssuePasscode from "@/hooks/corper-lodge/mutations/useIssuePasscode";
import useMyBookingActions from "@/hooks/corper-lodge/mutations/useMyBookingActions";
import useGetLodgeDetail from "@/hooks/corper-lodge/queries/useGetLodgeDetail";
import appToast from "@/lib/appToast";
import { toDetails } from "@/lib/corper-lodge/bookingForm";
import type { LodgeDetail } from "@/types/corperLodge";

// /lodges/:lodgeId/book: the 4-step booking flow for one lodge
export default function BookLodge() {
  const { lodgeId } = useParams();
  const lodge = useGetLodgeDetail(lodgeId);
  const { booking: active, isLoading: checkingActive } = useActiveBooking();

  return (
    <div className="max-w-2xl px-4 pt-6 pb-8 mx-auto space-y-5">
      <QueryState isLoading={lodge.isLoading || checkingActive} isError={false}>
        {lodge.isError || !lodge.data ? (
          <EmptyState
            title="This lodge is not available"
            hint="It may have been taken down or closed to bookings."
            action={<BackLink />}
          />
        ) : active ? (
          <EmptyState
            title="You already have an active lodge booking"
            hint="You can only apply to one family house or lodge at a time. Cancel your current booking to apply elsewhere."
            action={
              <Button asChild size="sm">
                <Link to={`/my-lodge/${active.id}`}>View my booking</Link>
              </Button>
            }
          />
        ) : lodge.data.availability !== "open" ? (
          <EmptyState title="This lodge is not accepting bookings right now" action={<BackLink />} />
        ) : (
          <Wizard lodge={lodge.data} />
        )}
      </QueryState>
    </div>
  );
}

const BackLink = () => (
  <Button asChild variant="outline" size="sm">
    <Link to="/lodges">Browse other lodges</Link>
  </Button>
);

function Wizard({ lodge }: { lodge: LodgeDetail }) {
  const navigate = useNavigate();
  const wizard = useBookingWizard(lodge);
  const { create } = useMyBookingActions();
  const issue = useIssuePasscode();
  const [agreed, setAgreed] = useState(false);
  const { form, step, passcode } = wizard;

  const refreshPasscode = () =>
    issue.mutate(lodge.id, { onSuccess: wizard.setPasscode, onError: onActionError });

  const expired = passcode ? new Date(passcode.expiresAt).getTime() < Date.now() : false;
  const canSubmit = agreed && Boolean(passcode) && !expired && !create.isPending;

  const submit = () => {
    if (!passcode) return;
    create.mutate(
      {
        lodgeId: lodge.id,
        input: { details: toDetails(form.getValues()), passcodeToken: passcode.token, documents: wizard.files },
      },
      {
        onSuccess: (booking) => {
          appToast({ title: "Booking submitted", description: `Your passcode is ${booking.passcode}` });
          navigate(`/my-lodge/${booking.id}`, { replace: true });
        },
        onError: onActionError,
      },
    );
  };

  const { total, available } = lodge.beds;

  return (
    <>
      <LodgeHeader
        subtitle="Reserve your accommodation slot ahead of orientation camp exit. Fill in your details below."
        pills={
          <>
            <Pill>{available} spaces available / {total} total bed slots</Pill>
            <Pill tone="muted">{lodge.name}</Pill>
          </>
        }
      />

      <div className="p-4 space-y-5 card-listing !transform-none sm:p-6">
        <WizardStepper steps={WIZARD_STEPS} current={step} />
        <hr />
        <h2 className="text-sm font-bold sm:text-base">Step {step}: {STEP_TITLES[step - 1]}</h2>

        <form onSubmit={(e) => e.preventDefault()} noValidate className="space-y-5">
          {step === 1 && <StepLodgeInfo lodge={lodge} />}
          {step === 2 && <StepCorperDetails form={form} lodge={lodge} />}
          {step === 3 && (
            <StepPickupUpload form={form} lodge={lodge} files={wizard.files} onAddFiles={wizard.addFiles} onRemoveFile={wizard.removeFile} />
          )}
          {step === 4 && (
            <StepConfirmation
              lodge={lodge}
              values={form.getValues()}
              passcode={passcode}
              loadingPasscode={issue.isPending}
              agreed={agreed}
              onAgreeChange={setAgreed}
              onRefreshPasscode={refreshPasscode}
            />
          )}

          <div className="flex gap-2 pt-2 border-t">
            {step > 1 && (
              <Button type="button" variant="outline" onClick={wizard.back} disabled={create.isPending}>
                <ChevronLeft /> Back
              </Button>
            )}
            {step < WIZARD_STEPS.length ? (
              <Button type="button" className="flex-1 sm:flex-none sm:ml-auto" onClick={wizard.next}>
                Continue to {WIZARD_STEPS[step].title} <ChevronRight />
              </Button>
            ) : (
              <Button type="button" className="flex-1" disabled={!canSubmit} onClick={submit}>
                {create.isPending ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Confirm & submit booking
              </Button>
            )}
          </div>
          {step === 4 && expired && <p className="text-xs text-center text-destructive">Your passcode expired. Refresh the code to continue.</p>}
        </form>
      </div>

      <p className="text-[11px] text-center text-muted-foreground">
        Accommodation slots are allocated on a first-confirmed basis. You will be notified as soon as the exco confirms.
      </p>
    </>
  );
}

const STEP_TITLES = [
  "Lodge overview & house details",
  "Corper personal & bed slot selection",
  "Camp pickup logistics & document upload",
  "Unique corper verification passcode",
];
