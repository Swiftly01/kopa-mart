import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Field from "@/components/family-house/common/Field";
import LocationFields from "@/components/family-house/common/LocationFields";
import { FELLOWSHIP_OPTIONS } from "@/constant/familyHouse";

// the fields a house shares whether it is created or edited. Render it inside a
// <FormProvider> whose values include these keys.
export interface HouseFieldValues {
  name: string;
  fellowship: string;
  address: string;
  stateCode: string;
  lgaName: string;
  contactPhone: string;
  description: string;
}

export default function HouseFormFields() {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<HouseFieldValues>();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="House name" htmlFor="house-name" error={errors.name?.message} required className="sm:col-span-2">
        <Input id="house-name" {...register("name")} />
      </Field>
      <Field label="Fellowship" htmlFor="house-fellowship" error={errors.fellowship?.message}>
        <Input id="house-fellowship" list="house-fellowships" {...register("fellowship")} />
        <datalist id="house-fellowships">
          {FELLOWSHIP_OPTIONS.map((f) => (
            <option key={f} value={f} />
          ))}
        </datalist>
      </Field>
      <Field label="Contact phone" htmlFor="house-phone" error={errors.contactPhone?.message}>
        <Input id="house-phone" type="tel" inputMode="tel" placeholder="0803 456 7891" {...register("contactPhone")} />
      </Field>
      <Field label="Address" htmlFor="house-address" error={errors.address?.message} className="sm:col-span-2">
        <Textarea id="house-address" rows={2} {...register("address")} />
      </Field>
      <LocationFields
        control={control}
        setValue={setValue}
        lgaError={errors.lgaName?.message}
        optional
      />
      <Field label="Description" htmlFor="house-description" error={errors.description?.message} className="sm:col-span-2">
        <Textarea id="house-description" rows={3} maxLength={500} {...register("description")} />
      </Field>
    </div>
  );
}
