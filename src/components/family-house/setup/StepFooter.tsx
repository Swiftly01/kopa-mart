import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

// Back / Save & Continue row; stacks full-width on phones
export default function StepFooter({
  step,
  onBack,
  onContinue,
  isSaving,
  continueLabel,
  submit,
}: {
  step: number;
  onBack?: () => void;
  onContinue?: () => void;
  isSaving?: boolean;
  continueLabel?: string;
  submit?: boolean; // true: the button submits the surrounding <form>
}) {
  return (
    <div className="flex flex-col-reverse gap-2 pt-4 mt-4 border-t sm:flex-row sm:justify-between">
      {step > 1 ? (
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft /> Back to step {step - 1}
        </Button>
      ) : (
        <span />
      )}
      {step < 5 && (
        <Button
          type={submit ? "submit" : "button"}
          onClick={submit ? undefined : onContinue}
          disabled={isSaving}
          className="bg-gradient-primary"
        >
          {isSaving && <Loader2 className="animate-spin" />}
          {continueLabel ?? `Save & continue to step ${step + 1}`}
          <ArrowRight />
        </Button>
      )}
    </div>
  );
}
