import { useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BedField, ExtraFields, PersonalFields, PickupFields, RoutineFields } from "@/components/corper-lodge/common/BookingFields";
import QueryState from "@/components/family-house/common/QueryState";
import SectionCard from "@/components/family-house/common/SectionCard";
import { onFormError } from "@/components/family-house/common/useServerErrors";
import useMyBookingActions from "@/hooks/corper-lodge/mutations/useMyBookingActions";
import useGetFreeBeds from "@/hooks/corper-lodge/queries/useGetFreeBeds";
import useGetLodgeDetail from "@/hooks/corper-lodge/queries/useGetLodgeDetail";
import useGetMyBooking from "@/hooks/corper-lodge/queries/useGetMyBooking";
import appToast from "@/lib/appToast";
import {
  EMPTY_BOOKING_VALUES,
  bookingToValues,
  canEditBooking,
  isBedRequired,
  isFieldLocked,
  toUpdatePayload,
  type BookingFormValues,
} from "@/lib/corper-lodge/bookingForm";
import { bookingFormSchema } from "@/schemas/corperBookingSchemas";
import type { Booking } from "@/types/familyHouseBooking";
import type { BedSlot } from "@/types/familyHouse";

// /my-lodge/:bookingId/edit: change what was submitted (what is editable depends on the status)
export default function EditMyBooking() {
  const { bookingId } = useParams();
  const { data: booking, isLoading, isError, refetch } = useGetMyBooking(bookingId);

  if (booking && !canEditBooking(booking.status)) {
    return <Navigate to={`/my-lodge/${booking.id}`} replace />;
  }

  return (
    <div className="max-w-2xl px-4 pt-6 pb-8 mx-auto space-y-4">
      <Link to={`/my-lodge/${bookingId}`} className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <ChevronLeft className="size-4" /> Back to booking
      </Link>
      <QueryState isLoading={isLoading} isError={isError || (!isLoading && !booking)} onRetry={refetch}>
        {booking && <EditForm booking={booking} />}
      </QueryState>
    </div>
  );
}

function EditForm({ booking }: { booking: Booking }) {
  const navigate = useNavigate();
  const { update } = useMyBookingActions();
  // the lodge may have been unpublished since; then only contact details can be edited
  const lodge = useGetLodgeDetail(booking.lodge.id);
  const original = bookingToValues(booking);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { ...EMPTY_BOOKING_VALUES, ...original },
  });
  const gender = form.watch("gender");
  const bedLocked = isFieldLocked(booking.status, "bedSlotId");
  const beds = useGetFreeBeds(booking.lodge.id, gender, Boolean(lodge.data?.bedSlotsEnabled) && !bedLocked);

  // a bed belongs to one wing, so changing gender clears the pick
  useEffect(() => {
    const subscription = form.watch((_, { name }) => {
      if (name === "gender") form.setValue("bedSlotId", "");
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const heldBed = booking.bedSlot
    ? ({ id: booking.bedSlot.id, code: booking.bedSlot.code, wing: booking.bedSlot.wing, bunkType: booking.bedSlot.bunkType, locationNote: booking.bedSlot.locationNote } as BedSlot)
    : null;

  const submit = (values: BookingFormValues) => {
    const payload = toUpdatePayload(values, original, booking.status);
    if (Object.keys(payload).length === 0) {
      appToast({ title: "No changes to save" });
      return navigate(`/my-lodge/${booking.id}`);
    }
    update.mutate(
      { bookingId: booking.id, payload },
      {
        onSuccess: () => {
          appToast({ title: "Booking updated" });
          navigate(`/my-lodge/${booking.id}`);
        },
        onError: onFormError(form.setError),
      },
    );
  };

  return (
    <form onSubmit={form.handleSubmit(submit)} noValidate className="space-y-4">
      <SectionCard title="Edit booking" description={booking.status === "confirmed" ? "Confirmed: name, call-up number, gender and bed are fixed." : "Update anything until the exco confirms."}>
        <div className="space-y-4">
          <PersonalFields form={form} status={booking.status} />
          {lodge.data?.bedSlotsEnabled && (
            <BedField form={form} beds={beds.data ?? []} current={heldBed} loading={beds.isLoading} required={isBedRequired(lodge.data)} locked={bedLocked} />
          )}
          <RoutineFields form={form} />
        </div>
      </SectionCard>

      {lodge.data && (
        <SectionCard title="Camp pickup">
          <PickupFields form={form} lodge={lodge.data} />
        </SectionCard>
      )}

      <SectionCard title="Luggage & emergency contact">
        <ExtraFields form={form} />
      </SectionCard>

      <div className="flex gap-2">
        <Button type="button" variant="outline" className="flex-1" asChild>
          <Link to={`/my-lodge/${booking.id}`}>Discard</Link>
        </Button>
        <Button type="submit" className="flex-1" disabled={update.isPending}>
          {update.isPending && <Loader2 className="animate-spin" />} Save changes
        </Button>
      </div>
    </form>
  );
}
