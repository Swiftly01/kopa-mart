import { useEffect } from "react";
import { Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import useGetFreeBeds from "@/hooks/corper-lodge/queries/useGetFreeBeds";
import type { BookingFormValues } from "@/lib/corper-lodge/bookingForm";
import type { LodgeDetail, PasscodeTicket } from "@/types/corperLodge";
import BookingSummary from "./BookingSummary";

// step 4: recap, the admission passcode and the rules agreement
export default function StepConfirmation({
  lodge,
  values,
  passcode,
  loadingPasscode,
  agreed,
  onAgreeChange,
  onRefreshPasscode,
}: {
  lodge: LodgeDetail;
  values: BookingFormValues;
  passcode: PasscodeTicket | null;
  loadingPasscode: boolean;
  agreed: boolean;
  onAgreeChange: (agreed: boolean) => void;
  onRefreshPasscode: () => void;
}) {
  // the code is issued when the step opens
  useEffect(() => {
    if (!passcode) onRefreshPasscode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reads the cached grid, so no extra request when the corper already saw it
  const beds = useGetFreeBeds(lodge.id, values.gender, lodge.bedSlotsEnabled && Boolean(values.bedSlotId));
  const bed = beds.data?.find((b) => b.id === values.bedSlotId) ?? null;

  return (
    <div className="space-y-5">
      <BookingSummary lodge={lodge} values={values} bed={bed} />

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Unique corper verification passcode</h3>
        <p className="text-xs text-muted-foreground">Show this instant admission token on arrival at the gate or to pickup coordinators.</p>
        <div className="flex items-center justify-between gap-3 p-4 border rounded-xl bg-primary/5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-wide uppercase text-muted-foreground">Admission passcode</p>
            {loadingPasscode && !passcode ? (
              <Loader2 className="mt-1 size-5 animate-spin text-primary" />
            ) : (
              <p className="font-mono text-lg font-bold tracking-wider break-all text-primary">{passcode?.passcode ?? "Unavailable"}</p>
            )}
            <p className="flex items-center gap-1 mt-1 text-[11px] text-primary">
              <ShieldCheck className="size-3.5" /> Fast-track gate check-in enabled
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" disabled={loadingPasscode} onClick={onRefreshPasscode}>
            <RefreshCw className={loadingPasscode ? "animate-spin" : ""} /> Refresh code
          </Button>
        </div>
      </section>

      <label className="flex items-start gap-2 text-xs cursor-pointer">
        <Checkbox checked={agreed} onCheckedChange={(value) => onAgreeChange(value === true)} className="mt-0.5" />
        <span>I agree to abide by all Corpers' Lodge rules, participate in maintenance rosters, and respect house community fellowship guidelines.</span>
      </label>
    </div>
  );
}
