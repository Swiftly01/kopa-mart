import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import usePickupActions from "@/hooks/family-house/mutations/usePickupActions";
import appToast from "@/lib/appToast";
import { compact, toOptionalNumber } from "@/lib/family-house/payloads";
import { pickupSettingsSchema, type PickupSettingsValues } from "@/schemas/lodgeSchemas";
import type { Lodge } from "@/types/familyHouse";
import type { PickupSettingsPayload } from "@/types/familyHousePickup";
import Field from "../common/Field";
import SectionCard from "../common/SectionCard";
import { onFormError } from "../common/useServerErrors";
import BatchManager from "../pickup/BatchManager";
import GateManager from "../pickup/GateManager";
import PublishPanel from "./PublishPanel";
import StepFooter from "./StepFooter";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const toDefaults = (lodge: Lodge): PickupSettingsValues => {
  const t = lodge.pickup.transitInfo;
  return {
    pickupEnabled: lodge.pickup.enabled,
    pickupDate: lodge.pickup.date ?? "",
    logisticsLeadName: lodge.pickup.logisticsLeadName ?? "",
    logisticsLeadPhone: lodge.pickup.logisticsLeadPhone ?? "",
    distanceKm: t?.distanceKm?.toString() ?? "",
    etaMinutes: t?.etaMinutes?.toString() ?? "",
    trafficStatus: t?.trafficStatus ?? "",
    checkpointStatus: t?.checkpointStatus ?? "",
    fuelStatus: t?.fuelStatus ?? "",
    trackingUrl: t?.trackingUrl ?? "",
  };
};

// Step 5: free bus pickup from camp (on/off, date, lead, corridor notes, gates, trips)
// and the final publish.
export default function PickupStep({
  lodge,
  onBack,
  onGoToStep,
}: {
  lodge: Lodge;
  onBack: () => void;
  onGoToStep: (step: number) => void;
}) {
  const { updateSettings } = usePickupActions(lodge.id);
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    watch,
    formState: { errors, isDirty },
  } = useForm<PickupSettingsValues>({
    resolver: zodResolver(pickupSettingsSchema),
    defaultValues: toDefaults(lodge),
  });

  // a gate or trip change refreshes the lodge; keep what the exco is still typing
  useEffect(() => reset(toDefaults(lodge), { keepDirtyValues: true }), [lodge, reset]);
  const enabled = watch("pickupEnabled");

  const onSubmit = (v: PickupSettingsValues) => {
    const transitInfo = compact({
      distanceKm: toOptionalNumber(v.distanceKm),
      etaMinutes: toOptionalNumber(v.etaMinutes),
      trafficStatus: v.trafficStatus,
      checkpointStatus: v.checkpointStatus,
      fuelStatus: v.fuelStatus,
      trackingUrl: v.trackingUrl,
    });
    const payload: PickupSettingsPayload = {
      pickupEnabled: v.pickupEnabled,
      ...compact({
        pickupDate: v.pickupDate,
        logisticsLeadName: v.logisticsLeadName,
        logisticsLeadPhone: v.logisticsLeadPhone,
      }),
      ...(Object.keys(transitInfo).length ? { transitInfo } : {}),
    };
    updateSettings.mutate(payload, {
      onSuccess: () => appToast({ title: "Pickup settings saved" }),
      onError: onFormError(setError),
    });
  };

  return (
    <div className="space-y-4">
      <SectionCard
        icon={Bus}
        title="Step 5: Camp exit free bus pickup"
        description="Arrange shuttle buses that carry corpers from the orientation camp."
        action={
          <label className="flex items-center gap-2 text-xs">
            Bus shuttle service
            <Controller
              control={control}
              name="pickupEnabled"
              render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
            />
          </label>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={enabled ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
            <Field label="Pickup exit date" htmlFor="pickupDate" error={errors.pickupDate?.message}>
              <Input id="pickupDate" type="date" {...register("pickupDate")} />
            </Field>
            <Field label="Logistics lead" htmlFor="lead" error={errors.logisticsLeadName?.message}>
              <Input id="lead" placeholder="Bro. Samuel (Transport Officer)" {...register("logisticsLeadName")} />
            </Field>
            <Field label="Logistics lead phone" htmlFor="leadPhone" error={errors.logisticsLeadPhone?.message}>
              <Input id="leadPhone" type="tel" inputMode="tel" {...register("logisticsLeadPhone")} />
            </Field>
            <Field label="Distance to lodge (km)" htmlFor="distanceKm" error={errors.distanceKm?.message}>
              <Input id="distanceKm" inputMode="decimal" {...register("distanceKm")} />
            </Field>
            <Field label="Usual travel time (min)" htmlFor="etaMinutes" error={errors.etaMinutes?.message}>
              <Input id="etaMinutes" inputMode="numeric" {...register("etaMinutes")} />
            </Field>
            <Field label="Road traffic" htmlFor="traffic" error={errors.trafficStatus?.message}>
              <Input id="traffic" placeholder="Light / Normal" {...register("trafficStatus")} />
            </Field>
            <Field label="Checkpoint status" htmlFor="checkpoint" error={errors.checkpointStatus?.message}>
              <Input id="checkpoint" placeholder="Clear passage" {...register("checkpointStatus")} />
            </Field>
            <Field label="Fuel reserve" htmlFor="fuel" error={errors.fuelStatus?.message}>
              <Input id="fuel" placeholder="Full tanks confirmed" {...register("fuelStatus")} />
            </Field>
            <Field label="Live tracking link" htmlFor="tracking" error={errors.trackingUrl?.message} className="sm:col-span-2">
              <Input id="tracking" type="url" {...register("trackingUrl")} />
            </Field>
          </div>
          <div className="flex justify-end mt-4">
            <Button type="submit" disabled={updateSettings.isPending || !isDirty}>
              {updateSettings.isPending && <Loader2 className="animate-spin" />} Save pickup settings
            </Button>
          </div>
        </form>
      </SectionCard>

      {lodge.pickup.enabled && (
        <>
          <GateManager lodgeId={lodge.id} gates={lodge.pickup.gates} />
          <BatchManager lodgeId={lodge.id} batches={lodge.pickup.batches} gates={lodge.pickup.gates} />
        </>
      )}

      <PublishPanel lodge={lodge} onGoToStep={onGoToStep} />
      <StepFooter step={5} onBack={onBack} />
    </div>
  );
}
