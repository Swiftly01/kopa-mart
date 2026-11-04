import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import useLodgeActions from "@/hooks/family-house/mutations/useLodgeActions";
import useLgas from "@/hooks/locations/queries/useLgas";
import useStates from "@/hooks/locations/queries/useStates";
import appToast from "@/lib/appToast";
import { compact, toOptionalNumber } from "@/lib/family-house/payloads";
import { identitySchema, type IdentityValues } from "@/schemas/lodgeSchemas";
import { FELLOWSHIP_OPTIONS } from "@/constant/familyHouse";
import type { Lodge, LodgePayload } from "@/types/familyHouse";
import Field from "../common/Field";
import FormSelect from "../common/FormSelect";
import SectionCard from "../common/SectionCard";
import { onFormError } from "../common/useServerErrors";
import LodgeMap from "./LodgeMap";
import StepFooter from "./StepFooter";

const toDefaults = (lodge: Lodge): IdentityValues => ({
  name: lodge.name,
  fellowship: lodge.fellowship ?? "",
  address: lodge.address,
  stateCode: "", // resolved from the state name once the states have loaded
  lgaName: lodge.lgaName ?? "",
  coordinatorName: lodge.coordinatorName ?? "",
  hotline: lodge.hotline ?? "",
  whatsappNumber: lodge.whatsappNumber ?? "",
  landmark: lodge.landmark ?? "",
  mapsUrl: lodge.mapsUrl ?? "",
  latitude: lodge.latitude?.toString() ?? "",
  longitude: lodge.longitude?.toString() ?? "",
  pricePerBed: lodge.pricePerBed?.toString() ?? "",
});

// Step 1: name, fellowship, address, contacts, map pin and price
export default function IdentityStep({
  lodge,
  onNext,
}: {
  lodge: Lodge;
  onNext: () => void;
}) {
  const { update } = useLodgeActions();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    watch,
    reset,
    formState: { errors },
  } = useForm<IdentityValues>({
    resolver: zodResolver(identitySchema),
    defaultValues: toDefaults(lodge),
  });

  const stateCode = watch("stateCode");
  const { data: statesData, isLoading: statesLoading } = useStates();
  const { data: lgasData, isLoading: lgasLoading } = useLgas(stateCode);
  const states = statesData?.data ?? [];

  // the lodge stores the state name; the picker works with the code
  useEffect(() => {
    if (!lodge.stateName || !states.length) return;
    const match = states.find((s) => s.name === lodge.stateName);
    if (match) reset({ ...toDefaults(lodge), stateCode: match.code });
  }, [lodge, states.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const latitude = toOptionalNumber(watch("latitude"));
  const longitude = toOptionalNumber(watch("longitude"));

  const onSubmit = (v: IdentityValues) => {
    const payload: LodgePayload = {
      ...compact({
        name: v.name,
        fellowship: v.fellowship,
        address: v.address,
        landmark: v.landmark,
        mapsUrl: v.mapsUrl,
        coordinatorName: v.coordinatorName,
        hotline: v.hotline,
        whatsappNumber: v.whatsappNumber,
        stateCode: v.stateCode,
        lgaName: v.lgaName,
      }),
      latitude: toOptionalNumber(v.latitude),
      longitude: toOptionalNumber(v.longitude),
      pricePerBed: toOptionalNumber(v.pricePerBed),
    };
    update.mutate(
      { lodgeId: lodge.id, payload },
      {
        onSuccess: () => {
          appToast({ title: "Identity saved" });
          onNext();
        },
        onError: onFormError(setError),
      },
    );
  };

  return (
    <SectionCard
      icon={Building2}
      title="Step 1: Lodge identity & affiliation"
      description="Official name, fellowship, address and contacts seen by corpers."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Lodge official name" htmlFor="name" error={errors.name?.message} required hint="Shown on admission slips and SMS.">
            <Input id="name" {...register("name")} />
          </Field>
          <Field label="Fellowship / denomination" htmlFor="fellowship" error={errors.fellowship?.message}>
            <Input id="fellowship" list="fellowships" {...register("fellowship")} />
            <datalist id="fellowships">
              {FELLOWSHIP_OPTIONS.map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
          </Field>

          <Field label="Physical address & neighbourhood" htmlFor="address" error={errors.address?.message} required className="sm:col-span-2">
            <Input id="address" {...register("address")} />
          </Field>

          <Field label="State" htmlFor="stateCode">
            <FormSelect
              control={control}
              name="stateCode"
              id="stateCode"
              placeholder={statesLoading ? "Loading..." : "Select state"}
              emptyLabel="Not set"
              options={states.map((s) => ({ value: s.code, label: s.name }))}
            />
          </Field>
          <Field label="Local government" htmlFor="lgaName" error={errors.lgaName?.message}>
            <FormSelect
              control={control}
              name="lgaName"
              id="lgaName"
              disabled={!stateCode}
              placeholder={lgasLoading ? "Loading..." : "Select LGA"}
              options={(lgasData?.data?.lgas ?? []).map((l) => ({ value: l.name, label: l.name }))}
            />
          </Field>

          <Field label="Exco coordinator" htmlFor="coordinatorName" error={errors.coordinatorName?.message}>
            <Input id="coordinatorName" {...register("coordinatorName")} />
          </Field>
          <Field label="Official hotline (voice)" htmlFor="hotline" error={errors.hotline?.message}>
            <Input id="hotline" type="tel" inputMode="tel" placeholder="0803 456 7891" {...register("hotline")} />
          </Field>
          <Field label="WhatsApp help desk" htmlFor="whatsappNumber" error={errors.whatsappNumber?.message} hint="International format, e.g. 2348129988770">
            <Input id="whatsappNumber" type="tel" inputMode="tel" {...register("whatsappNumber")} />
          </Field>
          <Field label="Price per bed (₦)" htmlFor="pricePerBed" error={errors.pricePerBed?.message} hint="Leave empty if the lodge is free.">
            <Input id="pricePerBed" inputMode="numeric" {...register("pricePerBed")} />
          </Field>

          <Field label="Proximity landmark" htmlFor="landmark" error={errors.landmark?.message} className="sm:col-span-2">
            <Input id="landmark" placeholder="Beside NYSC back gate / 3 mins from Mammy Market" {...register("landmark")} />
          </Field>
          <Field label="Google Maps link / plus code" htmlFor="mapsUrl" error={errors.mapsUrl?.message} className="sm:col-span-2">
            <Input id="mapsUrl" {...register("mapsUrl")} />
          </Field>
          <Field label="Latitude" htmlFor="latitude" error={errors.latitude?.message}>
            <Input id="latitude" inputMode="decimal" placeholder="7.7331" {...register("latitude")} />
          </Field>
          <Field label="Longitude" htmlFor="longitude" error={errors.longitude?.message}>
            <Input id="longitude" inputMode="decimal" placeholder="4.4312" {...register("longitude")} />
          </Field>
        </div>

        <div className="mt-4">
          <LodgeMap
            latitude={latitude ?? null}
            longitude={longitude ?? null}
            mapsUrl={watch("mapsUrl") || null}
          />
        </div>

        <StepFooter step={1} submit isSaving={update.isPending} />
      </form>
    </SectionCard>
  );
}
