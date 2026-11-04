import type { UseFormReturn } from "react-hook-form";
import { BedField, PersonalFields, RoutineFields } from "@/components/corper-lodge/common/BookingFields";
import useGetFreeBeds from "@/hooks/corper-lodge/queries/useGetFreeBeds";
import { isBedRequired, type BookingFormValues } from "@/lib/corper-lodge/bookingForm";
import type { LodgeDetail } from "@/types/corperLodge";

// step 2: who is booking, and which bed they want
export default function StepCorperDetails({ form, lodge }: { form: UseFormReturn<BookingFormValues>; lodge: LodgeDetail }) {
  const gender = form.watch("gender");
  const beds = useGetFreeBeds(lodge.id, gender, lodge.bedSlotsEnabled);

  return (
    <div className="space-y-4">
      <PersonalFields form={form} />
      {lodge.bedSlotsEnabled && (
        <BedField form={form} beds={beds.data ?? []} loading={beds.isLoading} required={isBedRequired(lodge)} />
      )}
      <RoutineFields form={form} />
    </div>
  );
}
