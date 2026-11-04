import { Link, useParams } from "react-router-dom";
import { ChevronLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import BookingDetailsList from "@/components/corper-lodge/my-booking/BookingDetailsList";
import BookingOverview from "@/components/corper-lodge/my-booking/BookingOverview";
import CancelBookingButton from "@/components/corper-lodge/my-booking/CancelBookingButton";
import DocumentsManager from "@/components/corper-lodge/my-booking/DocumentsManager";
import QueryState from "@/components/family-house/common/QueryState";
import SectionCard from "@/components/family-house/common/SectionCard";
import StatusBadge from "@/components/family-house/common/StatusBadge";
import useGetMyBooking from "@/hooks/corper-lodge/queries/useGetMyBooking";
import { canCancelBooking, canEditBooking } from "@/lib/corper-lodge/bookingForm";
import { DOCUMENTS_STATUS } from "@/lib/family-house/statusStyles";

// /my-lodge/:bookingId: everything submitted, with edit and cancel while allowed
export default function MyBookingDetail() {
  const { bookingId } = useParams();
  const { data: booking, isLoading, isError, refetch } = useGetMyBooking(bookingId);

  return (
    <div className="max-w-2xl px-4 pt-6 pb-8 mx-auto space-y-4">
      <Link to="/my-lodge" className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <ChevronLeft className="size-4" /> My bookings
      </Link>
      <QueryState isLoading={isLoading} isError={isError || (!isLoading && !booking)} onRetry={refetch}>
        {booking && (
          <>
            <BookingOverview booking={booking} />

            <SectionCard
              title="Your details"
              action={
                canEditBooking(booking.status) && (
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/my-lodge/${booking.id}/edit`}><Pencil /> Edit</Link>
                  </Button>
                )
              }
            >
              <BookingDetailsList booking={booking} />
            </SectionCard>

            <SectionCard
              title="Documents"
              description="NYSC posting letter, camp ID or passport photo"
              action={<StatusBadge style={DOCUMENTS_STATUS[booking.documentsStatus]} />}
            >
              <DocumentsManager booking={booking} editable={canEditBooking(booking.status)} />
            </SectionCard>

            {canCancelBooking(booking.status) && (
              <div className="flex justify-end">
                <CancelBookingButton bookingId={booking.id} />
              </div>
            )}
          </>
        )}
      </QueryState>
    </div>
  );
}
