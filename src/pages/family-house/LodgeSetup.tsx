import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import AmenitiesRulesStep from "@/components/family-house/setup/AmenitiesRulesStep";
import BedSlotsStep from "@/components/family-house/setup/BedSlotsStep";
import IdentityStep from "@/components/family-house/setup/IdentityStep";
import PhotosStep from "@/components/family-house/setup/PhotosStep";
import PickupStep from "@/components/family-house/setup/PickupStep";
import SetupStepper from "@/components/family-house/setup/SetupStepper";
import useLodgeContext from "@/hooks/family-house/custom/useLodgeContext";
import { SETUP_STEPS } from "@/constant/familyHouse";

// Lodge Setup & Publish: the five-step wizard. The step lives in ?step= so a
// refresh or a shared link lands on the same step.
export default function LodgeSetup() {
  const { lodge, meta } = useLodgeContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = Number(searchParams.get("step") || "1");
  const step = Number.isInteger(requested) && requested >= 1 && requested <= SETUP_STEPS.length ? requested : 1;

  const goTo = (next: number) =>
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set("step", String(next));
      return params;
    });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  return (
    <div className="space-y-4">
      <SetupStepper current={step} setup={lodge.setup} onSelect={goTo} />

      {step === 1 && <IdentityStep lodge={lodge} onNext={() => goTo(2)} />}
      {step === 2 && <BedSlotsStep lodge={lodge} onBack={() => goTo(1)} onNext={() => goTo(3)} />}
      {step === 3 && <PhotosStep lodge={lodge} onBack={() => goTo(2)} onNext={() => goTo(4)} />}
      {step === 4 && <AmenitiesRulesStep lodge={lodge} meta={meta} onBack={() => goTo(3)} onNext={() => goTo(5)} />}
      {step === 5 && <PickupStep lodge={lodge} onBack={() => goTo(4)} onGoToStep={goTo} />}
    </div>
  );
}
